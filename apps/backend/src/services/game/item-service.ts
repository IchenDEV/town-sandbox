import { ExtendedItem } from '../../types';
import { getAgentInventory, runInTransaction } from '../database';
import { WorldService } from '../core/world-service';
import { logger } from '../../utils/logger';
import { assertPositiveInt, parseBalance, getItemOrThrow, calculateSellPrice } from './item-validation';

class ItemService {
  private worldService: WorldService;

  constructor(worldService?: WorldService) {
    this.worldService = worldService || new WorldService();
  }

  private async assertAgentExistsTx(tx: any, agentId: string): Promise<void> {
    const rows = await tx`SELECT id FROM agents WHERE id = ${agentId} FOR UPDATE`;
    if (!rows.length) throw new Error('Agent not found');
  }

  private async addItemTx(tx: any, agentId: string, itemId: string, quantity: number): Promise<void> {
    await tx`
      INSERT INTO agent_inventory (agent_id, item_id, quantity)
      VALUES (${agentId}, ${itemId}, ${quantity})
      ON CONFLICT (agent_id, item_id)
      DO UPDATE SET quantity = agent_inventory.quantity + EXCLUDED.quantity
    `;
  }

  private async removeItemTx(tx: any, agentId: string, itemId: string, quantity: number): Promise<void> {
    const rows = await tx`
      SELECT quantity FROM agent_inventory
      WHERE agent_id = ${agentId} AND item_id = ${itemId}
      FOR UPDATE
    `;
    if (!rows.length || rows[0].quantity < quantity) throw new Error('Insufficient items');

    const next = rows[0].quantity - quantity;
    if (next <= 0) {
      await tx`DELETE FROM agent_inventory WHERE agent_id = ${agentId} AND item_id = ${itemId}`;
    } else {
      await tx`UPDATE agent_inventory SET quantity = ${next} WHERE agent_id = ${agentId} AND item_id = ${itemId}`;
    }
  }

  async getItems(agentId: string): Promise<Array<{ item: ExtendedItem; quantity: number }>> {
    const inventoryRows = await getAgentInventory(agentId);
    return inventoryRows
      .map((row) => {
        const item = this.worldService.getItem(row.itemId);
        return item ? { item, quantity: row.quantity } : null;
      })
      .filter((entry): entry is { item: ExtendedItem; quantity: number } => entry !== null);
  }

  async addItem(agentId: string, itemId: string, quantity: number = 1): Promise<void> {
    assertPositiveInt(quantity, 'quantity');
    const item = getItemOrThrow((id) => this.worldService.getItem(id), itemId);

    await runInTransaction(async (tx) => {
      await this.assertAgentExistsTx(tx, agentId);
      await this.addItemTx(tx, agentId, itemId, quantity);
    });
    logger.info(`Agent ${agentId} received ${quantity} x ${item.name}`);
  }

  async removeItem(agentId: string, itemId: string, quantity: number = 1): Promise<void> {
    assertPositiveInt(quantity, 'quantity');
    await runInTransaction(async (tx) => {
      await this.assertAgentExistsTx(tx, agentId);
      await this.removeItemTx(tx, agentId, itemId, quantity);
    });
    logger.info(`Agent ${agentId} lost ${quantity} x ${itemId}`);
  }

  async buy(agentId: string, itemId: string, quantity: number = 1): Promise<void> {
    assertPositiveInt(quantity, 'quantity');
    const item = getItemOrThrow((id) => this.worldService.getItem(id), itemId);
    const totalCost = item.price * quantity;

    await runInTransaction(async (tx) => {
      const agentRows = await tx`SELECT balance FROM agents WHERE id = ${agentId} FOR UPDATE`;
      if (!agentRows.length) throw new Error('Agent not found');
      const balance = parseBalance(agentRows[0].balance);
      if (balance < totalCost) throw new Error('Insufficient funds');
      await tx`UPDATE agents SET balance = ${balance - totalCost}, updated_at = NOW() WHERE id = ${agentId}`;
      await this.addItemTx(tx, agentId, itemId, quantity);
    });
    logger.info(`Agent ${agentId} bought ${quantity} x ${item.name} for ${totalCost} gold`);
  }

  async sell(agentId: string, itemId: string, quantity: number = 1): Promise<void> {
    assertPositiveInt(quantity, 'quantity');
    const item = getItemOrThrow((id) => this.worldService.getItem(id), itemId);
    const totalEarned = calculateSellPrice(item.price, quantity);

    await runInTransaction(async (tx) => {
      const agentRows = await tx`SELECT balance FROM agents WHERE id = ${agentId} FOR UPDATE`;
      if (!agentRows.length) throw new Error('Agent not found');
      await this.removeItemTx(tx, agentId, itemId, quantity);
      const balance = parseBalance(agentRows[0].balance);
      await tx`UPDATE agents SET balance = ${balance + totalEarned}, updated_at = NOW() WHERE id = ${agentId}`;
    });
    logger.info(`Agent ${agentId} sold ${quantity} x ${item.name} for ${totalEarned} gold`);
  }

  async trade(
    agentAId: string,
    agentBId: string,
    giveItemId: string,
    receiveItemId: string,
    giveQuantity: number = 1,
    receiveQuantity: number = 1,
  ): Promise<void> {
    assertPositiveInt(giveQuantity, 'giveQuantity');
    assertPositiveInt(receiveQuantity, 'receiveQuantity');
    const giveItem = getItemOrThrow((id) => this.worldService.getItem(id), giveItemId);
    const receiveItem = getItemOrThrow((id) => this.worldService.getItem(id), receiveItemId);

    await runInTransaction(async (tx) => {
      const [firstId, secondId] = [agentAId, agentBId].sort();
      await tx`SELECT id FROM agents WHERE id = ${firstId} FOR UPDATE`;
      await tx`SELECT id FROM agents WHERE id = ${secondId} FOR UPDATE`;
      await this.removeItemTx(tx, agentAId, giveItemId, giveQuantity);
      await this.removeItemTx(tx, agentBId, receiveItemId, receiveQuantity);
      await this.addItemTx(tx, agentAId, receiveItemId, receiveQuantity);
      await this.addItemTx(tx, agentBId, giveItemId, giveQuantity);
    });
    logger.info(`Trade: ${agentAId} gave ${giveQuantity} x ${giveItemId} to ${agentBId} for ${receiveQuantity} x ${receiveItemId}`);
  }

  async getInventorySummary(agentId: string): Promise<Record<string, number>> {
    const rows = await getAgentInventory(agentId);
    const summary: Record<string, number> = {};
    for (const row of rows) summary[row.itemId] = row.quantity ?? 0;
    return summary;
  }
}

export const itemService = new ItemService();
export { ItemService };
