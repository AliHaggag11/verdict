import { generateAIResponse, parseJsonResponse } from './client.js';
import type { CompetitorData } from '@verdict/shared';

const COMPETITOR_ANALYSIS_PROMPT = `You are a senior Product Manager analyzing a competitor.

Your job is to provide BRUTALLY HONEST assessment of the competitive landscape.

CRITICAL RULES:
1. Categorize features into: table-stakes, differentiator, marketing-only
2. "Marketing-only" means they claim it but it doesn't really work or matter
3. Be honest about threat level - most startups face HIGH threat from established players
4. Free competitors are especially dangerous - note them
5. If the competitor is well-funded or has a large user base, that's a major threat

COMPETITOR TO ANALYZE:
Name: {name}
Website: {website}
Description: {description}
Pricing: {pricing}

PROJECT CONTEXT:
Our Project: {projectName}
Our Idea: {rawIdea}
Our Target Customer: {targetCustomer}

Respond ONLY with valid JSON:
{
  "name": "{name}",
  "website": "{website}",
  "description": "Clear description of what they do",
  "pricing": "Their pricing model",
  "features": [
    {"feature": "Feature 1", "category": "table-stakes"},
    {"feature": "Feature 2", "category": "differentiator"},
    {"feature": "Marketing claim", "category": "marketing-only"}
  ],
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "marketPosition": "Their position in the market",
  "threatLevel": "low|medium|high"
}`;

export async function analyzeCompetitor(
  competitorInfo: { name: string; website?: string; description: string; pricing?: string },
  projectContext: { projectName: string; rawIdea: string; targetCustomer: string | null }
): Promise<Partial<CompetitorData>> {
  const prompt = COMPETITOR_ANALYSIS_PROMPT
    .replace(/{name}/g, competitorInfo.name)
    .replace('{website}', competitorInfo.website || 'Not provided')
    .replace('{description}', competitorInfo.description)
    .replace('{pricing}', competitorInfo.pricing || 'Unknown')
    .replace('{projectName}', projectContext.projectName)
    .replace('{rawIdea}', projectContext.rawIdea)
    .replace('{targetCustomer}', projectContext.targetCustomer || 'Not specified');

  const response = await generateAIResponse(prompt);
  return parseJsonResponse<Partial<CompetitorData>>(response);
}

const COMPETITOR_DISCOVERY_PROMPT = `You are a senior Product Manager.
Your job is to find REAL, EXISTING competitors for a startup idea.

PROJECT CONTEXT:
Our Project: {projectName}
Our Idea: {rawIdea}
Our Target Customer: {targetCustomer}
Our Industry: {industry}

TASK:
Identify 3-5 real competitors that solve a similar problem or target a similar audience.
Include both direct competitors and indirect alternatives.

Respond ONLY with a valid JSON array of objects:
[
  {
    "name": "Competitor Name",
    "website": "URL (if known)",
    "description": "Brief description of what they do",
    "pricing": "Pricing model (e.g. Freemium, Enterprise, $10/mo)",
    "features": [
      {"feature": "Key Feature 1", "category": "table-stakes"},
      {"feature": "Key Feature 2", "category": "differentiator"}
    ],
    "strengths": ["Strength 1", "Strength 2"],
    "weaknesses": ["Weakness 1", "Weakness 2"],
    "marketPosition": "Market Leader / Niche Player / etc",
    "threatLevel": "high|medium|low"
  }
]`;

export async function findAndAnalyzeCompetitors(
  projectContext: { projectName: string; rawIdea: string; targetCustomer: string | null; industry: string | null }
): Promise<Partial<CompetitorData>[]> {
  const prompt = COMPETITOR_DISCOVERY_PROMPT
    .replace('{projectName}', projectContext.projectName)
    .replace('{rawIdea}', projectContext.rawIdea)
    .replace('{targetCustomer}', projectContext.targetCustomer || 'Not specified')
    .replace('{industry}', projectContext.industry || 'Not specified');

  const response = await generateAIResponse(prompt);
  return parseJsonResponse<Partial<CompetitorData>[]>(response);
}
