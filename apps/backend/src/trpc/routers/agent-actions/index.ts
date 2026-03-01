import { mergeRouters } from '../../init';
import { movementRouter } from './movement';
import { socialRouter } from './social';
import { economicRouter } from './economic';
import { questRouter } from './quest';

export const agentActionsRouter = mergeRouters(movementRouter, socialRouter, economicRouter, questRouter);
