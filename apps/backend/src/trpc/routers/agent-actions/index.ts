import { mergeRouters } from '../../init';
import { movementRouter } from './movement';
import { socialRouter } from './social';
import { economicRouter } from './economic';

export const agentActionsRouter = mergeRouters(movementRouter, socialRouter, economicRouter);
