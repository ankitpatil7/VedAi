import { create } from 'zustand';

export interface IDifficultyDistribution {
  easy: number;
  medium: number;
  hard: number;
}

export interface IAssignment {
  _id: string;
  title: string;
  subject: string;
  fileName?: string;
  dueDate: string;
  questionTypes: string[];
  numQuestions: number;
  totalMarks: number;
  difficultyDistribution: IDifficultyDistribution;
  additionalInstructions?: string;
  status: 'draft' | 'queued' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface IQuestion {
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
  options?: string[];
  sampleAnswer?: string;
}

export interface ISection {
  title: string;
  instruction: string;
  questions: IQuestion[];
}

export interface IGeneratedPaper {
  _id: string;
  assignmentId: string;
  sections: ISection[];
  createdAt: string;
}

interface AssessmentState {
  assignments: IAssignment[];
  loadingAssignments: boolean;
  currentAssignment: IAssignment | null;
  currentPaper: IGeneratedPaper | null;
  generationStatus: 'idle' | 'waiting' | 'processing' | 'completed' | 'failed';
  generationProgress: string[];
  socketConnected: boolean;
  
  // Actions
  setSocketConnected: (connected: boolean) => void;
  setGenerationStatus: (status: 'idle' | 'waiting' | 'processing' | 'completed' | 'failed') => void;
  addProgressMessage: (message: string) => void;
  clearProgress: () => void;
  
  fetchAssignments: () => Promise<void>;
  fetchResult: (id: string) => Promise<void>;
  createAssignment: (formData: FormData) => Promise<IAssignment>;
  startGeneration: (id: string) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
  regenerateQuestion: (assignmentId: string, sectionIndex: number, questionIndex: number) => Promise<void>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
  assignments: [],
  loadingAssignments: false,
  currentAssignment: null,
  currentPaper: null,
  generationStatus: 'idle',
  generationProgress: [],
  socketConnected: false,

  setSocketConnected: (connected) => set({ socketConnected: connected }),
  
  setGenerationStatus: (status) => set({ generationStatus: status }),
  
  addProgressMessage: (message) => 
    set((state) => ({ 
      generationProgress: [...state.generationProgress, message] 
    })),
    
  clearProgress: () => set({ generationProgress: [], generationStatus: 'idle' }),

  fetchAssignments: async () => {
    set({ loadingAssignments: true });
    try {
      const response = await fetch(`${API_BASE_URL}/assignments`);
      if (!response.ok) throw new Error('Failed to fetch assignments.');
      const data = await response.json();
      set({ assignments: data, loadingAssignments: false });
    } catch (err) {
      console.error('Error fetching assignments:', err);
      set({ loadingAssignments: false });
    }
  },

  fetchResult: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/result/${id}`);
      if (!response.ok) throw new Error('Failed to fetch result.');
      const data = await response.json();
      set({
        currentAssignment: data.assignment,
        currentPaper: data.paper,
      });
    } catch (err) {
      console.error(`Error fetching result for ${id}:`, err);
    }
  },

  createAssignment: async (formData) => {
    const response = await fetch(`${API_BASE_URL}/assignments`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to create assignment.');
    }
    const data = await response.json();
    set((state) => ({ assignments: [data, ...state.assignments] }));
    return data;
  },

  startGeneration: async (id) => {
    set({ generationStatus: 'waiting', generationProgress: ['Queueing creation request...'] });
    try {
      const response = await fetch(`${API_BASE_URL}/generate/${id}`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to start generation.');
      
      const data = await response.json();
      set((state) => ({
        currentAssignment: data.assignment,
        generationStatus: 'waiting',
      }));
    } catch (err: any) {
      console.error('Error initiating generation:', err);
      set({ generationStatus: 'failed', generationProgress: [`Error: ${err.message}`] });
    }
  },

  deleteAssignment: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/assignments/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete assignment.');
      
      set((state) => ({
        assignments: state.assignments.filter((a) => a._id !== id),
        currentAssignment: state.currentAssignment?._id === id ? null : state.currentAssignment,
        currentPaper: state.currentAssignment?._id === id ? null : state.currentPaper,
      }));
    } catch (err) {
      console.error(`Error deleting assignment ${id}:`, err);
      throw err;
    }
  },

  regenerateQuestion: async (assignmentId, sectionIndex, questionIndex) => {
    try {
      const response = await fetch(`${API_BASE_URL}/assignments/${assignmentId}/regenerate-question`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sectionIndex, questionIndex }),
      });
      
      if (!response.ok) throw new Error('Failed to regenerate question.');
      const updatedPaper = await response.json();
      set({ currentPaper: updatedPaper });
    } catch (err) {
      console.error('Error regenerating question:', err);
      throw err;
    }
  },
}));
