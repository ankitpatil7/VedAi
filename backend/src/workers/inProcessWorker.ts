import { dbService } from '../services/dbService';
import { generateQuestionsWithAI } from '../services/aiService';
import { emitToAssignmentRoom } from '../sockets/socketManager';

export const runInProcessGeneration = async (assignmentId: string) => {
  console.log(`[In-Process Fallback] Processing generation for Assignment: ${assignmentId}`);

  // 1. Fetch assignment details
  const assignment = await dbService.getAssignmentById(assignmentId);
  if (!assignment) {
    console.error(`[In-Process Fallback] Assignment with ID ${assignmentId} not found.`);
    return;
  }

  // 2. Set status to processing
  await dbService.updateAssignmentStatus(assignmentId, 'processing');

  // Emit starting socket event
  emitToAssignmentRoom(assignmentId, 'generation-started', {
    assignmentId,
    message: 'Generation process initiated (In-Process Fallback Mode).',
  });

  try {
    // 3. Trigger AI generation with progress callbacks
    const sections = await generateQuestionsWithAI(assignment, (progressMessage) => {
      // Send real-time logs to the user via Socket.IO
      emitToAssignmentRoom(assignmentId, 'generation-progress', {
        assignmentId,
        message: progressMessage,
      });
    });

    // 4. Save result in GeneratedPaper
    const paper = await dbService.saveGeneratedPaper(assignmentId, sections);

    // 5. Update assignment status to completed
    await dbService.updateAssignmentStatus(assignmentId, 'completed');

    // Emit completion socket event
    emitToAssignmentRoom(assignmentId, 'generation-completed', {
      assignmentId,
      paperId: paper._id,
      message: 'Questions generated, structured, and saved successfully (In-Process).',
    });

  } catch (err: any) {
    console.error(`[In-Process Fallback] Error during processing:`, err);
    
    await dbService.updateAssignmentStatus(assignmentId, 'failed');

    // Emit failure socket event
    emitToAssignmentRoom(assignmentId, 'generation-failed', {
      assignmentId,
      message: err.message || 'An unexpected error occurred during in-process paper generation.',
    });
  }
};
