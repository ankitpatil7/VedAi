import { Schema, model, Document, Types } from 'mongoose';

export interface IQuestion {
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
  options?: string[]; // MCQs options
  sampleAnswer?: string;
}

export interface ISection {
  title: string; // e.g. "Section A: Multiple Choice Questions"
  instruction: string; // e.g. "Answer all questions. Each question carries 2 marks."
  questions: IQuestion[];
}

export interface IGeneratedPaper extends Document {
  assignmentId: Types.ObjectId;
  sections: ISection[];
  createdAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  question: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  marks: { type: Number, required: true },
  options: { type: [String] },
  sampleAnswer: { type: String },
});

const SectionSchema = new Schema<ISection>({
  title: { type: String, required: true },
  instruction: { type: String, required: true },
  questions: { type: [QuestionSchema], required: true },
});

const GeneratedPaperSchema = new Schema<IGeneratedPaper>({
  assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true, unique: true },
  sections: { type: [SectionSchema], required: true },
  createdAt: { type: Date, default: Date.now },
});

export const GeneratedPaper = model<IGeneratedPaper>('GeneratedPaper', GeneratedPaperSchema);
