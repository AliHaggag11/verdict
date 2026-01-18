import { generateAIResponse, parseJsonResponse } from './client.js';
import type { CostEstimateResult } from '@verdict/shared';

const COST_ESTIMATION_PROMPT = `You are a senior Engineering Manager estimating project costs.

Your job is to give REALISTIC estimates that prevent founders from underestimating complexity.

CRITICAL RULES:
1. Software ALWAYS takes longer than expected. Add buffer.
2. First-time founders underestimate by 3-5x. Compensate for this.
3. Hidden complexity is everywhere. Call it out explicitly.
4. Maintenance burden is often ignored. Highlight it.
5. If senior engineers are required, say so. Junior devs can't build everything.
6. Scope creep is inevitable. Warn about it.
7. NEVER give optimistic estimates. It's kinder to be realistic.

PROJECT INFORMATION:
Project Name: {projectName}
Problem: {structuredProblem}
Solution: {proposedSolution}
MVP Scope: {mvpScope}
Constraints: {constraints}

Respond ONLY with valid JSON:
{
  "engineeringTimeMin": 12,
  "engineeringTimeMax": 24,
  "requiredSeniority": "junior|mid|senior|principal|mixed",
  "teamSize": 2,
  "hiddenComplexity": [
    {"item": "Hidden complexity 1", "impact": "high|medium|low", "explanation": "Why this adds time"},
    {"item": "Hidden complexity 2", "impact": "high|medium|low", "explanation": "What founders miss"}
  ],
  "maintenanceBurden": "Detailed explanation of ongoing maintenance requirements",
  "scopeWarnings": [
    {"warning": "Scope warning 1", "recommendation": "How to address"},
    {"warning": "Common trap", "recommendation": "What to do instead"}
  ],
  "costRangeMin": 50000,
  "costRangeMax": 120000,
  "techStack": ["Recommended technology 1", "Recommended technology 2"],
  "aiReasoning": "Honest assessment. What's the biggest risk? What should they build first? What should they skip?"
}

Time is in WEEKS. Cost is in USD assuming US-rate contractors ($100-150/hr blended).`;

export async function estimateCost(
    projectName: string,
    structuredProblem: string,
    proposedSolution: string,
    mvpScope: unknown[],
    constraints: string | null
): Promise<CostEstimateResult> {
    const prompt = COST_ESTIMATION_PROMPT
        .replace('{projectName}', projectName)
        .replace('{structuredProblem}', structuredProblem)
        .replace('{proposedSolution}', proposedSolution)
        .replace('{mvpScope}', JSON.stringify(mvpScope, null, 2))
        .replace('{constraints}', constraints || 'Not specified');

    const response = await generateAIResponse(prompt);
    return parseJsonResponse<CostEstimateResult>(response);
}
