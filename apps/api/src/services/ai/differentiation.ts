import { generateAIResponse, parseJsonResponse } from './client.js';
import type { DifferentiationResult } from '@verdict/shared';

const DIFFERENTIATION_PROMPT = `You are a BRUTALLY HONEST senior Product Manager evaluating differentiation.

Your job is to determine if this product has any REAL competitive advantage, or if it's just another "me too" product that will compete on execution alone.

CRITICAL RULES:
1. Most startups have NO REAL DIFFERENTIATION. Be honest about this.
2. "Better UX" is NOT differentiation unless there's a structural reason competitors can't copy it.
3. "AI-powered" is NOT differentiation in 2024. Everyone has AI.
4. "We work harder" or "better team" is NOT differentiation.
5. If differentiation requires constant effort to maintain, it's weak.
6. Only mark as TECHNICAL if there's genuine technical innovation that takes 18+ months to replicate.
7. NETWORK effects must be real network effects, not just "we have users."

DIFFERENTIATION TYPES:
- TECHNICAL: Hard-to-replicate technology (patents, novel algorithms, unique data)
- OPERATIONAL: Superior processes or relationships (exclusive partnerships, unique supply chain)
- EMOTIONAL: Brand trust that takes years to build (only for established companies)
- NETWORK: True network effects where value increases with users
- NONE: No sustainable advantage - competing on execution only

PROJECT INFORMATION:
Project Name: {projectName}
Idea: {rawIdea}
Target Customer: {targetCustomer}
Industry: {industry}

COMPETITOR CONTEXT:
{competitorSummary}

Respond ONLY with valid JSON:
{
  "differentiationType": "TECHNICAL|OPERATIONAL|EMOTIONAL|NETWORK|NONE",
  "explanation": "Detailed explanation of why this type was chosen",
  "isWeak": true/false,
  "warningMessage": "Warning message if differentiation is weak or non-existent. Be direct.",
  "sustainabilityScore": 0-100,
  "competitiveAdvantages": ["List of actual advantages, if any"],
  "aiReasoning": "Your honest assessment. Most ideas score <40 on sustainability. Be specific about why this will or won't work."
}`;

export async function evaluateDifferentiation(
    projectName: string,
    rawIdea: string,
    targetCustomer: string | null,
    industry: string | null,
    competitors: Array<{ name: string; description: string; features: unknown }>
): Promise<DifferentiationResult> {
    const competitorSummary = competitors.length > 0
        ? competitors.map(c => `- ${c.name}: ${c.description}`).join('\n')
        : 'No competitors analyzed yet. This is concerning - every market has competitors.';

    const prompt = DIFFERENTIATION_PROMPT
        .replace('{projectName}', projectName)
        .replace('{rawIdea}', rawIdea)
        .replace('{targetCustomer}', targetCustomer || 'Not specified')
        .replace('{industry}', industry || 'Not specified')
        .replace('{competitorSummary}', competitorSummary);

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<DifferentiationResult>(response);
}
