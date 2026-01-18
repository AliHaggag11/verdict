import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const founderPassword = await bcrypt.hash('founder123', 10);
    const expertPassword = await bcrypt.hash('expert123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@verdict.ai' },
        update: {},
        create: {
            email: 'admin@verdict.ai',
            name: 'Admin User',
            passwordHash: adminPassword,
            role: 'ADMIN',
        },
    });

    const founder = await prisma.user.upsert({
        where: { email: 'founder@example.com' },
        update: {},
        create: {
            email: 'founder@example.com',
            name: 'Sarah Chen',
            passwordHash: founderPassword,
            role: 'FOUNDER',
        },
    });

    const expert = await prisma.user.upsert({
        where: { email: 'expert@verdict.ai' },
        update: {},
        create: {
            email: 'expert@verdict.ai',
            name: 'Dr. Marcus Johnson',
            passwordHash: expertPassword,
            role: 'EXPERT',
        },
    });

    console.log('✅ Created users:', { admin: admin.email, founder: founder.email, expert: expert.email });

    // Create personal workspaces for users
    const founderWorkspace = await prisma.workspace.create({
        data: {
            name: "Sarah's Workspace",
            ownerId: founder.id,
            members: {
                create: {
                    userId: founder.id,
                    role: 'OWNER',
                },
            },
        },
    });

    const expertWorkspace = await prisma.workspace.create({
        data: {
            name: "Expert Network",
            ownerId: expert.id,
            members: {
                create: {
                    userId: expert.id,
                    role: 'OWNER',
                },
            },
        },
    });

    const adminWorkspace = await prisma.workspace.create({
        data: {
            name: "Admin HQ",
            ownerId: admin.id,
            members: {
                create: {
                    userId: admin.id,
                    role: 'OWNER',
                },
            },
        },
    });

    console.log('✅ Created workspaces');

    // Create a sample project with full analysis
    const project = await prisma.project.create({
        data: {
            userId: founder.id,
            workspaceId: founderWorkspace.id,
            name: 'AI-Powered Recipe Meal Planner',
            rawIdea: `I want to build an app that uses AI to suggest recipes based on what's in your fridge. 
      Users take a photo of their fridge and the AI tells them what to cook. 
      We'll be the Uber of meal planning. Revolutionary and game-changing.`,
            targetCustomer: 'Busy professionals who hate meal planning',
            industry: 'Food Tech / Consumer',
            constraints: 'Limited budget, solo founder, 3 months to MVP',
            revenueIntent: 'Freemium with premium subscription at $9.99/month',
            status: 'NEEDS_WORK',
            recommendation: 'VALIDATE',
            verdictScore: 35,
            tags: ['AI', 'FoodTech', 'Consumer'],
        },
    });

    // Create idea analysis - demonstrating honest, critical feedback
    await prisma.ideaAnalysis.create({
        data: {
            projectId: project.id,
            structuredProblem: 'Users struggle to decide what to cook with available ingredients, leading to food waste and decision fatigue.',
            targetUser: 'Urban professionals aged 25-40 who cook 3-5 times per week but find meal planning tedious.',
            proposedSolution: 'Mobile app with camera-based ingredient detection and AI recipe suggestions.',
            assumptions: [
                { assumption: 'Users will take photos of their fridge regularly', tested: false },
                { assumption: 'Image recognition is accurate enough for ingredient detection', tested: false },
                { assumption: 'Users prefer AI suggestions over browsing recipes themselves', tested: false },
                { assumption: '$9.99/month is the right price point', tested: false },
            ] as any,
            risks: [
                { risk: 'Computer vision accuracy may frustrate users', severity: 'high', mitigation: 'Start with manual ingredient input, add camera as enhancement' },
                { risk: 'Crowded market with established players', severity: 'high', mitigation: 'Identify specific niche or unique angle' },
                { risk: 'User retention may be poor after novelty wears off', severity: 'medium', mitigation: 'Build habit-forming features and meal planning integration' },
            ] as any,
            confidenceScore: 35,
            weaknesses: [
                { issue: 'Vague differentiation', explanation: '"Uber of meal planning" is meaningless. Uber disrupted taxis with network effects - this has none.', severity: 'high' },
                { issue: 'Unvalidated core assumption', explanation: 'No evidence users will photograph their fridge. This is the entire product.', severity: 'high' },
                { issue: 'Unrealistic timeline', explanation: '3 months for computer vision + AI + mobile app with solo founder is not achievable.', severity: 'medium' },
            ] as any,
            aiReasoning: `This idea has merit at its core - reducing food waste and decision fatigue is a real problem. However, the execution plan is concerning.

The "Uber of X" framing is a red flag. It suggests the founder hasn't deeply thought about what makes this defensible. Uber worked because of network effects between drivers and riders. A recipe app has no such dynamics.

The 3-month timeline with computer vision is unrealistic. Building accurate ingredient detection alone would take 6+ months for an experienced ML team. A solo founder with limited budget should NOT attempt this as v1.

My recommendation: Strip the computer vision. Build a simple app where users manually input ingredients. Validate that people actually want AI recipe suggestions BEFORE investing in the hard technical work. The camera feature is a nice-to-have, not the MVP.

Confidence is 35% because the core problem is real, but the solution approach is overcomplicated and the differentiation is nonexistent.`,
        },
    });

    // Create competitors
    const competitorsData = [
        {
            projectId: project.id,
            name: 'Supercook',
            website: 'https://supercook.com',
            description: 'Recipe search by ingredients you have. Free, web and mobile.',
            pricing: 'Free with ads',
            features: [
                { feature: 'Ingredient-based recipe search', category: 'table-stakes' },
                { feature: 'Save favorite recipes', category: 'table-stakes' },
                { feature: 'Large recipe database', category: 'differentiator' },
            ] as any,
            strengths: ['Free', 'Large database', 'Established user base'] as any,
            weaknesses: ['Ad-heavy', 'No meal planning', 'Basic UI'] as any,
            marketPosition: 'Market leader in ingredient-based search',
            threatLevel: 'high',
        },
        {
            projectId: project.id,
            name: 'Mealime',
            website: 'https://mealime.com',
            description: 'Meal planning app with grocery lists and healthy recipes.',
            pricing: 'Free tier, Pro at $5.99/month',
            features: [
                { feature: 'Meal planning', category: 'differentiator' },
                { feature: 'Grocery list generation', category: 'differentiator' },
                { feature: 'Healthy recipe focus', category: 'table-stakes' },
            ] as any,
            strengths: ['Strong meal planning', 'Clean UX', 'Healthy focus'] as any,
            weaknesses: ['No ingredient-based search', 'Limited recipe variety'] as any,
            marketPosition: 'Premium meal planning focused',
            threatLevel: 'medium',
        },
    ];

    for (const competitor of competitorsData) {
        await prisma.competitor.create({ data: competitor });
    }

    console.log('✅ Created competitors');

    // Create differentiation assessment
    await prisma.differentiationAssessment.create({
        data: {
            projectId: project.id,
            differentiationType: 'NONE',
            explanation: 'The proposed camera-based ingredient detection is a feature, not a differentiation. Multiple apps already do ingredient-based recipe search. The AI component is table-stakes in 2024.',
            isWeak: true,
            warningMessage: 'This idea is competing on execution only. Without a unique angle, you will need to out-execute well-funded competitors. Consider: What can you offer that Supercook (free, established) cannot?',
            sustainabilityScore: 20,
            competitiveAdvantages: [] as any,
            aiReasoning: `Let me be direct: I cannot identify a sustainable competitive advantage in this proposal.

"AI-powered" is not differentiation in 2024. Every app claims AI. Camera-based ingredient detection is impressive technically but:
1. Google Lens already does this
2. Users can type ingredients faster than photographing
3. The accuracy required is extremely high

The honest assessment: This competes on execution alone. That's possible but extremely hard. You'd need either:
- 10x better UX than competitors
- A unique distribution channel
- A specific niche (keto, allergies, cultural cuisines)

Without one of these, I cannot recommend proceeding.`,
        },
    });

    console.log('✅ Created differentiation assessment');

    // Create cost estimate
    await prisma.costEstimate.create({
        data: {
            projectId: project.id,
            engineeringTimeMin: 24,
            engineeringTimeMax: 40,
            requiredSeniority: 'senior',
            teamSize: 2,
            hiddenComplexity: [
                { item: 'Computer vision model training', impact: 'high', explanation: 'Requires ML expertise, training data, and iteration. Not a weekend project.' },
                { item: 'Recipe database licensing', impact: 'medium', explanation: 'Quality recipes are copyrighted. Building your own takes years.' },
                { item: 'Mobile cross-platform development', impact: 'medium', explanation: 'iOS + Android doubles effort if not using React Native/Flutter.' },
                { item: 'Nutritional data accuracy', impact: 'medium', explanation: 'Users expect accurate calories/macros. This requires validated databases.' },
            ] as any,
            maintenanceBurden: 'HIGH. Computer vision models need retraining. Recipe database needs curation. AI costs scale with users. Expect 20-30% of dev time on maintenance.',
            scopeWarnings: [
                { warning: 'Scope is unrealistic for solo founder', recommendation: 'Remove computer vision from MVP. Start with manual ingredient input.' },
                { warning: 'Senior ML engineer required', recommendation: 'Either hire ML expertise or use existing APIs (higher ongoing cost).' },
                { warning: '3-month timeline impossible', recommendation: 'Realistic MVP (without CV) is 4-6 months with focused scope.' },
            ] as any,
            costRangeMin: 80000,
            costRangeMax: 180000,
            techStack: ['React Native', 'Node.js', 'PostgreSQL', 'OpenAI API', 'Cloud Vision API'] as any,
            aiReasoning: `The cost estimate reflects the technical reality of what's proposed.

$80K-$180K assumes hiring or contracting senior engineers. A solo founder bootstrapping would need 12-18 months and significant technical skills.

The computer vision piece alone is a product. Companies have raised millions specifically for food recognition AI. Building this as a "feature" of a recipe app is scope creep.

My strong recommendation: Budget $15K-30K for a simpler MVP:
- React Native app
- Manual ingredient input (with autocomplete)
- OpenAI API for recipe generation
- Basic meal planning

This is achievable in 3-4 months and actually validates the core hypothesis: Do users want AI recipe suggestions?

Adding camera features later is trivial if the product works. Building everything at once is how startups die.`,
        },
    });

    console.log('✅ Created cost estimate');

    // Create interview
    await prisma.interview.create({
        data: {
            projectId: project.id,
            targetPersona: 'Busy professionals aged 25-40 who cook at home 3-5 times per week',
            script: `## User Interview Script - Meal Planning Behaviors

### Opening (2 min)
"Thanks for taking the time. I'm researching how people decide what to cook. There are no right or wrong answers - I just want to understand your experience."

### Current Behavior (10 min)
1. Walk me through the last time you cooked dinner at home. How did you decide what to make?
2. What typically happens when you open your fridge and don't know what to cook?
3. How often do you throw away food that's gone bad?
4. Do you use any apps or tools for recipes or meal planning?

### Pain Points (10 min)
5. What's the most frustrating part of cooking at home regularly?
6. Tell me about a time you gave up and ordered takeout instead of cooking.
7. How do you currently keep track of what ingredients you have?

### Solution Exploration (8 min)
8. If you could change one thing about how you plan meals, what would it be?
9. Have you ever tried taking photos of your fridge? For what purpose?
10. What would make you actually use a meal planning app consistently?

### Closing (2 min)
"Is there anything about cooking or meal planning I didn't ask that you think is important?"`,
            questionsCount: 10,
            leadingWarnings: [
                { question: 'Would you use an app that suggests recipes from your fridge?', warning: 'Leading question - assumes solution is wanted', suggestion: 'Instead ask: "How do you currently decide what to cook with ingredients you have?"' },
                { question: 'Don\'t you hate wasting food?', warning: 'Leading question - implies expected answer', suggestion: 'Instead ask: "How often do you throw away unused ingredients?"' },
            ] as any,
            objectives: [
                'Understand current meal decision-making process',
                'Identify pain points around ingredient management',
                'Validate whether food waste is a real concern',
                'Discover existing solutions users have tried',
            ] as any,
        },
    });

    console.log('✅ Created interview script');

    // Create decision logs
    const decisionLogs = [
        {
            projectId: project.id,
            action: 'PROJECT_CREATED',
            description: 'Project initialized with raw idea input',
            reasoning: null,
            outcome: 'Draft project created',
            confidence: null,
        },
        {
            projectId: project.id,
            action: 'IDEA_ANALYZED',
            description: 'AI analysis completed on raw idea',
            reasoning: 'Initial analysis flagged multiple concerns including unrealistic scope and weak differentiation',
            outcome: 'Confidence score: 35%. Recommendation: VALIDATE',
            confidence: 35,
        },
        {
            projectId: project.id,
            action: 'COMPETITORS_ADDED',
            description: 'Added 2 competitors: Supercook, Mealime',
            reasoning: 'Market analysis shows established players with free offerings',
            outcome: 'High threat level identified',
            confidence: 30,
        },
        {
            projectId: project.id,
            action: 'DIFFERENTIATION_ASSESSED',
            description: 'Differentiation evaluation completed',
            reasoning: 'No sustainable competitive advantage identified',
            outcome: 'Type: NONE. Warning issued.',
            confidence: 20,
        },
    ];

    for (const log of decisionLogs) {
        await prisma.decisionLog.create({ data: log });
    }

    console.log('✅ Created decision logs');

    // Create comments
    await prisma.comment.create({
        data: {
            projectId: project.id,
            userId: expert.id,
            section: 'IDEA_ANALYSIS',
            content: "Sarah, have you considered the privacy implications of users uploading photos of their personal space (inside their fridge)? Some users might find this too invasive.",
        }
    });

    await prisma.comment.create({
        data: {
            projectId: project.id,
            userId: founder.id,
            section: 'IDEA_ANALYSIS',
            content: "That's a great point Marcus. Maybe we can offer a 'Privacy Mode' where AI only identifies ingredients without storing the actual image.",
        }
    });

    console.log('✅ Created sample comments');

    // Create activities
    await prisma.activity.create({
        data: {
            workspaceId: founderWorkspace.id,
            projectId: project.id,
            userId: founder.id,
            type: 'PROJECT_CREATED',
            metadata: { name: project.name } as any,
        }
    });

    await prisma.activity.create({
        data: {
            workspaceId: founderWorkspace.id,
            projectId: project.id,
            userId: expert.id,
            type: 'COMMENT_ADDED',
            metadata: { section: 'IDEA_ANALYSIS' } as any,
        }
    });

    console.log('✅ Created activities');

    // Create expert review request
    await prisma.expertReview.create({
        data: {
            projectId: project.id,
            expertId: expert.id,
            status: 'PENDING',
            priority: 'normal',
            requestNote: 'Founder is unsure about pivoting away from camera feature. Would like expert opinion on technical feasibility and market positioning.',
        },
    });

    console.log('✅ Created expert review request');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Test accounts created:');
    console.log('  Admin:   admin@verdict.ai / admin123');
    console.log('  Founder: founder@example.com / founder123');
    console.log('  Expert:  expert@verdict.ai / expert123');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

