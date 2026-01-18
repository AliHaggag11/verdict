import puppeteer from 'puppeteer';
import { prisma } from '@verdict/database';

interface ProjectData {
    name: string;
    rawIdea: string;
    targetCustomer: string | null;
    industry: string | null;
    status: string;
    recommendation: string | null;
    verdictScore: number | null;
    createdAt: Date;
    ideaAnalysis: any;
    differentiation: any;
    prd: any;
    costEstimate: any;
    competitors: any[];
}

export async function generateProjectPDF(projectId: string): Promise<Buffer> {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
            ideaAnalysis: true,
            differentiation: true,
            prd: true,
            costEstimate: true,
            competitors: true,
        },
    }) as any;

    if (!project) {
        throw new Error('Project not found');
    }

    const html = generateProjectHTML(project);

    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
            top: '20mm',
            bottom: '20mm',
            left: '15mm',
            right: '15mm',
        },
    });

    await browser.close();

    return Buffer.from(pdf);
}

function generateProjectHTML(project: ProjectData): string {
    const getScoreColor = (score: number) => {
        if (score >= 80) return '#22c55e';
        if (score >= 70) return '#3b82f6';
        if (score >= 60) return '#eab308';
        if (score >= 50) return '#f97316';
        return '#ef4444';
    };

    const getGrade = (score: number): string => {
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
    };

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${project.name} - Verdict Analysis Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1f2937;
            line-height: 1.6;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            margin-bottom: 30px;
        }
        
        .header h1 {
            font-size: 32px;
            margin-bottom: 10px;
        }
        
        .header .subtitle {
            font-size: 14px;
            opacity: 0.9;
        }
        
        .verdict-score {
            background: #f9fafb;
            border-radius: 8px;
            padding: 30px;
            text-align: center;
            margin-bottom: 30px;
        }
        
        .verdict-score .score {
            font-size: 64px;
            font-weight: 700;
            color: ${project.verdictScore ? getScoreColor(project.verdictScore) : '#6b7280'};
            margin-bottom: 10px;
        }
        
        .verdict-score .grade {
            font-size: 24px;
            color: #6b7280;
        }
        
        .recommendation {
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 30px;
            border-left: 4px solid;
            background: ${project.recommendation === 'PROCEED' ? '#dcfce7' : project.recommendation === 'VALIDATE' ? '#fef3c7' : '#fee2e2'};
            border-color: ${project.recommendation === 'PROCEED' ? '#22c55e' : project.recommendation === 'VALIDATE' ? '#eab308' : '#ef4444'};
        }
        
        .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
        }
        
        .section h2 {
            font-size: 20px;
            margin-bottom: 15px;
            color: #111827;
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 8px;
        }
        
        .section h3 {
            font-size: 16px;
            margin-bottom: 10px;
            margin-top: 15px;
            color: #374151;
        }
        
        .section p {
            margin-bottom: 10px;
            color: #4b5563;
        }
        
        .metric {
            display: inline-block;
            padding: 8px 16px;
            background: #f3f4f6;
            border-radius: 6px;
            margin-right: 10px;
            margin-bottom: 10px;
        }
        
        .metric-label {
            font-size: 12px;
            color: #6b7280;
            display: block;
        }
        
        .metric-value {
            font-size: 18px;
            font-weight: 600;
            color: #111827;
        }
        
        ul {
            margin-left: 20px;
            margin-bottom: 15px;
        }
        
        li {
            margin-bottom: 8px;
            color: #4b5563;
        }
        
        .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }
        
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e5e7eb;
        }
        
        th {
            background: #f9fafb;
            font-weight: 600;
            color: #374151;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>${project.name}</h1>
        <div class="subtitle">Verdict Analysis Report • Generated ${new Date().toLocaleDateString()}</div>
    </div>
    
    ${project.verdictScore ? `
    <div class="verdict-score">
        <div class="score">${project.verdictScore}</div>
        <div class="grade">Grade: ${getGrade(project.verdictScore)}</div>
    </div>
    ` : ''}
    
    ${project.recommendation ? `
    <div class="recommendation">
        <strong>Recommendation: ${project.recommendation}</strong>
    </div>
    ` : ''}
    
    <div class="section">
        <h2>Project Overview</h2>
        <p><strong>Industry:</strong> ${project.industry || 'Not specified'}</p>
        <p><strong>Status:</strong> ${project.status}</p>
        <p><strong>Created:</strong> ${new Date(project.createdAt).toLocaleDateString()}</p>
        
        <h3>The Idea</h3>
        <p>${project.rawIdea}</p>
        
        ${project.targetCustomer ? `
        <h3>Target Customer</h3>
        <p>${project.targetCustomer}</p>
        ` : ''}
    </div>
    
    ${project.ideaAnalysis ? `
    <div class="section">
        <h2>AI Analysis</h2>
        
        <div class="metric">
            <span class="metric-label">Confidence Score</span>
            <span class="metric-value">${project.ideaAnalysis.confidenceScore}%</span>
        </div>
        
        <h3>Problem Statement</h3>
        <p>${project.ideaAnalysis.structuredProblem}</p>
        
        <h3>Target User</h3>
        <p>${project.ideaAnalysis.targetUser}</p>
        
        <h3>Proposed Solution</h3>
        <p>${project.ideaAnalysis.proposedSolution}</p>
        
        ${project.ideaAnalysis.risks && Array.isArray(project.ideaAnalysis.risks) ? `
        <h3>Key Risks</h3>
        <ul>
            ${project.ideaAnalysis.risks.map((risk: any) => `<li><strong>${risk.risk}</strong> (${risk.severity}): ${risk.mitigation}</li>`).join('')}
        </ul>
        ` : ''}
    </div>
    ` : ''}
    
    ${project.differentiation ? `
    <div class="section">
        <h2>Competitive Differentiation</h2>
        <p><strong>Type:</strong> ${project.differentiation.differentiationType}</p>
        <p><strong>Sustainability Score:</strong> ${project.differentiation.sustainabilityScore}/100</p>
        <p>${project.differentiation.explanation}</p>
        ${project.differentiation.isWeak ? `<p><strong>⚠️ Warning:</strong> ${project.differentiation.warningMessage}</p>` : ''}
    </div>
    ` : ''}
    
    ${project.competitors && project.competitors.length > 0 ? `
    <div class="section">
        <h2>Competitor Analysis</h2>
        <table>
            <thead>
                <tr>
                    <th>Competitor</th>
                    <th>Threat Level</th>
                    <th>Market Position</th>
                </tr>
            </thead>
            <tbody>
                ${project.competitors.map((comp: any) => `
                <tr>
                    <td><strong>${comp.name}</strong></td>
                    <td>${comp.threatLevel || 'N/A'}</td>
                    <td>${comp.marketPosition || 'N/A'}</td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    ` : ''}
    
    ${project.costEstimate ? `
    <div class="section">
        <h2>Cost & Complexity Estimate</h2>
        
        <div class="metric">
            <span class="metric-label">Engineering Time</span>
            <span class="metric-value">${project.costEstimate.engineeringTimeMin}-${project.costEstimate.engineeringTimeMax} weeks</span>
        </div>
        
        <div class="metric">
            <span class="metric-label">Cost Range</span>
            <span class="metric-value">$${project.costEstimate.costRangeMin.toLocaleString()}-$${project.costEstimate.costRangeMax.toLocaleString()}</span>
        </div>
        
        <div class="metric">
            <span class="metric-label">Team Size</span>
            <span class="metric-value">${project.costEstimate.teamSize} people</span>
        </div>
        
        <p><strong>Required Seniority:</strong> ${project.costEstimate.requiredSeniority}</p>
    </div>
    ` : ''}
    
    <div class="footer">
        <p>Generated by Verdict - AI Product Manager</p>
        <p>Brutally honest feedback for your product ideas</p>
    </div>
</body>
</html>
    `;
}
