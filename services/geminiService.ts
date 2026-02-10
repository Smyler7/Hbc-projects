import { GoogleGenAI } from "@google/genai";
import { MODEL_NAME } from "../constants";
import { UserContext, ReportData } from "../types";

const getAIClient = () => {
    if (!process.env.API_KEY) {
        throw new Error("API Key is missing");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const suggestTopics = async (level: string, subject: string): Promise<string[]> => {
    const ai = getAIClient();
    
    const systemInstruction = `You are a specialist in the ZIMSEC syllabus. Suggest 5 simple problems commonly found at a school in Zimbabwe that can be solved specifically using the principles of "${subject}" at ${level} level. Format as a simple JSON array of strings. Each string should be 1-5 words.`;
    
    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Provide school-based problems for ${subject}`,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json"
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
        return [];
    } catch (error) {
        console.error("Error fetching suggestions:", error);
        throw error;
    }
};

export const generateReport = async (context: UserContext): Promise<ReportData> => {
    const ai = getAIClient();
    const { level, subject, school, city, topic } = context;
    
    const isSTEM = ["Mathematics", "Physics", "Chemistry", "Computer Science", "STEM Pathway", "Engineering", "Technology"].some(s => subject?.includes(s));
    
    const systemInstruction = `Act as an HBC Specialist for ZIMSEC. Generate a 6-Stage High-Distinction project.
    Level: ${level}, Subject: ${subject}, School: ${school} in ${city}. Problem: ${topic}.
    
    TITLE REQUIREMENT: Formulate as: "An investigation on the problem of ${topic} at ${school}".
    
    FORMAT (JSON):
    {
      "title": "String",
      "stages": [
        {
           "num": 1,
           "name": "Problem Identification",
           "content": "Description of causes and impacts at ${school}."
        },
        {
           "num": 2,
           "name": "Investigation",
           "content": "Introductory text.",
           "solutions": [
              { "name": "Solution 1", "merits": ["...","...","..."], "demerits": ["..."], "schools": ["School A in ${city}", "School B in ${city}", "School C in ${city}"] }
           ]
        },
        {
           "num": 3,
           "name": "Generation of Solutions",
           "content": "Introductory text.",
           "solutions": [
               { "name": "Diff Solution 1", "merits": ["..."], "demerits": ["..."] }
           ]
        },
        {
            "num": 4,
            "name": "Development of Solution",
            "content": "Introductory text.",
            "reasons": ["Reason 1 linked to syllabus", "Reason 2...", "Reason 3...", "Reason 4...", "Reason 5..."]
        },
        {
            "num": 5,
            "name": "Presentation of Artifact",
            "content": "Detailed description of the final model/artifact/system."
        },
        {
            "num": 6,
            "name": "Evaluation",
            "content": "Overview.",
            "challenges": ["..."],
            "achievements": ["..."],
            "recommendations": ["..."]
        }
      ]
    }
    
    ${isSTEM ? "STEM REQUIREMENT: Include relevant formulas and calculations in descriptions where possible." : ""}
    HUMANIZATION: Student language for ${level}. No AI tropes.
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Generate HBC report for ${topic}`,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json"
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as ReportData;
        }
        throw new Error("No content generated");
    } catch (error) {
        console.error("Error generating report:", error);
        throw error;
    }
};