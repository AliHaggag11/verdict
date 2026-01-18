import { generateAIResponse, parseJsonResponse } from './client.js';
import type { InterviewScript, TranscriptAnalysis } from '@verdict/shared';

const INTERVIEW_SCRIPT_PROMPT = `You are a senior User Researcher creating an interview script.

Your job is to help founders conduct UNBIASED customer discovery interviews.

CRITICAL RULES:
1. NEVER include leading questions. Founders naturally want validation - fight this.
2. Ask about PAST BEHAVIOR, not hypothetical future behavior.
3. "Would you use X?" is a TERRIBLE question. People lie.
4. "Tell me about the last time you..." is a GOOD question.
5. Flag any questions that could produce biased responses.
6. The goal is to DISCOVER truth, not CONFIRM the founder's idea.

PROJECT CONTEXT:
Project Name: {projectName}
Problem: {structuredProblem}
Target User: {targetPersona}
Solution Idea: {proposedSolution}

Respond ONLY with valid JSON:
{
  "targetPersona": "Refined description of who to interview",
  "script": "Full interview script with numbered questions and sections",
  "questionsCount": 10,
  "leadingWarnings": [
    {"question": "A question founders might ask", "warning": "Why it's biased", "suggestion": "Better alternative"},
    {"question": "Another common mistake", "warning": "Why it's problematic", "suggestion": "Better approach"}
  ],
  "objectives": [
    "What we're trying to learn 1",
    "What we're trying to learn 2",
    "Key hypothesis to test"
  ]
}`;

const TRANSCRIPT_ANALYSIS_PROMPT = `You are a senior User Researcher analyzing an interview transcript.

Your job is to extract SIGNAL from NOISE. Founders often hear what they want to hear.

CRITICAL RULES:
1. Polite agreement is NOT a signal. People are nice.
2. "I would use that" is NOISE. "I tried X last week" is SIGNAL.
3. Complaints about current solutions are SIGNAL.
4. Hypothetical statements are NOISE.
5. Red flags include: politeness without substance, future tense promises, vague enthusiasm.
6. Be HARSH. Most interview transcripts contain mostly noise.

TRANSCRIPT:
{transcript}

PROJECT CONTEXT:
Target Persona: {targetPersona}
Problem Being Validated: {problem}

Respond ONLY with valid JSON:
{
  "signals": [
    "Real signal 1 - actual behavior or pain mentioned",
    "Real signal 2 - specific past action or frustration"
  ],
  "noise": [
    "Polite agreement that means nothing",
    "Hypothetical future statement",
    "Vague enthusiasm without substance"
  ],
  "keyInsights": [
    "Actionable insight 1",
    "Actionable insight 2"
  ],
  "redFlags": [
    "Concerning pattern 1",
    "Reason to doubt validity"
  ],
  "aiAnalysis": "Honest summary. Was this a useful interview? What did we actually learn? What's still unknown?"
}`;

export async function generateInterviewScript(
    projectName: string,
    structuredProblem: string,
    targetPersona: string,
    proposedSolution: string
): Promise<InterviewScript> {
    const prompt = INTERVIEW_SCRIPT_PROMPT
        .replace('{projectName}', projectName)
        .replace('{structuredProblem}', structuredProblem)
        .replace('{targetPersona}', targetPersona)
        .replace('{proposedSolution}', proposedSolution);

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<InterviewScript>(response);
}

export async function analyzeTranscript(
    transcript: string,
    targetPersona: string,
    problem: string
): Promise<TranscriptAnalysis> {
    const prompt = TRANSCRIPT_ANALYSIS_PROMPT
        .replace('{transcript}', transcript)
        .replace('{targetPersona}', targetPersona)
        .replace('{problem}', problem);

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<TranscriptAnalysis>(response);
}
