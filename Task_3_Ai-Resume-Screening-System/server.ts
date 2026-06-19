import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up standard logging and JSON parsing with a larger limit for long resumes
  app.use(express.json({ limit: "15mb" }));

  // Initialize the Gemini API client
  // Use GEMINI_API_KEY from environment variables
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API endpoint for resume screening
  app.post("/api/screen", async (req: express.Request, res: express.Response) => {
    try {
      const { resume, jobDescription } = req.body;

      if (!resume || !resume.trim()) {
        return res.status(400).json({ error: "The resume text content cannot be empty." });
      }

      if (!jobDescription || !jobDescription.trim()) {
        return res.status(400).json({ error: "The job description text content cannot be empty." });
      }

      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
        return res.status(500).json({ 
          error: "Gemini API key is not configured in Secrets. Please define GEMINI_API_KEY in Settings." 
        });
      }

      const prompt = `
You are an expert HR Specialist and Executive Recruiter with over 15 years of technical screening experience.
Analyze the following Candidate's Resume against the target Job Description.

Perform a thorough, objective, and evidence-based fit analysis. Extract skill gaps, matching items, strengths, weaknesses, and provide a professional final recommendation.

Resume Text:
"""
${resume.trim()}
"""

Job Description Text:
"""
${jobDescription.trim()}
"""
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an objective recruiting intelligence AI designed to evaluate resumes against job requirements. Extract technical skills, soft skills, tools, and domain alignments. Be highly realistic—do not inflate matching scores. If experiences levels don't match, or key frameworks are absent in the resume, ensure they are listed in missing skills and weigh down the match score accordingly.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchScore: {
                type: Type.INTEGER,
                description: "Calculated match percentage from 0 to 100 based strictly on experience level alignment, mandatory skills, optional skills, and key qualifications matched."
              },
              matchingSkills: {
                type: Type.ARRAY,
                description: "Categorized skills, technologies, certifications, and concepts found in both the resume and the job description.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skillName: { type: Type.STRING, description: "Name of the skill, e.g., 'React', 'Project Management', 'Docker'" },
                    category: { type: Type.STRING, description: "One of: 'Technical', 'Workflow / Management', 'Soft Skills', 'Tools / Platforms'" }
                  },
                  required: ["skillName", "category"]
                }
              },
              missingSkills: {
                type: Type.ARRAY,
                description: "Required or preferred skills mentioned in the job description that were NOT explicitly or contextually found in the resume.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skillName: { type: Type.STRING, description: "Name of the missing requirement" },
                    category: { type: Type.STRING, description: "One of: 'Technical', 'Workflow / Management', 'Soft Skills', 'Tools / Platforms'" }
                  },
                  required: ["skillName", "category"]
                }
              },
              strengths: {
                type: Type.ARRAY,
                description: "3 to 5 key competitive strengths which represent strong alignment or exceptional background for the role.",
                items: { type: Type.STRING }
              },
              weaknesses: {
                type: Type.ARRAY,
                description: "3 to 5 realistic limitations, concerns, or gaps found between the candidate's resume and job requirements (e.g., missing level of seniority, no experience in industry-specific tools).",
                items: { type: Type.STRING }
              },
              finalRecommendation: {
                type: Type.OBJECT,
                properties: {
                  recommendationStatus: {
                    type: Type.STRING,
                    description: "Verdict strictly chosen from: 'Strong Shortlist', 'Proceed to Interview', 'Hold for Future Roles', 'Not a Match'"
                  },
                  summary: {
                    type: Type.STRING,
                    description: "A professional, objective 2-3 sentence HR evaluation summary of why this score was assigned and the overall alignment fit."
                  },
                  actionableFeedback: {
                    type: Type.ARRAY,
                    description: "3 highly tailored follow-up screening questions or feedback suggestions that an HR reviewer or hiring manager should present during a call.",
                    items: { type: Type.STRING }
                  }
                },
                required: ["recommendationStatus", "summary", "actionableFeedback"]
              },
              roleAnalysis: {
                type: Type.OBJECT,
                properties: {
                  jobTitleMatched: {
                    type: Type.STRING,
                    description: "The estimated professional level/tier aligned (e.g., 'Mid-Level Fullstack Developer', 'Staff Product Manager', 'Junior Data Analyst')"
                  },
                  yearsOfExperienceMatched: {
                    type: Type.STRING,
                    description: "Literal comparison of required vs candidate's years of experience (e.g., 'Candidate: ~4 years vs Required: 5+ years')"
                  }
                },
                required: ["jobTitleMatched", "yearsOfExperienceMatched"]
              }
            },
            required: [
              "matchScore",
              "matchingSkills",
              "missingSkills",
              "strengths",
              "weaknesses",
              "finalRecommendation",
              "roleAnalysis"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response output from Gemini.");
      }

      // Parse and return the structured JSON screening output
      const resultData = JSON.parse(responseText.trim());
      return res.json(resultData);

    } catch (err: any) {
      console.error("Resume screening api error:", err);
      return res.status(500).json({ 
        error: err.message || "An error occurred while evaluating the resume." 
      });
    }
  });

  // Serve static UI or mount Vite development assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Resume Screening System backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
