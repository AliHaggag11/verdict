import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { setupWebSocket } from './services/websocket.js';
import { connectRedis } from './services/redis.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import analysisRoutes from './routes/analysis.js';
import competitorRoutes from './routes/competitors.js';
import differentiationRoutes from './routes/differentiation.js';
import prdRoutes from './routes/prd.js';
import interviewRoutes from './routes/interviews.js';
import costRoutes from './routes/cost.js';
import decisionRoutes from './routes/decisions.js';
import expertRoutes from './routes/expert.js';
import verdictScoreRoutes from './routes/verdictScore.js';
import shareRoutes from './routes/share.js';
import pdfRoutes from './routes/pdf.js';
import searchRoutes from './routes/search.js';
import workspaceRoutes from './routes/workspaces.js';
import commentsRoutes from './routes/comments.js';
import activityRoutes from './routes/activity.js';
import versionsRoutes from './routes/versions.js';
import intelligenceRoutes from './routes/intelligence.js';
import financialRoutes from './routes/financial.js';
import researchRoutes from './routes/research.js';
import marketplaceRoutes from './routes/marketplace.js';
import executionRoutes from './routes/execution.js';
import pitchDeckRoutes from './routes/pitch-deck.js';
import onePagerRoutes from './routes/one-pager.js';
import showcaseRoutes from './routes/showcase.js';
import forumRoutes from './routes/forum.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '../.env') }); // Load from apps/api/.env
dotenv.config({ path: join(__dirname, '../../../.env') }); // Load from root .env

console.log('RESEND_API_KEY loaded:', process.env.RESEND_API_KEY ? 'Yes (starting with ' + process.env.RESEND_API_KEY.substring(0, 5) + '...)' : 'No');

const app = express();
const PORT = process.env.API_PORT || 3001;

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
}));
app.use(express.json());

// Health check
app.get('/health', (_, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes - Versioned
const apiV1 = express.Router();

apiV1.use('/', executionRoutes); // Explicit routes, mounted first to avoid conflicts
apiV1.use('/', pitchDeckRoutes);
apiV1.use('/', onePagerRoutes);
apiV1.use('/', showcaseRoutes);
apiV1.use('/', forumRoutes);
apiV1.use('/auth', authRoutes);
apiV1.use('/workspaces', workspaceRoutes);
apiV1.use('/projects', projectRoutes);
apiV1.use('/projects', analysisRoutes);
apiV1.use('/projects', competitorRoutes);
apiV1.use('/projects', differentiationRoutes);
apiV1.use('/projects', prdRoutes);
apiV1.use('/projects', interviewRoutes);
apiV1.use('/projects', costRoutes);
apiV1.use('/projects', decisionRoutes);
apiV1.use('/projects', expertRoutes);
apiV1.use('/projects', verdictScoreRoutes);
apiV1.use('/projects', shareRoutes);
apiV1.use('/projects', pdfRoutes);
apiV1.use('/projects', commentsRoutes);
apiV1.use('/projects', versionsRoutes);
apiV1.use('/projects', intelligenceRoutes);
apiV1.use('/projects', financialRoutes);
apiV1.use('/', marketplaceRoutes);
apiV1.use('/', researchRoutes); // Research routes handle their own /projects or /public nesting
apiV1.use('/', activityRoutes);
apiV1.use('/', searchRoutes);

app.use('/api/v1', apiV1);

// 404 handler
app.use((_, res) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Create HTTP server for WebSocket
const httpServer = createServer(app);

// Initialize WebSocket
setupWebSocket(httpServer);

// Start server
httpServer.listen(PORT, async () => {
    console.log(`🚀 Verdict API running on http://localhost:${PORT}`);
    console.log(`📋 API docs available at http://localhost:${PORT}/api/v1`);

    // Connect to Redis
    await connectRedis();
});

export default app;
