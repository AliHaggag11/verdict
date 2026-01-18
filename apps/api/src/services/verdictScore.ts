import { prisma } from '@verdict/database';

interface VerdictScoreComponents {
    confidence: number;          // 0-100 from AI analysis
    differentiation: number;     // 0-100 based on competitive moat
    market: number;             // 0-100 market opportunity
    execution: number;          // 0-100 feasibility
    timing: number;             // 0-100 market readiness
}

interface VerdictScoreResult {
    score: number;
    components: VerdictScoreComponents;
    grade: string;
    message: string;
}

const WEIGHTS = {
    confidence: 0.30,
    differentiation: 0.25,
    market: 0.20,
    execution: 0.15,
    timing: 0.10,
};

export async function calculateVerdictScore(projectId: string): Promise<VerdictScoreResult> {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
            ideaAnalysis: true,
            differentiation: true,
            costEstimate: true,
            competitors: true,
        },
    });

    if (!project) {
        throw new Error('Project not found');
    }

    const components: VerdictScoreComponents = {
        confidence: calculateConfidenceScore(project),
        differentiation: calculateDifferentiationScore(project),
        market: calculateMarketScore(project),
        execution: calculateExecutionScore(project),
        timing: calculateTimingScore(project),
    };

    const score = Math.round(
        components.confidence * WEIGHTS.confidence +
        components.differentiation * WEIGHTS.differentiation +
        components.market * WEIGHTS.market +
        components.execution * WEIGHTS.execution +
        components.timing * WEIGHTS.timing
    );

    // Update project with verdict score
    await prisma.project.update({
        where: { id: projectId },
        data: { verdictScore: score },
    });

    return {
        score,
        components,
        grade: getGrade(score),
        message: getMessage(score),
    };
}

function calculateConfidenceScore(project: any): number {
    return project.ideaAnalysis?.confidenceScore || 0;
}

function calculateDifferentiationScore(project: any): number {
    if (!project.differentiation) return 30; // Default if not analyzed

    const { differentiationType, isWeak, sustainabilityScore } = project.differentiation;

    let baseScore = 0;

    // Type-based scoring
    switch (differentiationType) {
        case 'TECHNICAL':
            baseScore = 85;
            break;
        case 'NETWORK':
            baseScore = 90;
            break;
        case 'OPERATIONAL':
            baseScore = 70;
            break;
        case 'EMOTIONAL':
            baseScore = 60;
            break;
        case 'NONE':
            baseScore = 20;
            break;
        default:
            baseScore = 50;
    }

    // Penalize weak differentiation
    if (isWeak) {
        baseScore *= 0.6;
    }

    // Factor in sustainability
    const sustainabilityFactor = sustainabilityScore / 100;
    const finalScore = baseScore * 0.7 + (baseScore * sustainabilityFactor * 0.3);

    return Math.round(Math.min(100, Math.max(0, finalScore)));
}

function calculateMarketScore(project: any): number {
    // Based on industry, competitor count, and target customer clarity
    let score = 50; // Base score

    // Industry bonus (some industries are hotter than others)
    const hotIndustries = ['ai', 'saas', 'fintech', 'health', 'climate'];
    if (project.industry && hotIndustries.some(ind =>
        project.industry.toLowerCase().includes(ind)
    )) {
        score += 15;
    }

    // Competitor analysis
    const competitorCount = project.competitors?.length || 0;
    if (competitorCount === 0) {
        score -= 20; // No validation - risky
    } else if (competitorCount >= 1 && competitorCount <= 3) {
        score += 20; // Validated market, not too crowded
    } else if (competitorCount > 5) {
        score -= 10; // Very crowded
    }

    // Target customer clarity
    if (project.targetCustomer && project.targetCustomer.length > 50) {
        score += 15; // Well-defined target
    }

    return Math.round(Math.min(100, Math.max(0, score)));
}

function calculateExecutionScore(project: any): number {
    if (!project.costEstimate) return 50; // Default if not analyzed

    const { engineeringTimeMin, requiredSeniority, costRangeMin } = project.costEstimate;

    let score = 70; // Base score

    // Time penalty (longer = harder)
    if (engineeringTimeMin <= 8) {
        score += 20; // Quick to build
    } else if (engineeringTimeMin <= 16) {
        score += 10;
    } else if (engineeringTimeMin > 24) {
        score -= 20; // Very long timeline
    }

    // Seniority penalty
    if (requiredSeniority === 'principal' || requiredSeniority === 'senior') {
        score -= 15; // Needs expensive talent
    } else if (requiredSeniority === 'junior' || requiredSeniority === 'mid') {
        score += 10; // More accessible
    }

    // Cost penalty
    if (costRangeMin < 50000) {
        score += 15; // Affordable
    } else if (costRangeMin > 200000) {
        score -= 20; // Very expensive
    }

    return Math.round(Math.min(100, Math.max(0, score)));
}

function calculateTimingScore(project: any): number {
    // This is harder to calculate automatically, so we use heuristics
    let score = 60; // Base score

    // Recent creation = better timing (founder is moving fast)
    const daysSinceCreation = Math.floor(
        (Date.now() - new Date(project.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceCreation <= 7) {
        score += 20; // Fresh idea, moving fast
    } else if (daysSinceCreation > 90) {
        score -= 15; // Sitting on it too long
    }

    // Has analysis = taking it seriously
    if (project.ideaAnalysis) {
        score += 10;
    }

    // Has PRD = ready to execute
    if (project.prd) {
        score += 10;
    }

    return Math.round(Math.min(100, Math.max(0, score)));
}

function getGrade(score: number): string {
    if (score >= 85) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 75) return 'A-';
    if (score >= 70) return 'B+';
    if (score >= 65) return 'B';
    if (score >= 60) return 'B-';
    if (score >= 55) return 'C+';
    if (score >= 50) return 'C';
    if (score >= 45) return 'C-';
    if (score >= 40) return 'D';
    return 'F';
}

function getMessage(score: number): string {
    if (score >= 80) {
        return 'Exceptional idea with strong fundamentals. Proceed with confidence.';
    } else if (score >= 70) {
        return 'Solid idea with good potential. Address any weak areas before building.';
    } else if (score >= 60) {
        return 'Promising idea but needs validation. Run experiments before committing.';
    } else if (score >= 50) {
        return 'Risky idea with significant challenges. Pivot or validate heavily.';
    } else if (score >= 40) {
        return 'Weak fundamentals. Consider a different approach or idea.';
    } else {
        return 'High risk of failure. Strongly recommend stopping or pivoting.';
    }
}
