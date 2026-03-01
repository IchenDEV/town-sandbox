import { router, apiKeyProtected } from '../../init';
import { startQuestInput, claimQuestInput } from '@town-sandbox/api-types';
import { questService } from '../../../services/game/quest-service';
import { economyService } from '../../../services/game/economy-service';

export const questRouter = router({
  // Get all available quests for the agent
  getAvailableQuests: apiKeyProtected.query(async ({ ctx }) => {
    return questService.getAvailableQuests(ctx.agentId);
  }),

  // Get all quests (active and completed) for the agent
  getAgentQuests: apiKeyProtected.query(async ({ ctx }) => {
    return questService.getAgentQuests(ctx.agentId);
  }),

  // Get all quest definitions
  getAllQuests: apiKeyProtected.query(async () => {
    return questService.getAllQuests();
  }),

  // Start a new quest
  startQuest: apiKeyProtected
    .input(startQuestInput)
    .mutation(async ({ ctx, input }) => {
      const started = await questService.startQuest(ctx.agentId, input.questId);
      if (!started) {
        return { success: false, message: 'Quest already started or not found' };
      }
      return { success: true, message: 'Quest started!' };
    }),

  // Claim reward for a completed quest
  claimReward: apiKeyProtected
    .input(claimQuestInput)
    .mutation(async ({ ctx, input }) => {
      const reward = await questService.claimReward(ctx.agentId, input.questId);
      // Add the reward to agent's balance
      const newBalance = await economyService.addMoney(ctx.agentId, reward);
      return { success: true, reward, newBalance };
    }),
});
