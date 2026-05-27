import mongoose from 'mongoose';
import { Assignment, IAssignment } from '../models/Assignment';
import { GeneratedPaper, IGeneratedPaper } from '../models/GeneratedPaper';
import { cacheService } from './cacheService';

// In-memory data store fallbacks pre-populated with high quality sample assessments
const inMemoryAssignments: any[] = [
  {
    _id: "6a16df4bd08c8953586f4b3f",
    title: "Midterm Chemistry Examination",
    subject: "Chemistry",
    dueDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    questionTypes: ["MCQ", "Short Answer", "Long Answer"],
    numQuestions: 10,
    totalMarks: 50,
    difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
    additionalInstructions: "Focus on organic compounds and chemical bonds.",
    status: "completed",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    _id: "6a16e9979ee278208871e665",
    title: "Advanced Algebra Quiz",
    subject: "Mathematics",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    questionTypes: ["MCQ", "Short Answer"],
    numQuestions: 5,
    totalMarks: 25,
    difficultyDistribution: { easy: 20, medium: 60, hard: 20 },
    additionalInstructions: "Do not include matrices questions.",
    status: "completed",
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
  {
    _id: "6a16fa8a7d8c8953586f4b4c",
    title: "World History Essay Test",
    subject: "History",
    dueDate: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000),
    questionTypes: ["Long Answer"],
    numQuestions: 3,
    totalMarks: 30,
    difficultyDistribution: { easy: 0, medium: 50, hard: 50 },
    additionalInstructions: "Write at least 300 words per question.",
    status: "draft",
    createdAt: new Date(),
  }
];

const inMemoryPapers: any[] = [
  {
    _id: "7b27ef4bd08c8953586f4c4a",
    assignmentId: "6a16df4bd08c8953586f4b3f",
    sections: [
      {
        title: "Section A: Multiple Choice Questions",
        instruction: "Select the single best answer. Each question carries 2 marks.",
        questions: [
          { question: "What is the general formula for alkanes?", difficulty: "easy", marks: 2, options: ["CnH2n", "CnH2n+2", "CnH2n-2", "CnHn"], sampleAnswer: "CnH2n+2" },
          { question: "Which element has the highest electronegativity?", difficulty: "easy", marks: 2, options: ["Oxygen", "Fluorine", "Chlorine", "Nitrogen"], sampleAnswer: "Fluorine" },
          { question: "What is the state of matter of Bromine at room temperature?", difficulty: "medium", marks: 2, options: ["Solid", "Liquid", "Gas", "Plasma"], sampleAnswer: "Liquid" },
          { question: "Which chemical bond involves the sharing of electron pairs?", difficulty: "easy", marks: 2, options: ["Ionic", "Covalent", "Metallic", "Hydrogen"], sampleAnswer: "Covalent" },
          { question: "What is the pH of a neutral solution at 25°C?", difficulty: "easy", marks: 2, options: ["0", "5", "7", "14"], sampleAnswer: "7" }
        ]
      },
      {
        title: "Section B: Short Answer Questions",
        instruction: "Write brief, concise answers. Each question carries 5 marks.",
        questions: [
          { question: "Describe the characteristics of transition elements.", difficulty: "medium", marks: 5, sampleAnswer: "Transition elements exhibit metallic behavior, high melting points, variable oxidation states, and form colored complexes." },
          { question: "State Le Chatelier's Principle.", difficulty: "medium", marks: 5, sampleAnswer: "Le Chatelier's Principle states that if a dynamic equilibrium is disturbed by changing the conditions, the position of equilibrium shifts to counteract the change." },
          { question: "What is the difference between exothermic and endothermic reactions?", difficulty: "medium", marks: 5, sampleAnswer: "Exothermic reactions release energy to the surroundings (negative enthalpy change), while endothermic reactions absorb energy from the surroundings (positive enthalpy change)." }
        ]
      },
      {
        title: "Section C: Essay Questions",
        instruction: "Provide detailed answers showing all chemical equations. Each question carries 12.5 marks.",
        questions: [
          { question: "Explain the process of electrolysis of brine and write the anode and cathode half-reactions.", difficulty: "hard", marks: 12.5, sampleAnswer: "Electrolysis of brine (concentrated NaCl) produces chlorine gas at the anode, hydrogen gas at the cathode, and sodium hydroxide in solution. Reactions: Anode (oxidation): 2Cl⁻ -> Cl₂ + 2e⁻; Cathode (reduction): 2H₂O + 2e⁻ -> H₂ + 2OH⁻." },
          { question: "Discuss the structural differences between diamond and graphite, explaining why graphite acts as a lubricant while diamond is extremely hard.", difficulty: "hard", marks: 12.5, sampleAnswer: "Diamond has a 3D tetrahedral network structure with strong covalent bonds between all carbon atoms, giving it immense hardness. Graphite has a layered planar structure with carbon atoms in hexagonal rings; layers are held by weak van der Waals forces, allowing them to slide over each other easily, making it a good lubricant." }
        ]
      }
    ]
  },
  {
    _id: "7b27f54c9ee278208871e77b",
    assignmentId: "6a16e9979ee278208871e665",
    sections: [
      {
        title: "Section A: Multiple Choice Questions",
        instruction: "Choose the correct option. Each question carries 3 marks.",
        questions: [
          { question: "Solve for x: 2x - 5 = 11.", difficulty: "easy", marks: 3, options: ["x = 5", "x = 8", "x = 3", "x = 6"], sampleAnswer: "x = 8" },
          { question: "What is the discriminant of the quadratic equation x² - 4x + 4 = 0?", difficulty: "medium", marks: 3, options: ["16", "8", "0", "-16"], sampleAnswer: "0" }
        ]
      },
      {
        title: "Section B: Short Answer Problems",
        instruction: "Solve the problems and show your working steps. Each question carries 6.3 marks.",
        questions: [
          { question: "Find the roots of the quadratic equation: x² - 5x + 6 = 0.", difficulty: "medium", marks: 6.3, sampleAnswer: "Factorize the quadratic expression: (x - 2)(x - 3) = 0. Therefore, the roots are x = 2 and x = 3." },
          { question: "Solve the system of linear equations: x + y = 10 and x - y = 4.", difficulty: "medium", marks: 6.3, sampleAnswer: "Adding both equations: 2x = 14 => x = 7. Substituting x in first equation: 7 + y = 10 => y = 3. Root is (7, 3)." },
          { question: "If the 3rd term of an arithmetic progression is 8 and the 7th term is 24, find the common difference.", difficulty: "hard", marks: 6.4, sampleAnswer: "a₃ = a + 2d = 8; a₇ = a + 6d = 24. Subtracting equations: 4d = 16 => d = 4. The common difference is 4." }
        ]
      }
    ]
  }
];

// Helper to check if MongoDB is active and connected
const isMongoConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export const dbService = {
  // Create a new assignment config
  createAssignment: async (data: any): Promise<any> => {
    let result: any = null;
    if (isMongoConnected()) {
      try {
        const assignment = new Assignment(data);
        result = await assignment.save();
      } catch (err) {
        console.error('Mongoose save failed, using memory fallback:', err);
      }
    }
    
    if (!result) {
      // In-memory fallback
      const mockAssignment = {
        _id: new mongoose.Types.ObjectId().toString(),
        ...data,
        status: 'draft',
        createdAt: new Date(),
      };
      inMemoryAssignments.push(mockAssignment);
      console.log('[Memory DB] Created Assignment:', mockAssignment._id);
      result = mockAssignment;
    }

    // Cache the created assignment and invalidate list
    if (result) {
      await cacheService.set(`assignment:${result._id}`, result);
      await cacheService.del('all_assignments');
    }
    return result;
  },

  // Retrieve an assignment config by ID
  getAssignmentById: async (id: string): Promise<any> => {
    // 1. Check Cache first
    const cached = await cacheService.get<any>(`assignment:${id}`);
    if (cached) {
      console.log(`[Cache Hit] Retrieved Assignment: ${id}`);
      return cached;
    }

    let result: any = null;
    if (isMongoConnected()) {
      try {
        result = await Assignment.findById(id);
      } catch (err) {
        console.error('Mongoose findById failed, checking memory:', err);
      }
    }

    if (!result) {
      result = inMemoryAssignments.find((a) => a._id.toString() === id.toString()) || null;
    }

    // 2. Write back to Cache
    if (result) {
      await cacheService.set(`assignment:${id}`, result);
    }
    return result;
  },

  // Update assignment status
  updateAssignmentStatus: async (id: string, status: string): Promise<any> => {
    let result: any = null;
    if (isMongoConnected()) {
      try {
        const assignment = await Assignment.findById(id);
        if (assignment) {
          assignment.status = status as any;
          result = await assignment.save();
        }
      } catch (err) {
        console.error('Mongoose update status failed, checking memory:', err);
      }
    }

    if (!result) {
      const assignment = inMemoryAssignments.find((a) => a._id.toString() === id.toString());
      if (assignment) {
        assignment.status = status;
        console.log(`[Memory DB] Updated Assignment ${id} status to: ${status}`);
        result = assignment;
      }
    }

    // Update Cache & invalidate lists
    if (result) {
      await cacheService.set(`assignment:${id}`, result);
      await cacheService.del('all_assignments');
    }
    return result;
  },

  // Save generated paper (deletes existing for assignmentId first)
  saveGeneratedPaper: async (assignmentId: string, sections: any): Promise<any> => {
    let result: any = null;
    if (isMongoConnected()) {
      try {
        await GeneratedPaper.findOneAndDelete({ assignmentId });
        const paper = new GeneratedPaper({
          assignmentId,
          sections,
        });
        result = await paper.save();
      } catch (err) {
        console.error('Mongoose save paper failed, using memory fallback:', err);
      }
    }

    if (!result) {
      // In-memory fallback: Delete existing first
      const idx = inMemoryPapers.findIndex((p) => p.assignmentId.toString() === assignmentId.toString());
      if (idx !== -1) {
        inMemoryPapers.splice(idx, 1);
      }

      const mockPaper = {
        _id: new mongoose.Types.ObjectId().toString(),
        assignmentId,
        sections,
        createdAt: new Date(),
      };
      inMemoryPapers.push(mockPaper);
      console.log('[Memory DB] Saved GeneratedPaper for Assignment:', assignmentId);
      result = mockPaper;
    }

    // Cache the paper and invalidate related assignment status caches
    if (result) {
      await cacheService.set(`paper:${assignmentId}`, result);
      await cacheService.del(`assignment:${assignmentId}`);
      await cacheService.del('all_assignments');
    }
    return result;
  },

  // Retrieve generated paper by assignment config ID
  getGeneratedPaperByAssignmentId: async (assignmentId: string): Promise<any> => {
    // 1. Check Cache first
    const cached = await cacheService.get<any>(`paper:${assignmentId}`);
    if (cached) {
      console.log(`[Cache Hit] Retrieved GeneratedPaper for Assignment: ${assignmentId}`);
      return cached;
    }

    let result: any = null;
    if (isMongoConnected()) {
      try {
        result = await GeneratedPaper.findOne({ assignmentId });
      } catch (err) {
        console.error('Mongoose find paper failed, checking memory:', err);
      }
    }

    if (!result) {
      result = inMemoryPapers.find((p) => p.assignmentId.toString() === assignmentId.toString()) || null;
    }

    // 2. Write back to Cache
    if (result) {
      await cacheService.set(`paper:${assignmentId}`, result);
    }
    return result;
  },

  // List all assignments in system
  getAllAssignments: async (): Promise<any[]> => {
    // 1. Check Cache first
    const cached = await cacheService.get<any[]>('all_assignments');
    if (cached) {
      console.log('[Cache Hit] Retrieved All Assignments list');
      return cached;
    }

    let result: any[] = [];
    if (isMongoConnected()) {
      try {
        result = await Assignment.find().sort({ createdAt: -1 });
      } catch (err) {
        console.error('Mongoose find list failed, returning memory list:', err);
      }
    }

    if (result.length === 0) {
      result = [...inMemoryAssignments].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    // 2. Write back to Cache (short TTL of 60 seconds is clean for list screens)
    await cacheService.set('all_assignments', result, 60);
    return result;
  },

  // Delete assignment and its paper
  deleteAssignment: async (id: string): Promise<boolean> => {
    let deletedFromMongo = false;
    if (isMongoConnected()) {
      try {
        await Assignment.findByIdAndDelete(id);
        await GeneratedPaper.findOneAndDelete({ assignmentId: id });
        deletedFromMongo = true;
      } catch (err) {
        console.error('Mongoose delete failed, clearing from memory:', err);
      }
    }

    // Always clear from memory too
    const aIdx = inMemoryAssignments.findIndex((a) => a._id.toString() === id.toString());
    if (aIdx !== -1) {
      inMemoryAssignments.splice(aIdx, 1);
    }

    const pIdx = inMemoryPapers.findIndex((p) => p.assignmentId.toString() === id.toString());
    if (pIdx !== -1) {
      inMemoryPapers.splice(pIdx, 1);
    }

    // Invalidate Cache for all related items
    await cacheService.del(`assignment:${id}`);
    await cacheService.del(`paper:${id}`);
    await cacheService.del('all_assignments');

    return true;
  },
};
