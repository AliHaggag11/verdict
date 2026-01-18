import { generateAIResponse, parseJsonResponse } from './client.js';

const STRUCTURE_PROMPTS = {
  VC: `
GOAL: Create a Series A ready pitch deck. Focus on metrics, unit economics, market size, and the "moat".
SLIDE OUTLINE (10-12 slides):
1. Title Slide (Company Name & One-liner)
2. The Problem (Pain points, current solutions suck)
3. The Solution (Value prop, magic)
4. Why Now? (Market timing, trends)
5. Market Size (TAM/SAM/SOM bottom-up analysis)
6. The Product (Key features, MVP scope)
7. Business Model (Unit economics, pricing, CAC/LTV)
8. Go-To-Market (Acquisition channels)
9. Competition (Differentiation, defensive moat)
10. Traction (Metrics, milestones achieved)
11. The Team (Why this team wins)
12. The Ask (Funding amount, use of funds, milestones to hit)
`,
  ANGEL: `
GOAL: Create a pre-seed/angel pitch deck. Focus on the Vision, the Story, and the Team. "Why does this need to exist?"
SLIDE OUTLINE (8-10 slides):
1. Vision / Title (The Big & Bold future)
2. The Problem (Personal story or deep insight)
3. The Solution (How we solve it eleganty)
4. The Market (Who needs this desperately?)
5. The Product (What we are building)
6. Traction / Validation (Early signs of love)
7. The Team (Why us? Founder-market fit)
8. The Dream (Where this goes in 5 years)
9. The Ask (Join our journey)
`,
  ACCELERATOR: `
GOAL: Create a "Demo Day" style pitch (3 minutes). Short, punchy, narrative-driven. High energy.
SLIDE OUTLINE (6-8 slides):
1. The Hook (Grab attention immediately)
2. The Problem (Visceral pain)
3. The Solution (The "Aha" moment)
4. The Traction (Up and to the right!)
5. The Market (It's huge)
6. Business Model (How we make money)
7. The Team (Rockstars)
8. The Ask (Come talk to us)
`
};

const BASE_PROMPT = `You are a world-class Venture Capitalist and Startup Advisor.
Your goal is to create a compelling, investor-ready pitch deck for a startup based on the provided project data and the specific target audience structure.

PROJECT CONTEXT:
Name: {name}
Description: {description}

PROBLEM:
{problem}

SOLUTION:
{solution}

TARGET CUSTOMER:
{targetCustomer}

COMPETITIVE LANDSCAPE:
{competitors}

BUSINESS MODEL / REVENUE:
{revenueModel}

THEMES:
1. MODERN_DARK: For SaaS, AI, and futuristic tech.
2. MINIMAL_LIGHT: For consumer apps, health, and clean brands.
3. BOLD_VIBRANT: For social, creative, and Gen-Z focused startups.
4. CORPORATE_BLUE: For fintech, enterprise, and trust-based businesses.

TASK:
1. Analyze the project description and select the most appropriate THEME from the list above.
2. Generate a pitch deck following the STRICT STRUCTURE below.

{structurePrompt}

FOR EACH SLIDE:
- "title": A catchy, professional title.
- "type": Classify as closest to [TITLE, PROBLEM, SOLUTION, MARKET, WHY_NOW, PRODUCT, BUSINESS_MODEL, COMPETITION, TEAM, ASK, TRACTION, VISION].
- "content": An object containing:
   - "bulletPoints": A list of 3-5 punchy, high-impact bullet points.
   - "text": A short paragraph summarizing the key message (max 2 sentences).
- "notes": Speaker notes for the founder.

Respond ONLY with valid JSON:
{
  "theme": "THEME_NAME",
  "slides": [
    {
      "title": "Slide Title",
      "type": "SLIDE_TYPE",
      "content": {
        "bulletPoints": ["Point 1", "Point 2"],
        "text": "Summary text"
      },
      "notes": "Speaker notes"
    }
  ]
}
`;

export async function generatePitchDeckContent(project: {
  name: string;
  description: string;
  ideaAnalysis: any;
  competitors: any[];
  financials: any;
}, structure: 'VC' | 'ANGEL' | 'ACCELERATOR' = 'VC') {

  const structurePrompt = STRUCTURE_PROMPTS[structure] || STRUCTURE_PROMPTS.VC;

  const prompt = BASE_PROMPT
    .replace('{structurePrompt}', structurePrompt)
    .replace('{name}', project.name)
    .replace('{description}', project.description)
    .replace('{problem}', project.ideaAnalysis?.structuredProblem || 'Not specified')
    .replace('{solution}', project.ideaAnalysis?.proposedSolution || 'Not specified')
    .replace('{targetCustomer}', project.ideaAnalysis?.targetUser || 'Not specified')
    .replace('{competitors}', project.competitors.map((c: any) => c.name).join(', ') || 'None identified')
    .replace('{revenueModel}', project.financials ? `Price: $${project.financials.monthlyPrice}, Model: Subscription` : 'Not yet defined');

  const response = await generateAIResponse(prompt);
  return parseJsonResponse<{
    theme: string;
    slides: {
      title: string;
      type: string;
      content: {
        bulletPoints: string[];
        text: string;
      };
      notes: string;
    }[]
  }>(response);
}
