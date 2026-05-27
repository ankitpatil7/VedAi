import { Worker, Job } from 'bullmq';
import { connection } from '../queues/generationQueue';
import { dbService } from '../services/dbService';
import { generateQuestionsWithAI } from '../services/aiService';
import { emitToAssignmentRoom } from '../sockets/socketManager';

export const initWorker = () => {
  const worker = new Worker(
    'assessment-generation',
    async (job: Job) => {
      const { assignmentId } = job.data;
      console.log(`Processing BullMQ job ${job.id} for Assignment: ${assignmentId}`);

      // 1. Fetch assignment details
      const assignment = await dbService.getAssignmentById(assignmentId);
      if (!assignment) {
        throw new Error(`Assignment with ID ${assignmentId} not found in database.`);
      }

      // 2. Set status to processing
      await dbService.updateAssignmentStatus(assignmentId, 'processing');

      // Emit starting socket event
      emitToAssignmentRoom(assignmentId, 'generation-started', {
        assignmentId,
        message: 'Generation process initiated in the background queue.',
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
          message: 'Questions generated, structured, and saved successfully.',
        });

      } catch (err: any) {
        console.error(`Error during worker processing for assignment ${assignmentId}:`, err);
        
        await dbService.updateAssignmentStatus(assignmentId, 'failed');

        // Emit failure socket event
        emitToAssignmentRoom(assignmentId, 'generation-failed', {
          assignmentId,
          message: err.message || 'An unexpected error occurred during paper generation.',
        });

        throw err; // Re-throw so BullMQ registers the job failure
      }
    },
    { connection: connection as any }
  );

  worker.on('ready', () => {
    console.log('BullMQ generation worker is active and listening for jobs.');
  });

  worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed with error:`, err);
  });

  return worker;
};
