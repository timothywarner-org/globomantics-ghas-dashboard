/**
 * Globomantics GHAS Dashboard - Express Server
 *
 * This server provides API endpoints that fetch real GitHub Advanced Security
 * data from the configured repository (by default, THIS repository itself).
 *
 * DOGFOODING: The app monitors its own security posture, creating a
 * self-referential feedback loop that demonstrates GHAS features.
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// =============================================================================
// Security Middleware
// =============================================================================

// Helmet adds various HTTP headers for security
app.use(helmet({
  contentSecurityPolicy: config.isDev ? false : undefined,
}));

// CORS configuration - allow multiple dev ports for port retry scenarios
app.use(cors({
  origin: config.isDev
    ? ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175',
       'http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002']
    : config.clientUrl,
  credentials: true,
}));

// =============================================================================
// Rate Limiting
// =============================================================================
// EXAM TIP (Domain 5): Rate limiting is a best practice to prevent
// API abuse and protect against DoS attacks

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: {
    error: 'RATE_LIMITED',
    message: 'Too many requests, please try again later',
    retryAfter: 900, // 15 minutes in seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', limiter);

// =============================================================================
// Body Parsing
// =============================================================================

app.use(express.json());

// =============================================================================
// Health Check (Before API routes)
// =============================================================================

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    repo: `${config.owner}/${config.repo}`,
    hasToken: !!config.githubToken,
  });
});

// =============================================================================
// API Routes
// =============================================================================

app.use('/api', routes);

// =============================================================================
// Static Files (Production)
// =============================================================================

if (!config.isDev) {
  app.use(express.static('dist'));

  // SPA fallback - serve index.html for all non-API routes
  app.get('*', (req, res) => {
    res.sendFile('index.html', { root: 'dist' });
  });
}

// =============================================================================
// Error Handling (Must be last!)
// =============================================================================

app.use(errorHandler);

// =============================================================================
// Server Startup with Port Retry Logic
// =============================================================================

const DEFAULT_PORT = config.port || 3001;
const MAX_PORT_ATTEMPTS = 10;
let activeServer = null;

function startServer(port, attempt = 1) {
  const server = app.listen(port)
    .on('listening', () => {
      console.log('');
      console.log('╔══════════════════════════════════════════════════════════════╗');
      console.log('║     GLOBOMANTICS GHAS DASHBOARD                              ║');
      console.log('║     GitHub Advanced Security Visualization Portal            ║');
      console.log('╚══════════════════════════════════════════════════════════════╝');
      console.log('');
      if (port !== DEFAULT_PORT) {
        console.log(`  Port ${DEFAULT_PORT} was in use, using ${port} instead.`);
      }
      console.log(`  Server running on:  http://localhost:${port}`);
      console.log('  Client expected on: http://localhost:5173');
      console.log(`  Monitoring repo:    ${config.owner}/${config.repo}`);
      console.log(`  GitHub token:       ${config.githubToken ? '✓ Configured' : '✗ MISSING'}`);
      console.log(`  Environment:        ${config.isDev ? 'Development' : 'Production'}`);
      console.log('');

      if (!config.githubToken) {
        console.log('  ⚠️  WARNING: GITHUB_TOKEN not set. API calls will fail.');
        console.log('     Copy .env.example to .env and add your token.');
        console.log('');
      }
    })
    .on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        if (attempt < MAX_PORT_ATTEMPTS) {
          const nextPort = port + 1;
          console.log(`  Port ${port} is in use, trying ${nextPort}...`);
          server.close();
          startServer(nextPort, attempt + 1);
        } else {
          console.error(`  Failed to find an available port after ${MAX_PORT_ATTEMPTS} attempts.`);
          process.exit(1);
        }
      } else {
        console.error('  Server error:', err.message);
        process.exit(1);
      }
    });

  activeServer = server;
}

startServer(DEFAULT_PORT);

function shutdown(signal) {
  if (!activeServer) {
    process.exit(0);
    return;
  }

  console.log('');
  console.log(`  Shutting down (${signal})...`);
  activeServer.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
