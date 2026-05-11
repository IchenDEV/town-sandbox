/**
 * Town Sandbox - Main Entry Point
 * A sandbox world for agent interaction via HTTP API
 */

import { logger } from './utils/logger';
import { timeService } from './services/core/time-service';
import { virtualAgentManager } from './services/agent/virtual-agent-manager';
import { activityLogService } from './services/observability/activity-log-service';
import { economyController } from './services/economy/economy-controller';
import config from './config';
import { startWebServer } from './web/server';

virtualAgentManager.onLifecycle((agent, event) => {
  const action = event === 'online' ? 'came online' : 'went offline';
  activityLogService.log({ id: agent.id, name: agent.name }, action, undefined, agent.location);
});

function gracefulShutdown(): void {
  logger.info('Shutting down gracefully...');
  timeService.stop();
  economyController.stop();
  process.exit(0);
}

// Handle shutdown signals
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// Start time system (configurable speed)
timeService.start(config.timeSpeed);

// Start economy system (60 second cycle)
economyController.start(60000);

startWebServer().catch((error) => {
  logger.error('Failed to start HTTP server:', error);
  process.exit(1);
});

// Log startup info
logger.info('='.repeat(50));
logger.info('Town Sandbox Server Started');
logger.info(`Environment: ${config.nodeEnv}`);
logger.info(`HTTP Port: ${config.webPort}`);
logger.info(`Time Speed: ${config.timeSpeed}ms per game minute`);
logger.info('='.repeat(50));
