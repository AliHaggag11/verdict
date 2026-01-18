import { generateAIResponse, parseJsonResponse } from './client.js';
import type { PRDResult } from '@verdict/shared';

const PRD_GENERATION_PROMPT = `You are a senior Product Manager creating a PRD (Product Requirements Document).

Your job is to create a REALISTIC, HONEST PRD that helps founders avoid scope creep and over-building.

CRITICAL RULES:
1. MVP scope should be MINIMAL. If it takes more than 6 weeks to build, it's not an MVP.
2. Call out features that should NOT be built in v1.
3. Every goal needs a confidence score. Unvalidated goals get low scores.
4. Non-goals are as important as goals. Be explicit about what NOT to do.
5. Validation steps must be specific and achievable.
6. If the idea has fundamental issues, note them in the reasoning.

PROJECT INFORMATION:
Project Name: {projectName}
Structured Problem: {structuredProblem}
Target User: {targetUser}
Proposed Solution: {proposedSolution}
Constraints: {constraints}
Revenue Intent: {revenueIntent}

ANALYSIS CONTEXT:
Confidence Score: {confidenceScore}
Key Risks: {risks}
Key Weaknesses: {weaknesses}

Respond ONLY with valid JSON:
{
  "goals": [
    {"goal": "Primary goal", "confidence": 60, "riskNotes": "What could go wrong"},
    {"goal": "Secondary goal", "confidence": 40, "riskNotes": "Assumptions here"}
  ],
  "nonGoals": [
    {"item": "What NOT to build", "reason": "Why it's out of scope"},
    {"item": "Feature to avoid", "reason": "Why it would be a mistake now"}
  ],
  "mvpScope": [
    {"feature": "Core feature 1", "priority": "must-have", "effort": "medium", "confidence": 70},
    {"feature": "Core feature 2", "priority": "must-have", "effort": "low", "confidence": 80},
    {"feature": "Nice to have", "priority": "nice-to-have", "effort": "high", "confidence": 30}
  ],
  "assumptions": [
    {"assumption": "Key assumption", "validated": false, "validationMethod": "How to test"},
    {"assumption": "Another assumption", "validated": false, "validationMethod": "How to test"}
  ],
  "validationSteps": [
    {"step": "Validation step 1", "method": "How to do it", "successCriteria": "What success looks like"},
    {"step": "Validation step 2", "method": "How to do it", "successCriteria": "What success looks like"}
  ],
  "whatNotToBuild": [
    {"feature": "Feature to skip", "reason": "Specific reason why"},
    {"feature": "Common trap feature", "reason": "Why founders waste time on this"}
  ],
  "overallConfidence": 45,
  "aiReasoning": "Honest assessment of this PRD. What's most likely to go wrong? What should the founder focus on first?"
}`;

export async function generatePRD(
    projectName: string,
    structuredProblem: string,
    targetUser: string,
    proposedSolution: string,
    constraints: string | null,
    revenueIntent: string | null,
    confidenceScore: number,
    risks: unknown[],
    weaknesses: unknown[]
): Promise<PRDResult> {
    const prompt = PRD_GENERATION_PROMPT
        .replace('{projectName}', projectName)
        .replace('{structuredProblem}', structuredProblem)
        .replace('{targetUser}', targetUser)
        .replace('{proposedSolution}', proposedSolution)
        .replace('{constraints}', constraints || 'Not specified')
        .replace('{revenueIntent}', revenueIntent || 'Not specified')
        .replace('{confidenceScore}', String(confidenceScore))
        .replace('{risks}', JSON.stringify(risks, null, 2))
        .replace('{weaknesses}', JSON.stringify(weaknesses, null, 2));

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<PRDResult>(response);
}
