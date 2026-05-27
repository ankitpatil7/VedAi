import { Schema, model, Document } from 'mongoose';

export interface IDifficultyDistribution {
  easy: number; // percentage, e.g., 30
  medium: number; // percentage, e.g., 40
  hard: number; // percentage, e.g., 30
}

export interface IAssignment extends Document {
  title: string;
  subject: string;
  fileUrl?: string;
  fileName?: string;
  fileContent?: string;
  dueDate: Date;
  questionTypes: string[]; // e.g. ["MCQ", "Short Answer", "Long Answer"]
  numQuestions: number;
  totalMarks: number;
  difficultyDistribution: IDifficultyDistribution;
  additionalInstructions?: string;
  status: 'draft' | 'queued' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  fileUrl: { type: String },
  fileName: { type: String },
  fileContent: { type: String },
  dueDate: { type: Date, required: true },
  questionTypes: { type: [String], required: true },
  numQuestions: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  difficultyDistribution: {
    easy: { type: Number, required: true },
    medium: { type: Number, required: true },
    hard: { type: Number, required: true },
  },
  additionalInstructions: { type: String },
  status: {
    type: String,
    enum: ['draft', 'queued', 'processing', 'completed', 'failed'],
    default: 'draft',
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

export const Assignment = model<IAssignment>('Assignment', AssignmentSchema);
