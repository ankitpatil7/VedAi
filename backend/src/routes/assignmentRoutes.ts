import { Router, Request, Response } from 'express';
import multer from 'multer';
import nodemailer from 'nodemailer';
import { dbService } from '../services/dbService';
import { generationQueue, connection } from '../queues/generationQueue';
import { generateQuestionsWithAI } from '../services/aiService';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Helper to extract clean text from a buffer (simple txt or basic pdf layout extractor)
const extractTextFromBuffer = (buffer: Buffer, originalname: string): string => {
  const ext = originalname.split('.').pop()?.toLowerCase();
  if (ext === 'txt') {
    return buffer.toString('utf-8');
  }
  // Simple fallback PDF string extractor: extract ASCII strings between parentheses
  if (ext === 'pdf') {
    const text = buffer.toString('binary');
    const matches = text.match(/\(([^)]+)\)/g);
    if (matches) {
      return matches
        .map((m) => m.slice(1, -1))
        .filter((str) => /^[a-zA-Z0-9\s.,?!'":;-]{4,}$/.test(str)) // filter sensible words
        .join(' ')
        .slice(0, 10000); // limit to 10k chars
    }
    return 'PDF binary content uploaded (text extraction fallback).';
  }
  return buffer.toString('utf-8').slice(0, 10000);
};

// POST /api/assignments - Create configuration
router.post('/assignments', upload.single('file'), async (req: Request, res: Response) => {
  try {
    const {
      title,
      subject,
      dueDate,
      questionTypes,
      numQuestions,
      totalMarks,
      difficultyDistribution,
      additionalInstructions,
    } = req.body;

    // Validate essential inputs
    if (!title || !subject || !dueDate || !numQuestions || !totalMarks) {
      return res.status(400).json({ error: 'Missing required parameters.' });
    }

    // Parse structures
    const parsedQuestionTypes = typeof questionTypes === 'string' ? JSON.parse(questionTypes) : questionTypes;
    const parsedDifficulty = typeof difficultyDistribution === 'string' 
      ? JSON.parse(difficultyDistribution) 
      : difficultyDistribution;

    let fileContent = '';
    let fileName = '';

    if (req.file) {
      fileName = req.file.originalname;
      fileContent = extractTextFromBuffer(req.file.buffer, req.file.originalname);
    }

    const assignment = await dbService.createAssignment({
      title,
      subject,
      dueDate: new Date(dueDate),
      questionTypes: parsedQuestionTypes,
      numQuestions: Number(numQuestions),
      totalMarks: Number(totalMarks),
      difficultyDistribution: {
        easy: Number(parsedDifficulty.easy || 30),
        medium: Number(parsedDifficulty.medium || 40),
        hard: Number(parsedDifficulty.hard || 30),
      },
      additionalInstructions,
      fileName,
      fileContent,
    });

    return res.status(201).json(assignment);
  } catch (error: any) {
    console.error('Error creating assignment:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// POST /api/generate/:id - Add generation task to queue
router.post('/generate/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignment = await dbService.getAssignmentById(id);

    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found.' });
    }

    // Update assignment status to queued
    const updatedAssignment = await dbService.updateAssignmentStatus(id, 'queued');

    let jobId = '';
    let isFallback = false;

    try {
      if (connection.status !== 'ready') {
        throw new Error('Redis connection is offline');
      }

      // Enqueue BullMQ job
      const job = await generationQueue.add(`generate-${id}`, {
        assignmentId: id,
      });
      jobId = job.id || '';
    } catch (redisErr) {
      console.warn('Redis/BullMQ not available. Activating in-process worker fallback...');
      isFallback = true;
      
      // Async trigger in-process generation
      const { runInProcessGeneration } = require('../workers/inProcessWorker');
      setTimeout(() => {
        runInProcessGeneration(id).catch((err: any) => {
          console.error('Error during fallback runInProcessGeneration:', err);
        });
      }, 200);
    }

    return res.status(200).json({
      message: isFallback ? 'Assessment generation started (in-process fallback).' : 'Assessment generation queued.',
      jobId,
      fallback: isFallback,
      assignment: updatedAssignment || assignment,
    });
  } catch (error: any) {
    console.error('Error queuing generation:', error);
    return res.status(500).json({ error: error.message || 'Failed to queue generation.' });
  }
});

// GET /api/result/:id - Get status and generated paper
router.get('/result/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignment = await dbService.getAssignmentById(id);

    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found.' });
    }

    const paper = await dbService.getGeneratedPaperByAssignmentId(id);

    return res.status(200).json({
      assignment,
      paper: paper || null,
    });
  } catch (error: any) {
    console.error('Error retrieving result:', error);
    return res.status(500).json({ error: error.message || 'Failed to fetch result.' });
  }
});

// GET /api/assignments - Get list of previous assignments
router.get('/assignments', async (req: Request, res: Response) => {
  try {
    const assignments = await dbService.getAllAssignments();
    return res.status(200).json(assignments);
  } catch (error: any) {
    console.error('Error retrieving assignments:', error);
    return res.status(500).json({ error: error.message || 'Failed to fetch assignments.' });
  }
});

// DELETE /api/assignments/:id - Delete assignment config & paper
router.delete('/assignments/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await dbService.deleteAssignment(id);
    return res.status(200).json({ success: true, message: 'Deleted successfully.' });
  } catch (error: any) {
    console.error('Error deleting assignment:', error);
    return res.status(500).json({ error: error.message || 'Failed to delete assignment.' });
  }
});

// POST /api/assignments/:id/regenerate-question - Regenerate a specific question (Bonus)
router.post('/assignments/:id/regenerate-question', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { sectionIndex, questionIndex } = req.body;

    const assignment = await dbService.getAssignmentById(id);
    const paper = await dbService.getGeneratedPaperByAssignmentId(id);

    if (!assignment || !paper) {
      return res.status(404).json({ error: 'Assignment or paper not found.' });
    }

    const section = paper.sections[sectionIndex];
    if (!section) return res.status(400).json({ error: 'Section not found.' });

    const question = section.questions[questionIndex];
    if (!question) return res.status(400).json({ error: 'Question not found.' });

    // Simulate single question replacement query
    const progressMsgs: string[] = [];
    const simulatedSections = await generateQuestionsWithAI(assignment, (msg) => progressMsgs.push(msg));
    
    // Pick a matching difficulty question from the generated ones
    let replacement: any = null;
    for (const sec of simulatedSections) {
      for (const q of sec.questions) {
        if (q.difficulty === question.difficulty && !!q.options === !!question.options) {
          replacement = q;
          break;
        }
      }
      if (replacement) break;
    }

    if (!replacement && simulatedSections.length > 0) {
      replacement = simulatedSections[0].questions[0];
    }

    if (replacement) {
      // Retain original points
      replacement.marks = question.marks;
      
      // Update paper section question array
      paper.sections[sectionIndex].questions[questionIndex] = replacement;
      const updatedPaper = await dbService.saveGeneratedPaper(id, paper.sections);
      return res.status(200).json(updatedPaper);
    } else {
      return res.status(500).json({ error: 'Failed to generate a suitable replacement question.' });
    }
  } catch (error: any) {
    console.error('Error regenerating question:', error);
    return res.status(500).json({ error: error.message || 'Failed to regenerate question.' });
  }
});

// POST /api/contact - Send message to email
router.post('/contact', async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const smtpHost = process.env.SMTP_HOST || '';
    const smtpPort = Number(process.env.SMTP_PORT || '587');
    const smtpUser = process.env.SMTP_USER || '';
    const smtpPass = process.env.SMTP_PASS || '';

    const mailOptions = {
      from: smtpUser ? `"${name}" <${smtpUser}>` : `"${name}" <${email}>`,
      replyTo: email,
      to: 'ankitgpatil.official@gmail.com',
      subject: `[VedaAI Contact] ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    };

    if (smtpUser && smtpPass && smtpHost) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail(mailOptions);
      console.log(`[Email] Message sent successfully to ankitgpatil.official@gmail.com via SMTP.`);
    } else {
      console.log('=== EMAIL DISPATCH MOCK LOG ===');
      console.log(`To: ankitgpatil.official@gmail.com`);
      console.log(`From: ${name} <${email}>`);
      console.log(`Subject: [VedaAI Contact] ${subject}`);
      console.log(`Content:\n${message}`);
      console.log('===============================');
      console.log(`[Email] Mock message logged successfully (SMTP not configured in .env).`);
    }

    return res.status(200).json({ success: true, message: 'Message sent successfully.' });
  } catch (error: any) {
    console.error('Error sending email contact message:', error);
    return res.status(500).json({ error: error.message || 'Failed to dispatch email.' });
  }
});

export default router;
