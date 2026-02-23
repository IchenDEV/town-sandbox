import { mergeRouters } from '../../init';
import { authProceduresRouter } from './auth-procedures';
import { agentManagementRouter } from './agent-management';

export const authRouter = mergeRouters(authProceduresRouter, agentManagementRouter);
