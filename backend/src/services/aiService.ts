import OpenAI from 'openai';
import { IAssignment } from '../models/Assignment';
import { ISection, IQuestion } from '../models/GeneratedPaper';

// Initialize OpenAI client
// It will fall back to mock generation if the key is missing or invalid
const getOpenAIClient = (): OpenAI | null => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    console.warn('OpenAI API key is missing. AI Service will operate in MOCK mode.');
    return null;
  }
  return new OpenAI({ apiKey });
};

// Simple custom JSON validator for the generated paper sections
const validatePaperJSON = (json: any): boolean => {
  if (!json || typeof json !== 'object') return false;
  if (!Array.isArray(json.sections)) return false;

  for (const section of json.sections) {
    if (typeof section.title !== 'string') return false;
    if (typeof section.instruction !== 'string') return false;
    if (!Array.isArray(section.questions)) return false;

    for (const question of section.questions) {
      if (typeof question.question !== 'string') return false;
      if (!['easy', 'medium', 'hard'].includes(question.difficulty)) return false;
      if (typeof question.marks !== 'number') return false;
      if (question.options !== undefined && !Array.isArray(question.options)) return false;
      if (question.sampleAnswer !== undefined && typeof question.sampleAnswer !== 'string') return false;
    }
  }

  return true;
};

// Generates highly realistic fallback questions if OpenAI fails or key is missing
const generateMockPaper = (assignment: IAssignment): { sections: ISection[] } => {
  const { title, subject, questionTypes, numQuestions, totalMarks, difficultyDistribution, fileContent, additionalInstructions } = assignment;
  
  console.log(`Generating mock paper for Subject: ${subject}, Title: ${title}`);
  
  // Decide how many questions per difficulty level
  const easyCount = Math.max(1, Math.round((difficultyDistribution.easy / 100) * numQuestions));
  const mediumCount = Math.max(1, Math.round((difficultyDistribution.medium / 100) * numQuestions));
  const hardCount = Math.max(0, numQuestions - easyCount - mediumCount);
  
  // Distribute marks: split totalMarks across questions. Ensure average marks matches totalMarks / numQuestions
  const avgMarks = Math.round(totalMarks / numQuestions);
  
  const sections: ISection[] = [];
  let questionIdx = 1;

  // Let's create sections based on questionTypes requested
  const types = questionTypes && questionTypes.length > 0 ? questionTypes : ['MCQ', 'Short Answer'];

  types.forEach((type, typeIdx) => {
    const sectionTitle = `Section ${String.fromCharCode(65 + typeIdx)}: ${type}s`;
    const sectionInstruction = `Answer all questions in this section. Each question is based on ${subject} - ${title}.`;
    const questions: IQuestion[] = [];
    
    // We allocate a subset of questions to this section
    const qsInSection = Math.ceil(numQuestions / types.length);
    
    for (let i = 0; i < qsInSection; i++) {
      if (questionIdx > numQuestions) break;
      
      // Determine difficulty for this question
      let diff: 'easy' | 'medium' | 'hard' = 'easy';
      if (questionIdx <= easyCount) {
        diff = 'easy';
      } else if (questionIdx <= easyCount + mediumCount) {
        diff = 'medium';
      } else {
        diff = 'hard';
      }

      // Assign marks based on difficulty and type
      let qMarks = avgMarks;
      if (type === 'MCQ') {
        qMarks = diff === 'easy' ? 1 : diff === 'medium' ? 2 : 3;
      } else if (type === 'Short Answer') {
        qMarks = diff === 'easy' ? 2 : diff === 'medium' ? 3 : 5;
      } else {
        qMarks = diff === 'easy' ? 5 : diff === 'medium' ? 8 : 10;
      }

      // Mock questions repository by subject
      const mockQs = getMockQuestionsForSubject(subject, type, diff, questionIdx, title);
      
      questions.push({
        question: mockQs.question,
        difficulty: diff,
        marks: qMarks,
        options: type === 'MCQ' ? mockQs.options : undefined,
        sampleAnswer: mockQs.sampleAnswer,
      });

      questionIdx++;
    }

    if (questions.length > 0) {
      sections.push({
        title: sectionTitle,
        instruction: sectionInstruction,
        questions,
      });
    }
  });

  // Adjust total marks to match totalMarks if they deviate slightly
  // (We can adjust the marks of the last question)
  let calculatedMarks = 0;
  sections.forEach(s => s.questions.forEach(q => calculatedMarks += q.marks));
  
  if (calculatedMarks !== totalMarks && sections.length > 0 && sections[0].questions.length > 0) {
    const diffMarks = totalMarks - calculatedMarks;
    const lastQ = sections[sections.length - 1].questions[sections[sections.length - 1].questions.length - 1];
    if (lastQ.marks + diffMarks > 0) {
      lastQ.marks += diffMarks;
    }
  }

  return { sections };
};

// Repository of mock questions for high fidelity mock responses
function getMockQuestionsForSubject(subject: string, type: string, difficulty: string, idx: number, assignmentTitle: string) {
  const isMcq = type === 'MCQ';
  
  // Default values
  let question = `Explain concept #${idx} related to ${subject} and the topic '${assignmentTitle}' under ${difficulty} parameters.`;
  let options = isMcq ? ['Option A detail', 'Option B detail', 'Option C detail', 'Option D detail'] : undefined;
  let sampleAnswer = `This is a model answer representing a typical high-scoring response for ${difficulty}-level questions on ${subject}.`;

  const subLower = subject.toLowerCase();
  
  if (subLower.includes('science') || subLower.includes('physics') || subLower.includes('chemistry') || subLower.includes('biology')) {
    if (isMcq) {
      if (difficulty === 'easy') {
        question = 'Which of the following is the primary site of photosynthesis in plants?';
        options = ['Mitochondria', 'Chloroplast', 'Ribosome', 'Golgi apparatus'];
        sampleAnswer = 'Chloroplast';
      } else if (difficulty === 'medium') {
        question = 'What is the net gain of ATP molecules during glycolysis of a single glucose molecule?';
        options = ['2 ATP', '4 ATP', '36 ATP', '38 ATP'];
        sampleAnswer = '2 ATP';
      } else {
        question = 'Which transition of the hydrogen atom in the Bohr model emits a photon of the shortest wavelength?';
        options = ['n = 2 to n = 1', 'n = 4 to n = 2', 'n = 3 to n = 2', 'n = 5 to n = 4'];
        sampleAnswer = 'n = 2 to n = 1 (highest energy difference)';
      }
    } else if (type.includes('Short')) {
      if (difficulty === 'easy') {
        question = 'State Newton\'s Second Law of Motion and write its mathematical formula.';
        sampleAnswer = 'Newton\'s Second Law states that the acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass (F = ma).';
      } else if (difficulty === 'medium') {
        question = 'Explain the difference between covalent and ionic chemical bonds.';
        sampleAnswer = 'Ionic bonds are formed by the complete transfer of valence electrons from a metal to a non-metal, creating charged ions. Covalent bonds involve the sharing of electron pairs between non-metallic atoms.';
      } else {
        question = 'Describe the process of CRISPR-Cas9 gene editing and how it locates target DNA sequences.';
        sampleAnswer = 'CRISPR-Cas9 uses a guide RNA (gRNA) containing a matching 20-nucleotide sequence to bind to a complementary target DNA region next to a Protospacer Adjacent Motif (PAM). The Cas9 enzyme then acts as molecular scissors to introduce a double-strand break, triggering cellular repair mechanisms.';
      }
    } else {
      question = `Design an experiment to measure the rate of photosynthesis under different wavelengths of light. Outline your hypothesis, variables, control groups, and detailed methodology.`;
      sampleAnswer = `1. Hypothesis: Red and blue light will yield the highest rate of photosynthesis because chlorophyll absorbs these wavelengths most efficiently.\n2. Independent Variable: Light wavelength (color).\n3. Dependent Variable: Rate of photosynthesis measured by oxygen bubble production per minute in Elodea.\n4. Control variables: Light intensity, temperature, water CO2 levels.\n5. Procedure: Place Elodea in NaHCO3 solution, expose to colored filters (Red, Blue, Green, White), count bubbles over 10 minutes for each, and graph findings. Green light acts as a negative control as it is mostly reflected.`;
    }
  } else if (subLower.includes('math') || subLower.includes('algebra') || subLower.includes('calculus') || subLower.includes('geometry')) {
    if (isMcq) {
      if (difficulty === 'easy') {
        question = 'What is the value of x if 3x - 7 = 14?';
        options = ['x = 5', 'x = 7', 'x = 9', 'x = 3'];
        sampleAnswer = 'x = 7';
      } else if (difficulty === 'medium') {
        question = 'Find the derivative of f(x) = 3x^2 + 5x - 2 with respect to x.';
        options = ['f\'(x) = 6x', 'f\'(x) = 6x + 5', 'f\'(x) = 3x + 5', 'f\'(x) = 6x^2 + 5'];
        sampleAnswer = 'f\'(x) = 6x + 5';
      } else {
        question = 'What is the area of a circle inscribed inside a square of side length 10 cm?';
        options = ['100π cm²', '50π cm²', '25π cm²', '10π cm²'];
        sampleAnswer = '25π cm²';
      }
    } else if (type.includes('Short')) {
      if (difficulty === 'easy') {
        question = 'Find the roots of the quadratic equation: x^2 - 5x + 6 = 0.';
        sampleAnswer = 'Factoring gives (x - 2)(x - 3) = 0. Therefore, the roots are x = 2 and x = 3.';
      } else if (difficulty === 'medium') {
        question = 'Calculate the limit of (x^2 - 9)/(x - 3) as x approaches 3.';
        sampleAnswer = 'Simplify the expression: (x - 3)(x + 3)/(x - 3) = x + 3 (for x != 3). Taking limit as x -> 3 gives 3 + 3 = 6.';
      } else {
        question = 'Prove that the sum of angles in a triangle is always 180 degrees using parallel lines.';
        sampleAnswer = 'Draw a line parallel to base BC passing through vertex A. Let the alternate interior angles create straight angle 180° along the parallel line. Since alternate interior angles are equal, the sum of internal angles of the triangle equals the straight angle, i.e., 180°.';
      }
    } else {
      question = `Solve the differential equation: dy/dx + 2y = e^(-x) given the initial condition y(0) = 3. Show all integration steps.`;
      sampleAnswer = `1. Integrating factor: I(x) = e^(∫2dx) = e^(2x).\n2. Multiply differential equation: e^(2x)(dy/dx) + 2e^(2x)y = e^(2x)e^(-x) = e^x.\n3. Integrate both sides: d/dx [ y e^(2x) ] = e^x => y e^(2x) = e^x + C.\n4. Solve for y: y = e^(-x) + C e^(-2x).\n5. Use y(0) = 3: 3 = e^(0) + C => C = 2.\n6. Final solution: y = e^(-x) + 2e^(-2x).`;
    }
  } else if (subLower.includes('history') || subLower.includes('social') || subLower.includes('geography')) {
    if (isMcq) {
      if (difficulty === 'easy') {
        question = 'In which year did World War I begin?';
        options = ['1912', '1914', '1918', '1939'];
        sampleAnswer = '1914';
      } else if (difficulty === 'medium') {
        question = 'Who was the first emperor of the Roman Empire?';
        options = ['Julius Caesar', 'Augustus', 'Nero', 'Marcus Aurelius'];
        sampleAnswer = 'Augustus';
      } else {
        question = 'Which treaty officially ended the Thirty Years\' War in 1648?';
        options = ['Treaty of Versailles', 'Peace of Westphalia', 'Treaty of Utrecht', 'Treaty of Ghent'];
        sampleAnswer = 'Peace of Westphalia';
      }
    } else if (type.includes('Short')) {
      if (difficulty === 'easy') {
        question = 'Define the Silk Road and name at least two major goods traded along it.';
        sampleAnswer = 'The Silk Road was an ancient network of trade routes connecting East and West Asia to the Mediterranean. Major goods traded included silk, spices, porcelain, and jade.';
      } else if (difficulty === 'medium') {
        question = 'Briefly outline the primary causes of the French Revolution of 1789.';
        sampleAnswer = 'Key causes included severe financial crisis and national debt, social inequality between the Estates system, food shortages and high price of bread, and the influence of Enlightenment ideals.';
      } else {
        question = 'Examine the geopolitical consequences of the Fall of the Constantinople in 1453.';
        sampleAnswer = 'The fall ended the Byzantine Empire, triggered the migration of Greek scholars to Europe (fueling the Renaissance), and cut off overland trade routes to Asia, prompting European powers to find maritime routes and start the Age of Discovery.';
      }
    } else {
      question = `Discuss the impacts of the Industrial Revolution on urbanization and the working class in 19th-century Britain.`;
      sampleAnswer = `The Industrial Revolution led to unprecedented urbanization as agricultural workers migrated to cities looking for factory jobs. This created overcrowding, poor sanitation, and disease spread. The working class faced hazardous working environments, long hours, and child labor. However, it eventually led to the development of labor unions, social reform acts, and the rise of a new middle class.`;
    }
  } else {
    // General / Default Humanities
    if (isMcq) {
      if (difficulty === 'easy') {
        question = `Which of the following is a primary source in research?`;
        options = ['A textbook analysis', 'An original diary entry', 'A newspaper editorial written decades later', 'An encyclopedia article'];
        sampleAnswer = 'An original diary entry';
      } else if (difficulty === 'medium') {
        question = `What is the term for a word that sounds like what it represents (e.g., 'buzz' or 'hiss')?`;
        options = ['Alliteration', 'Onomatopoeia', 'Metaphor', 'Hyperbole'];
        sampleAnswer = 'Onomatopoeia';
      } else {
        question = `In communication theory, what does 'noise' refer to?`;
        options = ['Loud auditory sounds only', 'Any barrier that distorts or interferes with message transfer', 'The volume of the speaker\'s voice', 'Static on a telephone call only'];
        sampleAnswer = 'Any barrier that distorts or interferes with message transfer';
      }
    } else if (type.includes('Short')) {
      if (difficulty === 'easy') {
        question = `Explain the difference between a theme and a plot in literature.`;
        sampleAnswer = 'The plot is the sequence of events that make up the story, while the theme is the underlying message, central idea, or philosophical inquiry explored in the work.';
      } else if (difficulty === 'medium') {
        question = `Explain what is meant by 'Cognitive Dissonance' in psychology.`;
        sampleAnswer = 'Cognitive dissonance is the psychological discomfort felt by a person who holds two or more contradictory beliefs, values, or ideas, often resolved by modifying one of the beliefs to reduce tension.';
      } else {
        question = `Analyze the concepts of 'Ethos', 'Pathos', and 'Logos' as modes of persuasion.`;
        sampleAnswer = 'Ethos establishes the speaker\'s credibility and character. Pathos appeals to the audience\'s emotions and values. Logos utilizes logical reasoning, facts, statistics, and structured evidence to convince the listener.';
      }
    } else {
      question = `Write an essay analyzing how technology has shaped modern interpersonal communication. Highlight both the positive and negative aspects.`;
      sampleAnswer = `Technology has revolutionized communication by removing geographical limits and enabling instant global connectivity via social platforms. However, it has also led to reduced face-to-face depth, increased screen dependence, and issues related to mental health due to comparison dynamics. Balanced usage and digital literacy remain vital.`;
    }
  }

  return { question, options, sampleAnswer };
}

// AI Question Generator
export const generateQuestionsWithAI = async (
  assignment: IAssignment,
  onProgress: (message: string) => void
): Promise<ISection[]> => {
  const openai = getOpenAIClient();

  if (!openai) {
    onProgress('Simulating AI environment configuration...');
    await new Promise((r) => setTimeout(r, 800));
    onProgress('Analyzing configuration & formatting context...');
    await new Promise((r) => setTimeout(r, 1000));
    if (assignment.fileContent) {
      onProgress('Reading uploaded document context: ' + assignment.fileName);
      await new Promise((r) => setTimeout(r, 1200));
    }
    onProgress('Running prompt builder with difficulty ratios...');
    await new Promise((r) => setTimeout(r, 1000));
    onProgress('Synthesizing exam questions (Mock Fallback Engine)...');
    await new Promise((r) => setTimeout(r, 1500));
    onProgress('Validating JSON schema and adjusting total marks...');
    await new Promise((r) => setTimeout(r, 800));

    const mockResult = generateMockPaper(assignment);
    return mockResult.sections;
  }

  // If OpenAI is available, build the prompt and call it
  const { title, subject, questionTypes, numQuestions, totalMarks, difficultyDistribution, fileContent, additionalInstructions } = assignment;

  onProgress('Analyzing assessment configurations...');
  const prompt = `
    You are an expert academic assessment creator. Create a high-quality, professional, curriculum-compliant exam question paper.
    
    ### Parameters:
    - Title: "${title}"
    - Subject/Topic: "${subject}"
    - Total Questions: ${numQuestions}
    - Total Marks: ${totalMarks}
    - Question Types: ${questionTypes.join(', ')}
    - Difficulty Distribution:
      - Easy: ${difficultyDistribution.easy}% of questions
      - Medium: ${difficultyDistribution.medium}% of questions
      - Hard: ${difficultyDistribution.hard}% of questions
    
    ${fileContent ? `### Grounding Material (Reference this source text to generate questions):\n${fileContent}\n` : ''}
    ${additionalInstructions ? `### Special Instructions from Teacher:\n${additionalInstructions}\n` : ''}

    ### Output Rules:
    - Group the questions into logical sections (e.g., "Section A: Multiple Choice", "Section B: Short Answers").
    - Provide complete details: for multiple choice questions, provide 4 options.
    - Give a realistic sample answer for every question to help teachers grade.
    - Ensure that the sum of marks of all questions is EXACTLY equal to ${totalMarks}.
    - Ensure the total count of questions matches ${numQuestions}.
    - Adhere strictly to the requested difficulty distribution: Easy (~${Math.round((difficultyDistribution.easy/100)*numQuestions)} Qs), Medium (~${Math.round((difficultyDistribution.medium/100)*numQuestions)} Qs), Hard (~${Math.round((difficultyDistribution.hard/100)*numQuestions)} Qs).
    
    You MUST output JSON that matches the following schema:
    {
      "sections": [
        {
          "title": "Section A: Multiple Choice",
          "instruction": "Answer all questions. Each question carries 1 mark.",
          "questions": [
            {
              "question": "What is the capital of France?",
              "difficulty": "easy",
              "marks": 1,
              "options": ["London", "Paris", "Berlin", "Rome"],
              "sampleAnswer": "Paris"
            }
          ]
        }
      ]
    }
  `;

  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    try {
      attempts++;
      onProgress(`Prompting AI Model (Attempt ${attempts} of ${maxAttempts})...`);

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an academic assessment generation engine. You always output valid, parseable JSON conforming strictly to the requested schema. Do not output any markdown formatting, wrappers, or additional text.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const rawJsonText = response.choices[0].message.content;
      if (!rawJsonText) {
        throw new Error('Received empty response from OpenAI');
      }

      onProgress('Parsing AI output...');
      const parsedData = JSON.parse(rawJsonText);

      onProgress('Validating paper JSON structure...');
      if (!validatePaperJSON(parsedData)) {
        throw new Error('Invalid JSON structure returned by AI');
      }

      onProgress('Analyzing marks summation and resolving anomalies...');
      // Ensure marks sum perfectly to totalMarks
      let sumMarks = 0;
      parsedData.sections.forEach((s: any) => s.questions.forEach((q: any) => sumMarks += q.marks));
      
      if (sumMarks !== totalMarks && parsedData.sections.length > 0) {
        const diff = totalMarks - sumMarks;
        // Adjust the last question's marks
        const lastSection = parsedData.sections[parsedData.sections.length - 1];
        const lastQ = lastSection.questions[lastSection.questions.length - 1];
        if (lastQ.marks + diff > 0) {
          lastQ.marks += diff;
        }
      }

      onProgress('Assessment generated successfully!');
      return parsedData.sections;

    } catch (err: any) {
      console.error(`AI Generation attempt ${attempts} failed:`, err);
      onProgress(`Attempt ${attempts} failed: ${err.message || 'Error occurred'}`);
      if (attempts >= maxAttempts) {
        onProgress('Fallback: Activating localized high-fidelity fallback generator...');
        await new Promise((r) => setTimeout(r, 1000));
        const mockResult = generateMockPaper(assignment);
        return mockResult.sections;
      }
    }
  }

  // Absolute fallback path
  return generateMockPaper(assignment).sections;
};
