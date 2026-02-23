/**
 * Town Sandbox - Main Entry Point
 * A sandbox world for agent interaction via HTTP API
 */

import { logger } from './utils/logger';
import { timeService } from './services/core/time-service';
import { virtualAgentManager } from './services/agent/virtual-agent-manager';
import { activityLogService } from './services/observability/activity-log-service';
import config from './config';
import './web/server'; // Start HTTP server

virtualAgentManager.onLifecycle((agent, event) => {
  const action = event === 'online' ? 'came online' : 'went offline';
  activityLogService.log({ id: agent.id, name: agent.name }, action, undefined, agent.location);
});

function gracefulShutdown(): void {
  logger.info('Shutting down gracefully...');
  timeService.stop();
  process.exit(0);
}

// Handle shutdown signals
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// Start time system (configurable speed)
timeService.start(config.timeSpeed);

// Log startup info
logger.info('='.repeat(50));
logger.info('Town Sandbox Server Started');
logger.info(`Environment: ${config.nodeEnv}`);
logger.info(`HTTP Port: ${config.webPort}`);
logger.info(`Time Speed: ${config.timeSpeed}ms per game minute`);
logger.info('='.repeat(50));
