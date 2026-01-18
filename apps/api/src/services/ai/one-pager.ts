import { generateAIResponse, parseJsonResponse } from './client.js';

const ONE_PAGER_PROMPT = `You are a startup expert helping a founder create a "One-Pager" executive summary.
This document is used to get a first meeting with investors. It fits on a single A4 page.

PROJECT CONTEXT:
Name: {name}
Description: {description}
Problem: {problem}
Solution: {solution}
Market: {targetCustomer}
Competitors: {competitors}
Revenue Model: {revenueModel}

TASK:
Synthesize this information into a high-impact, professional structure.
- "headline": A punchy 5-7 word value proposition.
- "problem": 2-3 sentences summarizing the pain.
- "solution": 2-3 sentences on the "magic".
- "market": Specific sizing and target profile.
- "traction": Fake/Placeholder or real traction if available in description. If not, emphasize "Early validation".
- "team": Summary of key strengths needed.
- "ask": The funding requirement.

Respond ONLY with valid JSON:
{
  "headline": "...",
  "problem": "...",
  "solution": "...",
  "market": "...",
  "traction": "...",
  "team": "...",
  "ask": "..."
}
`;

export async function generateOnePagerContent(project: {
    name: string;
    description: string;
    ideaAnalysis: any;
    competitors: any[];
    financials: any;
}) {
    const prompt = ONE_PAGER_PROMPT
        .replace('{name}', project.name)
        .replace('{description}', project.description)
        .replace('{problem}', project.ideaAnalysis?.structuredProblem || 'Not specified')
        .replace('{solution}', project.ideaAnalysis?.proposedSolution || 'Not specified')
        .replace('{targetCustomer}', project.ideaAnalysis?.targetUser || 'Not specified')
        .replace('{competitors}', project.competitors.map((c: any) => c.name).join(', ') || 'None identified')
        .replace('{revenueModel}', project.financials ? `Price: $${project.financials.monthlyPrice}` : 'Not yet defined');

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<{
        headline: string;
        problem: string;
        solution: string;
        market: string;
        traction: string;
        team: string;
        ask: string;
    }>(response);
}
