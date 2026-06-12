import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const generateLearningPathAPI = async (interests, skill_level, goals) => {
    const prompt = `
You are an expert AI Learning Advisor. Build a highly structured learning path for a student with the following profile:
- Interests: ${interests.join(', ')}
- Skill Level: ${skill_level}
- Goals: ${goals}

You MUST output ONLY valid JSON using exactly this structure:
{
  "path_title": "String",
  "description": "String",
  "topics": [
    {
      "title": "String",
      "description": "String",
      "resources": [
        {"title": "String", "url": "String", "type": "article|video|course"}
      ]
    }
  ]
}
Return between 3 to 7 core topics to master, ordered logically for progression. No extra text or markdown formatting outside the JSON block.
`;

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-3.5-flash",
            systemInstruction: "You are an expert AI outputting strictly structured JSON data.",
            generationConfig: { responseMimeType: "application/json" }
        });

        const result = await model.generateContent(prompt);
        const rawResponse = result.response.text();
        return JSON.parse(rawResponse);
    } catch (error) {
        console.error("Gemini Error (generateLearningPathAPI):", error);
        throw new Error("Failed to generate learning path from AI.");
    }
};

export const recommendNextActionAPI = async (completedTopics, remainingTopics) => {
    const prompt = `
You are an intelligent tutor. A student is working through a learning path. 
Here are the topics they have ALREADY COMPLETED:
${JSON.stringify(completedTopics.map(t => t.title))}

Here are the topics REMAINING:
${JSON.stringify(remainingTopics.map(t => t.title))}

Based on this progress, recommend what they should do next. 
You MUST output ONLY valid JSON using exactly this structure:
{
  "next_topic": "String (Name of the recommended topic)",
  "revision_suggestion": "String (A past topic they should review or how connects to current)",
  "practice_task": "String (A small hands-on task combining what they learned)"
}
No extra text or markdown formatting outside the JSON block.
`;

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-3.5-flash",
            systemInstruction: "You are an expert AI outputting strictly structured JSON data.",
            generationConfig: { responseMimeType: "application/json" }
        });

        const result = await model.generateContent(prompt);
        const rawResponse = result.response.text();
        return JSON.parse(rawResponse);
    } catch (error) {
        console.error("Gemini Error (recommendNextActionAPI):", error);
        throw new Error("Failed to generate recommendation from AI.");
    }
};
