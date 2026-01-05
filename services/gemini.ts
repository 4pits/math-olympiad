import { GoogleGenAI, Type } from "@google/genai";
import { Question, MathTopic, GradeLevel } from "../types";

// Helper to ensure we have an API key before trying to use the service
const getApiKey = (): string | undefined => {
  return process.env.API_KEY;
};

export const generateQuestionsForSet = async (
  setId: number,
  count: number = 5,
  topic: MathTopic = 'All',
  gradeLevel: GradeLevel = 'grades-3-4'
): Promise<Question[]> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("No API Key found. Returning mock data.");
    return generateMockQuestions(setId, count, topic, gradeLevel);
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Grade-specific instructions - COMPETITION LEVEL DIFFICULTY
  const gradeInstructions = gradeLevel === 'grades-5-6'
    ? `Target Audience: Grades 5-6 (Approx 10-12 years old).
       Difficulty Level: HARD - AMC 8 Finals / IMC / Math Kangaroo Gold Medal Level.
       Question Style: Create genuinely challenging problems that would appear in actual competitions.
       Include: algebraic reasoning, fraction/decimal operations with multiple steps,
       advanced geometry (angles, area calculations, spatial reasoning), number theory,
       combinatorics (counting problems, permutations), and complex multi-step logical deduction.
       These should NOT be straightforward - they should require clever thinking and multiple solution steps.
       Aim for problems that only 30-40% of students would solve correctly.`
    : `Target Audience: Grades 3-4 (Approx 8-10 years old).
       Difficulty Level: HARD - Math Kangaroo Silver/Gold Medal / MOEMS Competition Level.
       Question Style: Create genuinely challenging problems that require deep thinking.
       Include: complex pattern recognition, geometry puzzles (symmetry, folding, shapes),
       multi-step arithmetic with carries and borrows, logical deduction chains,
       and tricky word problems with hidden constraints.
       These should NOT be basic textbook problems - they should challenge top math students.
       Aim for problems that only 40-50% of students would solve correctly.`;

  // System instruction to ensure high quality Math Olympiad style questions
  const systemInstruction = `
    You are a world-class Math Olympiad content creator designing competition-level problems.
    Your goal is to create GENUINELY CHALLENGING problems at Math Kangaroo, IMC, or AMC difficulty.
    
    IMPORTANT: These problems should be HARD. Not school homework level, but COMPETITION level.
    Each problem should require multiple steps of reasoning or a clever insight to solve.
    
    ${gradeInstructions}
    
    Topics Allowed: Logic, Geometry, Arithmetic, Combinatorics, Word Problem.
    ${topic !== 'All' ? `IMPORTANT: You must ONLY generate questions related to the topic: "${topic}".` : ''}
    
    Constraints:
    - Create exactly ${count} questions.
    - Make each question genuinely challenging - avoid trivial or straightforward problems.
    - Provide 4 distinct multiple-choice options where wrong answers are plausible (common mistakes).
    - Ensure the 'correctAnswer' matches exactly one of the 'options'.
    - Provide a detailed, step-by-step 'explanation' that teaches the solution method clearly.
    - DO NOT use markdown in the JSON values.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Generate ${count} unique, challenging Math Olympiad questions for Practice Set #${setId}. ${topic !== 'All' ? `Focus exclusively on ${topic}.` : ''}`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Unique ID for the question" },
              text: { type: Type.STRING, description: "The question text" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 4 multiple choice options"
              },
              correctAnswer: { type: Type.STRING, description: "The correct option text" },
              explanation: { type: Type.STRING, description: "Detailed explanation of the solution" },
              topic: {
                type: Type.STRING,
                enum: ['Logic', 'Geometry', 'Arithmetic', 'Combinatorics', 'Word Problem'],
                description: "The mathematical topic"
              },
              difficulty: {
                type: Type.STRING,
                enum: ['Medium', 'Hard', 'Challenging'],
                description: "Difficulty level"
              }
            },
            required: ["text", "options", "correctAnswer", "explanation", "topic", "difficulty"]
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as Question[];
      // Ensure IDs are unique-ish if the model generated generic ones
      return data.map((q, idx) => ({ ...q, id: `set-${setId}-gen-${Date.now()}-${idx}` }));
    }
    throw new Error("No text returned from Gemini");

  } catch (error) {
    console.error("Gemini API Error:", error);
    return generateMockQuestions(setId, count, topic, gradeLevel);
  }
};

// Fallback Mock Data generator if API fails or key is missing
const generateMockQuestions = (setId: number, count: number, topic: MathTopic, gradeLevel: GradeLevel): Question[] => {
  const baseQuestions: Question[] = [
    {
      id: `mock-${setId}-1`,
      text: "A digital clock shows the time 20:19. What is the shortest time until all digits are different again?",
      options: ["1 min", "2 min", "3 min", "5 min"],
      correctAnswer: "1 min",
      explanation: "Detailed logic explanation here...",
      topic: "Logic",
      difficulty: "Hard"
    },
    {
      id: `mock-${setId}-2`,
      text: "Peter chose a number, divided it by 7, then added 7, and finally multiplied the result by 7. He got 777. What number did he choose?",
      options: ["728", "721", "7", "111"],
      correctAnswer: "728",
      explanation: "Working backwards explanation here...",
      topic: "Arithmetic",
      difficulty: "Medium"
    },
    {
      id: `mock-${setId}-3`,
      text: "A square piece of paper is folded twice as shown to make a smaller square. Then a hole is punched through the folded paper. When unfolded, how many holes will the paper have?",
      options: ["1", "2", "4", "8"],
      correctAnswer: "4",
      explanation: "Folding logic explanation here...",
      topic: "Geometry",
      difficulty: "Medium"
    }
  ];

  // Filter base questions if topic is selected (basic simulation)
  let pool = baseQuestions;
  if (topic !== 'All') {
    pool = baseQuestions.filter(q => q.topic === topic);
    if (pool.length === 0) pool = baseQuestions; // Fallback if no mock data for topic
  }

  // Fill up to 'count' by cycling
  const results: Question[] = [];
  for (let i = 0; i < count; i++) {
    const template = pool[i % pool.length];
    results.push({
      ...template,
      id: `mock-${setId}-${i}-${Date.now()}`
    });
  }
  return results;
};
