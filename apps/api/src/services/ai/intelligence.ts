import { prisma } from '@verdict/database';
import { generateAIResponse, parseJsonResponse } from './client.js';

/**
 * Fetches basic repository statistics from GitHub
 */
export async function fetchGitHubStats(competitorName: string, websiteUrl?: string) {
    let repoPath = '';

    // Attempt to extract owner/repo from URL
    if (websiteUrl?.includes('github.com')) {
        const match = websiteUrl.match(/github\.com\/([^/]+\/[^/]+)/);
        if (match) repoPath = match[1]?.split('#')[0]?.split('?')[0] || '';
    }

    // fallback mapping or simple search can be added here if needed
    if (!repoPath) return null;

    try {
        const response = await fetch(`https://api.github.com/repos/${repoPath}`, {
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                'User-Agent': 'Verdict-App (Intelligence-Service)'
            }
        });

        if (!response.ok) {
            console.warn(`GitHub API search for ${repoPath} returned ${response.status}`);
            return null;
        }

        const data = await response.json() as any;
        return {
            stars: data.stargazers_count,
            forks: data.forks_count,
            lastCommit: data.pushed_at,
        };
    } catch (error) {
        console.error('GitHub API error:', error);
        return null;
    }
}

/**
 * Fetches top mentions from Hacker News via Algolia API
 */
export async function fetchHNMentions(query: string) {
    try {
        const response = await fetch(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=5`);
        if (!response.ok) return null;

        const data = await response.json() as any;
        return data.hits.map((hit: any) => ({
            title: hit.title,
            url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
            points: hit.points,
            num_comments: hit.num_comments,
            created_at: hit.created_at,
        }));
    } catch (error) {
        console.error('HN API error:', error);
        return null;
    }
}

/**
 * Synchronizes external intelligence for a specific competitor
 */
export async function syncCompetitorIntelligence(competitorId: string) {
    const competitor = await prisma.competitor.findUnique({
        where: { id: competitorId },
    });

    if (!competitor) throw new Error('Competitor not found');

    const githubStats = await fetchGitHubStats(competitor.name, competitor.website || undefined);
    const hnMentions = await fetchHNMentions(competitor.name);

    return await prisma.competitorIntelligence.upsert({
        where: { competitorId },
        create: {
            competitorId,
            githubStats,
            hnMentions,
            lastUpdated: new Date(),
        },
        update: {
            githubStats,
            hnMentions,
            lastUpdated: new Date(),
        },
    });
}

/**
 * Generates/Updates the feature comparison matrix using AI
 */
export async function generateFeatureMatrix(projectId: string) {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
            competitors: true,
            ideaAnalysis: true,
            prd: true,
        },
    });

    if (!project) throw new Error('Project not found');

    const prompt = `
        You are an expert market analyst. Generate a competitive feature comparison matrix for a project and its competitors.
        
        Project: ${project.name}
        Description: ${project.rawIdea}
        
        Competitors:
        ${project.competitors.length > 0
            ? project.competitors.map(c => `- ${c.name}: ${c.description}`).join('\n')
            : "No direct competitors identified yet."}
        
        Based on the project description and competitors, identify the top 5-7 key features and indicate if each competitor and the project itself (MVP) likely has them. 
        Format the response as clear JSON only.
        
        Required JSON Structure:
        {
            "features": {
                "Feature Name": {
                    "${project.name}": true/false,
                    ${project.competitors.map(c => `"${c.name}": true/false`).join(',\n                    ')}
                }
            },
            "explanation": "Brief context on the feature selection"
        }
    `;

    const response = await generateAIResponse(prompt);
    const matrixData = parseJsonResponse<{ features: any, explanation: string }>(response);

    return await prisma.featureMatrix.upsert({
        where: { projectId },
        create: {
            projectId,
            features: matrixData.features,
            explanation: matrixData.explanation,
        },
        update: {
            features: matrixData.features,
            explanation: matrixData.explanation,
            generatedAt: new Date(),
        },
    });
}
