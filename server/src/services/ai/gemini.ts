import { GoogleGenAI } from "@google/genai";

// Initialize Gemini client. If API key is not in env, we fall back to a placeholder
// and handle runtime checks gracefully.
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ GEMINI_API_KEY environment variable is not defined!");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export interface ExtractedResume {
  name?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  skills: string[];
  experienceSummary?: string;
  education?: Array<{ degree?: string; school?: string; year?: string }>;
  experience?: Array<{ role?: string; company?: string; duration?: string; bullets?: string[] }>;
  projects?: Array<{ name?: string; description?: string; technologies?: string[]; link?: string }>;
  achievements?: string[];
  awards?: string[];
  certifications?: string[];
}

export interface AtsAnalysis {
  atsScore: number;
  technicalMatch: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
}

export interface TailoredResumeData {
  summary: string;
  experienceBullets: Array<{ original: string; tailored: string }>;
}

export interface InterviewQuestion {
  question: string;
  type: "HR" | "Technical" | "System Design";
  suggestedAnswer: string;
}

export interface InterviewPrepData {
  questions: InterviewQuestion[];
  dsaTopics: string[];
  systemDesignFocus: string[];
}

/**
 * Unified helper to call Gemini API with exponential backoff retries and model fallbacks
 */
async function callGeminiWithRetry(params: {
  contents: string;
  responseMimeType?: string;
}): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error("Gemini API key is not configured in server/.env");
  }

  // Fallback model list: primary -> secondary -> tertiary -> quaternary
  const models = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite"
  ];
  let lastError: any = null;

  for (const model of models) {
    let attempt = 0;
    const maxRetries = 3;
    let delay = 1000; // starts at 1 second

    while (attempt <= maxRetries) {
      try {
        console.log(`[Gemini Service] Requesting ${model} (attempt ${attempt + 1}/${maxRetries + 1})...`);
        const response = await ai.models.generateContent({
          model: model,
          contents: params.contents,
          config: params.responseMimeType ? { responseMimeType: params.responseMimeType } : undefined,
        });

        if (!response.text) {
          throw new Error(`Empty response from Gemini model ${model}`);
        }

        return response.text;
      } catch (err: any) {
        lastError = err;
        attempt++;

        // Determine if error is transient (e.g., 503, 429, UNAVAILABLE, etc.)
        const status = err.status || err.statusCode || err.code || err.error?.code;
        const message = err.message || '';
        const statusStr = err.error?.status || '';

        const isTransient =
          status === 503 ||
          status === 429 ||
          status === 'UNAVAILABLE' ||
          statusStr === 'UNAVAILABLE' ||
          message.includes('503') ||
          message.includes('429') ||
          message.includes('high demand') ||
          message.includes('UNAVAILABLE') ||
          message.includes('RESOURCE_EXHAUSTED');

        if (isTransient) {
          if (attempt <= maxRetries) {
            const jitter = Math.random() * 500;
            const backoffDelay = delay + jitter;
            console.warn(
              `[Gemini Service] Transient error (${status || message}) on ${model}. Retrying in ${Math.round(
                backoffDelay
              )}ms...`
            );
            await new Promise((resolve) => setTimeout(resolve, backoffDelay));
            delay *= 2; // Exponential backoff
          } else {
            console.warn(
              `[Gemini Service] Max retries (${maxRetries}) reached for model ${model} on transient error.`
            );
            // Will break loop and fall back to the next model
            break;
          }
        } else {
          // If not transient (e.g. Bad request, authentication error, blocked prompt), fail immediately
          console.error(`[Gemini Service] Non-transient error on model ${model}:`, err);
          throw err;
        }
      }
    }
  }

  throw new Error(`All Gemini models failed. Last error: ${lastError?.message || lastError}`);
}

export const geminiService = {
  /**
   * Parses raw resume text into structured schema using Gemini
   */
  async parseResume(text: string): Promise<ExtractedResume> {
    const prompt = `
      You are an expert resume parser. Analyze the following raw resume text and extract structured information.
      Return the output strictly in JSON format matching the schema below.
      Do not invent information. If a field is missing, leave it out or return an empty array/null.

      Schema:
      {
        "name": "Full Name",
        "email": "Email Address",
        "phone": "Phone Number",
        "linkedin": "LinkedIn profile URL",
        "github": "GitHub profile URL",
        "portfolio": "Portfolio or personal website URL",
        "skills": ["Skill 1", "Skill 2"],
        "experienceSummary": "Short professional summary",
        "education": [
          { "degree": "Degree Name", "school": "School Name", "year": "Year" }
        ],
        "experience": [
          {
            "role": "Role Title",
            "company": "Company Name",
            "duration": "Duration (e.g. 2020 - 2023)",
            "bullets": ["Action verb bullet 1", "Action verb bullet 2"]
          }
        ],
        "projects": [
          {
            "name": "Project Name",
            "description": "Short project description",
            "technologies": ["React", "Node.js"],
            "link": "Project repository or demo URL"
          }
        ],
        "achievements": ["Achievement 1", "Achievement 2"],
        "awards": ["Award 1", "Award 2"],
        "certifications": ["Certification 1", "Certification 2"]
      }

      Raw Resume Text:
      ${text}
    `;

    try {
      const jsonText = await callGeminiWithRetry({
        contents: prompt,
        responseMimeType: "application/json",
      });
      return JSON.parse(jsonText) as ExtractedResume;
    } catch (err: any) {
      console.error("Error in parseResume Gemini service:", err);
      throw err;
    }
  },

  /**
   * Compares a parsed resume structure (or text) against a job description
   */
  async analyzeAts(resumeText: string, jdText: string): Promise<AtsAnalysis> {
    const prompt = `
      You are an expert ATS (Applicant Tracking System) recruiter. Compare the following Candidate Resume against the Job Description.
      Provide a scoring from 0 to 100, keyword extraction, and gap analysis.
      Your output must be strictly in JSON format matching the schema below.

      Schema:
      {
        "atsScore": 75, // integer 0-100 representing overall match
        "technicalMatch": 80, // integer 0-100 representing skills/tech match
        "matchedKeywords": ["React", "TypeScript"], // keywords found in both resume and JD
        "missingKeywords": ["Playwright", "Docker"], // keywords in JD but missing in resume
        "suggestions": [
          "Highlight experience with testing tools like Playwright if you have it.",
          "Describe how you worked with cloud/container tools like Docker."
        ]
      }

      Candidate Resume:
      ${resumeText}

      Job Description:
      ${jdText}
    `;

    try {
      const jsonText = await callGeminiWithRetry({
        contents: prompt,
        responseMimeType: "application/json",
      });
      return JSON.parse(jsonText) as AtsAnalysis;
    } catch (err: any) {
      console.error("Error in analyzeAts Gemini service:", err);
      throw err;
    }
  },

  /**
   * Rewrites experience bullet points to match the JD keywords while remaining truthful
   */
  async tailorResume(resumeText: string, jdText: string): Promise<TailoredResumeData> {
    const prompt = `
      You are a resume writer helper. Your task is to review the Candidate Resume and the Job Description, and rewrite:
      1. The professional summary (tailor it for the job).
      2. Individual project or experience bullet points, adding relevant keywords from the JD where they fit naturally.
      
      CRITICAL RULE: Keep bullet rewrites truthful to the original context. Do not invent new jobs, change titles, or fabricate experiences.
      Provide the output strictly in JSON format matching the schema below.

      Schema:
      {
        "summary": "Tailored professional summary copy.",
        "experienceBullets": [
          {
            "original": "Worked on frontend features using JS and CSS.",
            "tailored": "Developed high-performance frontend interfaces using React, TypeScript, and modern styling sheets to align with design standards."
          }
        ]
      }

      Candidate Resume:
      ${resumeText}

      Job Description:
      ${jdText}
    `;

    try {
      const jsonText = await callGeminiWithRetry({
        contents: prompt,
        responseMimeType: "application/json",
      });
      return JSON.parse(jsonText) as TailoredResumeData;
    } catch (err: any) {
      console.error("Error in tailorResume Gemini service:", err);
      throw err;
    }
  },

  /**
   * Generates a tailored cover letter
   */
  async generateCoverLetter(
    resumeText: string,
    jdText: string,
    company: string,
    role: string,
    tone: string
  ): Promise<string> {
    const prompt = `
      You are an expert career coach. Write a customized cover letter for:
      - Company: ${company}
      - Role: ${role}
      - Tone: ${tone} (e.g. Formal, Startup-style, Technical, Concise)

      Use details from the Candidate Resume and align it with the Job Description keywords and mission.
      Keep it professional, compelling, and free of placeholder text. 
      Output the cover letter directly as formatted plain text (using double line breaks for paragraphs).

      Candidate Resume:
      ${resumeText}

      Job Description:
      ${jdText}
    `;

    try {
      const text = await callGeminiWithRetry({
        contents: prompt,
      });
      return text;
    } catch (err: any) {
      console.error("Error in generateCoverLetter Gemini service:", err);
      throw err;
    }
  },

  /**
   * Generates custom interview preparation questions and study guide
   */
  async generateInterviewPrep(
    resumeText: string,
    jdText: string,
    company: string,
    role: string
  ): Promise<InterviewPrepData> {
    const prompt = `
      You are a technical interviewer at a tier-1 company. Based on the Candidate Resume and the Job Description, generate a custom interview preparation guide for the role of ${role} at ${company}.
      Provide a list of HR questions, Technical questions, DSA topics to study, and System Design focus areas.
      Your output must be strictly in JSON format matching the schema below.

      Schema:
      {
        "questions": [
          {
            "question": "Tell me about a time you solved a complex backend issue.",
            "type": "HR", // "HR", "Technical", or "System Design"
            "suggestedAnswer": "Explain using the STAR method: Situation, Task, Action, Result. Emphasize teamwork and problem solving."
          }
        ],
        "dsaTopics": ["Arrays & Hashing", "Recursion", "Dynamic Programming"],
        "systemDesignFocus": ["Caching layers", "Rate limiting design", "Database indexing"]
      }

      Candidate Resume:
      ${resumeText}

      Job Description:
      ${jdText}
    `;

    try {
      const jsonText = await callGeminiWithRetry({
        contents: prompt,
        responseMimeType: "application/json",
      });
      return JSON.parse(jsonText) as InterviewPrepData;
    } catch (err: any) {
      console.error("Error in generateInterviewPrep Gemini service:", err);
      throw err;
    }
  },
};
