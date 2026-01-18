import { prisma } from '@verdict/database';
import { generateAIResponse, parseJsonResponse } from './client.js';

interface FinancialAssumptions {
    monthlyPrice: number;
    conversionRate: number;
    churnRate: number;
    cac: number;
    monthlyBurn: number;
    initialInvestment: number;
}

interface ProjectionPoint {
    month: number;
    revenue: number;
    users: number;
    cumulativeCash: number;
    monthlyProfit: number;
}

/**
 * Uses AI to estimate realistic financial benchmarks for a project
 */
export async function generateFinancialAssumptions(projectId: string) {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
            ideaAnalysis: true,
            competitors: true,
            costEstimate: true
        }
    });

    if (!project) throw new Error('Project not found');

    const prompt = `
        You are a venture capital financial analyst. Based on this startup project, estimate realistic conservative financial benchmarks for a SaaS/product model.
        
        Project: ${project.name}
        Goal: ${project.rawIdea}
        Industry: ${project.industry || 'General Tech'}
        Competitor Pricing: ${project.competitors.map(c => `${c.name}: ${c.pricing}`).join(', ') || 'Unknown'}
        Estimated Build Cost: ${project.costEstimate?.costRangeMin ? `$${project.costEstimate.costRangeMin}` : 'Unknown'}
        
        Provide realistic estimates for:
        1. monthlyPrice (Average USD per user/month)
        2. conversionRate (0-100, percentage of organic visitors to paid)
        3. churnRate (0-100, monthly revenue churn)
        4. cac (Customer Acquisition Cost in USD per paid user)
        5. monthlyBurn (Fixed monthly operating expenses in USD, excluding CAC)
        
        Format your response as a valid JSON object only.
        
        Required JSON Structure:
        {
            "monthlyPrice": number,
            "conversionRate": number,
            "churnRate": number,
            "cac": number,
            "monthlyBurn": number
        }
    `;

    const response = await generateAIResponse(prompt);
    const assumptions = parseJsonResponse<Omit<FinancialAssumptions, 'initialInvestment'>>(response);

    return assumptions;
}

/**
 * Calculates month-over-month financial projections
 */
export function calculateProjections(assumptions: FinancialAssumptions, months: number = 24): ProjectionPoint[] {
    const projections: ProjectionPoint[] = [];
    let currentUsers = 0;
    let currentCash = assumptions.initialInvestment;

    // Baseline growth assumptions
    const initialVisitors = 1000;
    const monthlyVisitorGrowth = 0.20; // 20% MoM traffic growth (ambitious startup)

    for (let m = 1; m <= months; m++) {
        // Growth logic
        const monthlyVisitors = initialVisitors * Math.pow(1 + monthlyVisitorGrowth, m - 1);
        const newUsers = monthlyVisitors * (assumptions.conversionRate / 100);

        // Retain existing users minus churn
        currentUsers = (currentUsers * (1 - assumptions.churnRate / 100)) + newUsers;

        // Financials
        const monthlyRevenue = currentUsers * assumptions.monthlyPrice;
        const marketingCost = newUsers * assumptions.cac;
        const monthlyProfit = monthlyRevenue - assumptions.monthlyBurn - marketingCost;

        currentCash += monthlyProfit;

        projections.push({
            month: m,
            revenue: Math.round(monthlyRevenue),
            users: Math.round(currentUsers),
            cumulativeCash: Math.round(currentCash),
            monthlyProfit: Math.round(monthlyProfit)
        });
    }

    return projections;
}

/**
 * Syncs the financial model for a project (calculates or updates)
 */
export async function syncFinancialModel(projectId: string, manualAssumptions?: Partial<FinancialAssumptions>) {
    const existing = await prisma.financialModel.findUnique({
        where: { projectId }
    });

    let assumptions: FinancialAssumptions;

    if (manualAssumptions) {
        // Use existing defaults and apply updates
        assumptions = {
            monthlyPrice: manualAssumptions.monthlyPrice ?? existing?.monthlyPrice ?? 0,
            conversionRate: manualAssumptions.conversionRate ?? existing?.conversionRate ?? 1,
            churnRate: manualAssumptions.churnRate ?? existing?.churnRate ?? 5,
            cac: manualAssumptions.cac ?? existing?.cac ?? 50,
            monthlyBurn: manualAssumptions.monthlyBurn ?? existing?.monthlyBurn ?? 2000,
            initialInvestment: manualAssumptions.initialInvestment ?? existing?.initialInvestment ?? 0,
        };
    } else if (!existing) {
        // Generate fresh ones
        const aiData = await generateFinancialAssumptions(projectId);
        assumptions = {
            ...aiData,
            initialInvestment: 0,
        };
    } else {
        // Just recalculate projections for existing
        assumptions = {
            monthlyPrice: existing.monthlyPrice || 0,
            conversionRate: existing.conversionRate || 1,
            churnRate: existing.churnRate || 5,
            cac: existing.cac || 50,
            monthlyBurn: existing.monthlyBurn || 2000,
            initialInvestment: existing.initialInvestment || 0,
        };
    }

    const projections = calculateProjections(assumptions);

    return await prisma.financialModel.upsert({
        where: { projectId },
        create: {
            projectId,
            ...assumptions,
            projections: projections as any,
        },
        update: {
            ...assumptions,
            projections: projections as any,
        }
    });
}
