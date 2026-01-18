import { prisma } from '@verdict/database';
import { generateAIResponse, parseJsonResponse } from './client.js';

interface ThemeInsight {
    name: string;
    description: string;
    sentiment: number;
    quotes: { text: string; context: string }[];
}

/**
 * Uses AI to analyze an interview transcript and extract key themes and sentiment.
 */
export async function analyzeInterviewTranscript(projectId: string, interviewId: string, transcript: string) {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
    });

    if (!project) throw new Error('Project not found');

    const prompt = `
        You are a user researcher. Analyze the following interview transcript for a startup project named "${project.name}".
        
        Transcript:
        """
        ${transcript}
        """
        
        Extract the top 3-5 recurring themes or pain points. For each theme:
        1. Give it a concise name.
        2. Provide a 1-sentence description.
        3. Assign a sentiment score from -1 (very frustrated/negative) to 1 (very positive/excited).
        4. Extract 1-2 direct quotes that support this theme with brief context.
        
        Format your response as a valid JSON object only.
        
        Required JSON Structure:
        {
            "themes": [
                {
                    "name": string,
                    "description": string,
                    "sentiment": number,
                    "quotes": [
                        { "text": string, "context": string }
                    ]
                }
            ]
        }
    `;

    const response = await generateAIResponse(prompt);
    const data = parseJsonResponse<{ themes: ThemeInsight[] }>(response);

    // Upsert themes into the database
    for (const themeData of data.themes) {
        await prisma.theme.create({
            data: {
                projectId,
                interviewId,
                name: themeData.name,
                description: themeData.description,
                sentiment: themeData.sentiment,
                quotes: themeData.quotes as any,
            }
        });
    }

    return data.themes;
}

/**
 * Aggregates survey responses to provide high-level insights.
 */
export async function summarizeSurveyInsights(surveyId: string) {
    const survey = await prisma.survey.findUnique({
        where: { id: surveyId },
        include: { responses: true }
    });

    if (!survey || survey.responses.length === 0) return null;

    const prompt = `
        You are a data analyst. Summarize these survey responses for the survey "${survey.title}".
        
        Questions:
        ${JSON.stringify(survey.questions)}
        
        Responses:
        ${JSON.stringify(survey.responses.map((r: any) => r.answers))}
        
        Identify the most significant trends, common complaints, and surprising insights.
        Format your response as a concise summary paragraph and a list of 3 key takeaways.
        
        Return JSON structure:
        {
            "summary": string,
            "takeaways": string[]
        }
    `;

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<{ summary: string; takeaways: string[] }>(response);
}

/**
 * Uses AI to generate a survey based on research goals.
 */
export async function generateAISurvey(projectId: string, goal: string) {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
    });

    if (!project) throw new Error('Project not found');

    const prompt = `
        You are a user researcher designing a survey for a startup project named "${project.name}".
        
        Research Goal:
        "${goal}"
        
        Generate a professional survey with 5-7 questions. Use a mix of:
        - Multiple choice (for demographic or categorical data)
        - Rating scale 1-5 (for sentiment or importance)
        - Short text (for qualitative feedback)
        
        Format your response as a valid JSON object only.
        
        Required JSON Structure:
        {
            "title": string,
            "description": string,
            "questions": [
                {
                    "id": string (unique random short string),
                    "type": "multiple-choice" | "text" | "rating",
                    "question": string,
                    "options": string[] (only for multiple-choice, otherwise omit)
                }
            ]
        }
    `;

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<{ title: string; description: string; questions: any[] }>(response);
}
