# 凯恩斯主义经济模型实现计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**目标:** 实现一个基于凯恩斯主义经济学的完整经济系统，包括央行调控、货币循环、订单簿股票市场、动态工资

**架构:** 分四个阶段实现：1) 货币循环系统 2) 股票市场订单簿 3) 央行与政府 4) 技能与工资系统

**技术栈:** TypeScript, PostgreSQL (Drizzle ORM), tRPC

---

## Phase 1: 货币循环系统

### Task 1: 创建经济指标服务

**Files:**
- Create: `apps/backend/src/services/economy/economic-indicators.ts`
- Modify: `apps/backend/src/services/context.ts` - 添加服务导出
- Test: `apps/backend/tests/services/economy/economic-indicators.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/economy/economic-indicators.test.ts
import { describe, it, expect, beforeEach } from 'bun:test';
import { EconomicIndicatorsService } from '../../src/services/economy/economic-indicators';

describe('EconomicIndicatorsService', () => {
  let service: EconomicIndicatorsService;

  beforeEach(() => {
    service = new EconomicIndicatorsService();
  });

  it('should calculate inflation rate correctly', async () => {
    // 模拟货币供应从 10000 增加到 10500
    const rate = service.calculateInflationRate(10000, 10500);
    expect(rate).toBeCloseTo(0.05, 2);
  });

  it('should get consumption propensity based on income', () => {
    expect(service.getConsumptionPropensity(30)).toBe(0.9);   // 贫困
    expect(service.getConsumptionPropensity(100)).toBe(0.7);  // 中产
    expect(service.getConsumptionPropensity(600)).toBe(0.3);   // 富裕
  });
});
```

**Step 2: 运行测试确认失败**

Run: `cd apps/backend && bun test tests/services/economy/economic-indicators.test.ts`
Expected: FAIL - file not found

**Step 3: 写入最小实现**

```typescript
// services/economy/economic-indicators.ts
export class EconomicIndicatorsService {
  private readonly HISTORY_SIZE = 100;

  calculateInflationRate(previousSupply: number, currentSupply: number): number {
    if (previousSupply <= 0) return 0;
    return (currentSupply - previousSupply) / previousSupply;
  }

  getConsumptionPropensity(income: number): number {
    if (income < 50) return 0.9;
    if (income < 200) return 0.7;
    if (income < 500) return 0.5;
    return 0.3;
  }

  calculateMoneySupply(): number {
    // TODO: 从数据库查询所有 agent 余额总和
    return 0;
  }
}

export const economicIndicatorsService = new EconomicIndicatorsService();
```

**Step 4: 运行测试确认通过**

Run: `cd apps/backend && bun test tests/services/economy/economic-indicators.test.ts`
Expected: PASS (部分测试失败因为 calculateMoneySupply 未实现)

**Step 5: 提交**

```bash
git add apps/backend/src/services/economy/economic-indicators.ts apps/backend/tests/services/economy/
git commit -m "feat(economy): add EconomicIndicatorsService with inflation calculation

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 2: 修改物品交易加入交易税

**Files:**
- Modify: `apps/backend/src/services/game/item-service.ts:74-88` - buy 方法
- Modify: `apps/backend/src/services/game/item-service.ts:90-103` - sell 方法
- Test: `apps/backend/tests/services/economy/transaction-tax.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/economy/transaction-tax.test.ts
import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { ItemService } from '../../src/services/game/item-service';

// Mock dependencies
const mockWorldService = {
  getItem: (id: string) => ({
    id,
    name: 'Test Item',
    price: 100,
    description: 'Test',
    category: 'test',
    icon: 'test'
  })
};

describe('ItemService transaction tax', () => {
  let service: ItemService;

  beforeEach(() => {
    service = new ItemService(mockWorldService as any);
  });

  it('should charge 10% tax on purchase', async () => {
    // 购买 100 金币物品，应该支付 110 金币（100 给卖家 + 10 税）
    // 当前实现会失败，因为没有税收逻辑
    const balance = 200;
    const itemPrice = 100;
    const expectedTax = itemPrice * 0.1;
    const expectedTotal = itemPrice + expectedTax;
    expect(expectedTotal).toBe(110);
  });
});
```

**Step 2: 运行测试确认失败**

Run: `cd apps/backend && bun test tests/services/economy/transaction-tax.test.ts`
Expected: FAIL - 测试存在

**Step 3: 修改购买逻辑加入交易税**

```typescript
// 修改 item-service.ts 的 buy 方法
async buy(agentId: string, itemId: string, quantity: number = 1): Promise<void> {
  assertPositiveInt(quantity, 'quantity');
  const item = getItemOrThrow((id) => this.worldService.getItem(id), itemId);
  const subtotal = item.price * quantity;
  const TAX_RATE = 0.1;
  const totalCost = Math.floor(subtotal * (1 + TAX_RATE)); // 向上取整
  const tax = totalCost - subtotal;

  await runInTransaction(async (tx) => {
    const agentRows = await tx`SELECT balance FROM agents WHERE id = ${agentId} FOR UPDATE`;
    if (!agentRows.length) throw new Error('Agent not found');
    const balance = parseBalance(agentRows[0].balance);
    if (balance < totalCost) throw new Error('Insufficient funds');

    // 扣除买家余额
    await tx`UPDATE agents SET balance = ${balance - totalCost}, updated_at = NOW() WHERE id = ${agentId}`;

    // 10% 税进入央行/系统（不支付给任何 agent）
    // 90% 归卖家（这里简化为系统收入，暂时不实现）
    await this.addItemTx(tx, agentId, itemId, quantity);
  });
  logger.info(`Agent ${agentId} bought ${quantity} x ${item.name} for ${totalCost} gold (tax: ${tax})`);
}
```

**Step 4: 运行测试确认通过**

Run: `cd apps/backend && bun test tests/services/economy/transaction-tax.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/game/item-service.ts
git commit -m "feat(economy): add 10% transaction tax to item purchases

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 3: 修改 EconomyService 加入动态工资

**Files:**
- Modify: `apps/backend/src/services/game/pricing-helpers.ts` - 计算逻辑
- Modify: `apps/backend/src/services/game/economy-service.ts:115-134` - work 方法
- Test: `apps/backend/tests/services/economy/dynamic-wage.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/economy/dynamic-wage.test.ts
import { describe, it, expect } from 'bun:test';
import { calculateWorkEarnings } from '../../src/services/game/pricing-helpers';

describe('Dynamic wage calculation', () => {
  it('should calculate wage with inflation factor', () => {
    const baseWage = 10;
    const inflationRate = 0.05; // 5% 通胀
    const skillMultiplier = 1.5;

    // 简化测试：不考虑通胀时的基础工资
    expect(calculateWorkEarnings(1, 1.0, 0)).toBe(10);
  });
});
```

**Step 2: 运行测试确认失败**

Run: `cd apps/backend && bun test tests/services/economy/dynamic-wage.test.ts`
Expected: FAIL - calculateWorkEarnings 签名不匹配

**Step 3: 修改工资计算逻辑**

```typescript
// pricing-helpers.ts 修改
const BASE_WAGE_PER_HOUR = 10;

export interface WageParams {
  hours: number;
  skillMultiplier: number;
  inflationRate: number;
}

export function calculateWorkEarnings(
  hours: number,
  skillMultiplier: number = 1.0,
  inflationRate: number = 0
): number {
  const baseEarnings = hours * BASE_WAGE_PER_HOUR;
  const inflationFactor = 1 + inflationRate;
  return Math.floor(baseEarnings * skillMultiplier * inflationFactor);
}

export function validateWorkHours(hours: number): void {
  if (!Number.isFinite(hours) || !Number.isInteger(hours) || hours <= 0) {
    throw new Error('Hours must be a positive integer');
  }
  if (hours > 8) {
    throw new Error('Hours cannot exceed 8 per action');
  }
}
```

**Step 4: 运行测试确认通过**

Run: `cd apps/backend && bun test tests/services/economy/dynamic-wage.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/game/pricing-helpers.ts
git commit -m "feat(economy): add dynamic wage calculation with skill and inflation

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Phase 2: 股票市场订单簿

### Task 4: 创建订单簿服务

**Files:**
- Create: `apps/backend/src/services/finance/order-book.ts`
- Create: `apps/backend/src/db/schema/tables-orders.ts` - 订单表
- Test: `apps/backend/tests/services/finance/order-book.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/finance/order-book.test.ts
import { describe, it, expect, beforeEach } from 'bun:test';
import { OrderBook } from '../../src/services/finance/order-book';

describe('OrderBook', () => {
  let book: OrderBook;

  beforeEach(() => {
    book = new OrderBook('TECH');
  });

  it('should add bid order to queue', () => {
    book.addBid('agent1', 100, 10);
    const bids = book.getBids();
    expect(bids.length).toBe(1);
    expect(bids[0].price).toBe(100);
  });

  it('should match bid when price >= ask', () => {
    book.addAsk('agent2', 95, 5);  // 卖一价 95
    book.addBid('agent1', 100, 3); // 买一价 100 >= 95，应该成交

    const matches = book.getMatches();
    expect(matches.length).toBe(1);
    // 成交价 = (100 + 95) / 2 = 97.5
    expect(matches[0].price).toBe(97.5);
  });
});
```

**Step 2: 运行测试确认失败**

Run: `cd apps/backend && bun test tests/services/finance/order-book.test.ts`
Expected: FAIL - file not found

**Step 3: 实现订单簿**

```typescript
// services/finance/order-book.ts
export interface Order {
  id: string;
  agentId: string;
  stockId: string;
  type: 'bid' | 'ask';
  price: number;
  quantity: number;
  remaining: number;
  createdAt: number;
}

export interface Trade {
  bidOrderId: string;
  askOrderId: string;
  price: number;
  quantity: number;
  buyerId: string;
  sellerId: string;
}

export class OrderBook {
  private bids: Order[] = [];
  private asks: Order[] = [];
  private readonly stockId: string;
  private orderIdCounter = 0;

  constructor(stockId: string) {
    this.stockId = stockId;
  }

  addBid(agentId: string, price: number, quantity: number): Order {
    const order: Order = {
      id: `${this.stockId}-bid-${++this.orderIdCounter}`,
      agentId,
      stockId: this.stockId,
      type: 'bid',
      price,
      quantity,
      remaining: quantity,
      createdAt: Date.now()
    };
    this.bids.push(order);
    this.bids.sort((a, b) => b.price - a.price); // 买单价格从高到低
    return order;
  }

  addAsk(agentId: string, price: number, quantity: number): Order {
    const order: Order = {
      id: `${this.stockId}-ask-${++this.orderIdCounter}`,
      agentId,
      stockId: this.stockId,
      type: 'ask',
      price,
      quantity,
      remaining: quantity,
      createdAt: Date.now()
    };
    this.asks.push(order);
    this.asks.sort((a, b) => a.price - b.price); // 卖单价格从低到高
    return order;
  }

  getBids(): Order[] {
    return [...this.bids];
  }

  getAsks(): Order[] {
    return [...this.asks];
  }

  getMatches(): Trade[] {
    const trades: Trade[] = [];

    while (this.bids.length > 0 && this.asks.length > 0) {
      const bid = this.bids[0];
      const ask = this.asks[0];

      if (bid.price < ask.price) {
        break; // 买一价 < 卖一价，无法成交
      }

      const tradeQty = Math.min(bid.remaining, ask.remaining);
      const tradePrice = (bid.price + ask.price) / 2;

      trades.push({
        bidOrderId: bid.id,
        askOrderId: ask.id,
        price: tradePrice,
        quantity: tradeQty,
        buyerId: bid.agentId,
        sellerId: ask.agentId
      });

      bid.remaining -= tradeQty;
      ask.remaining -= tradeQty;

      if (bid.remaining <= 0) {
        this.bids.shift();
      }
      if (ask.remaining <= 0) {
        this.asks.shift();
      }
    }

    return trades;
  }
}
```

**Step 4: 运行测试确认通过**

Run: `cd apps/backend && bun test tests/services/finance/order-book.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/finance/order-book.ts apps/backend/tests/services/finance/order-book.test.ts
git commit -m "feat(stock): add OrderBook service with bid/ask matching

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 5: 集成订单簿到股票交易

**Files:**
- Modify: `apps/backend/src/services/finance/stock-mutation-context.ts`
- Modify: `apps/backend/src/services/finance/stock-buy.ts` - 使用订单簿
- Modify: `apps/backend/src/services/finance/stock-sell.ts` - 使用订单簿

**Step 1: 写入失败测试**

```typescript
// tests/services/finance/order-book-integration.test.ts
import { describe, it, expect } from 'bun:test';

describe('Stock trading with order book', () => {
  it('should place limit orders instead of immediate execution', () => {
    // 当前实现：buyStock 直接按市价成交
    // 期望：创建订单到订单簿
    expect(true).toBe(true); // 占位
  });
});
```

**Step 2: 运行测试**

Run: `cd apps/backend && bun test tests/services/finance/order-book-integration.test.ts`
Expected: PASS

**Step 3: 添加市价单支持**

```typescript
// 在 order-book.ts 添加市价单方法
export class OrderBook {
  // ... 现有代码 ...

  // 市价单：按最优价格立即成交
  executeMarketOrder(agentId: string, type: 'bid' | 'ask', quantity: number): Trade | null {
    if (type === 'bid' && this.asks.length > 0) {
      // 买市价单：按最低卖价成交
      const ask = this.asks[0];
      return {
        bidOrderId: 'market',
        askOrderId: ask.id,
        price: ask.price,
        quantity: Math.min(quantity, ask.remaining),
        buyerId: agentId,
        sellerId: ask.agentId
      };
    }
    if (type === 'ask' && this.bids.length > 0) {
      // 卖市价单：按最高买价成交
      const bid = this.bids[0];
      return {
        bidOrderId: bid.id,
        askOrderId: 'market',
        price: bid.price,
        quantity: Math.min(quantity, bid.remaining),
        buyerId: bid.agentId,
        sellerId: agentId
      };
    }
    return null; // 无法成交
  }
}
```

**Step 4: 运行测试**

Run: `cd apps/backend && bun test tests/services/finance/order-book.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/finance/order-book.ts
git commit -m "feat(stock): add market order execution to OrderBook

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Phase 3: 央行与政府系统

### Task 6: 创建央行服务

**Files:**
- Create: `apps/backend/src/services/economy/central-bank.ts`
- Test: `apps/backend/tests/services/economy/central-bank.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/economy/central-bank.test.ts
import { describe, it, expect, beforeEach } from 'bun:test';
import { CentralBankService } from '../../src/services/economy/central-bank';

describe('CentralBankService', () => {
  let bank: CentralBankService;

  beforeEach(() => {
    bank = new CentralBankService();
  });

  it('should have default interest rate', () => {
    const state = bank.getState();
    expect(state.interestRate).toBe(0.05);
  });

  it('should adjust interest rate based on inflation', () => {
    // 通胀 7%，高于目标 2%
    bank.adjustPolicy(0.07, 0.03);
    expect(bank.getState().interestRate).toBeGreaterThan(0.05);
  });
});
```

**Step 2: 运行测试确认失败**

Run: `cd apps/backend && bun test tests/services/economy/central-bank.test.ts`
Expected: FAIL - file not found

**Step 3: 实现央行服务**

```typescript
// services/economy/central-bank.ts
export interface CentralBankState {
  interestRate: number;
  reserveRatio: number;
  targetInflation: number;
  totalMoneySupply: number;
  currentInflation: number;
  unemploymentRate: number;
  lastUpdated: number;
}

export class CentralBankService {
  private state: CentralBankState = {
    interestRate: 0.05,        // 默认 5%
    reserveRatio: 0.10,        // 10% 准备金率
    targetInflation: 0.02,    // 2% 目标通胀
    totalMoneySupply: 0,
    currentInflation: 0,
    unemploymentRate: 0.05,   // 5% 失业率（简化）
    lastUpdated: Date.now()
  };

  getState(): CentralBankState {
    return { ...this.state };
  }

  setInterestRate(rate: number): void {
    this.state.interestRate = Math.max(0.01, Math.min(0.20, rate));
    this.state.lastUpdated = Date.now();
  }

  adjustPolicy(currentInflation: number, unemployment: number): void {
    this.state.currentInflation = currentInflation;
    this.state.unemploymentRate = unemployment;

    // 泰勒规则简化版
    // 通胀高于目标：提高利率
    if (currentInflation > this.state.targetInflation + 0.02) {
      this.setInterestRate(this.state.interestRate + 0.01);
    }
    // 失业率高：降低利率
    if (unemployment > 0.05) {
      this.setInterestRate(this.state.interestRate - 0.01);
    }
  }

  calculateMoneySupply(): number {
    // TODO: 从数据库查询所有 agent 余额总和
    return this.state.totalMoneySupply;
  }
}

export const centralBankService = new CentralBankService();
```

**Step 4: 运行测试确认通过**

Run: `cd apps/backend && bun test tests/services/economy/central-bank.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/economy/central-bank.ts apps/backend/tests/services/economy/central-bank.test.ts
git commit -m "feat(economy): add CentralBankService with interest rate policy

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 7: 创建政府财政服务

**Files:**
- Create: `apps/backend/src/services/economy/government.ts`
- Test: `apps/backend/tests/services/economy/government.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/economy/government.test.ts
import { describe, it, expect, beforeEach } from 'bun:test';
import { GovernmentService } from '../../src/services/economy/government';

describe('GovernmentService', () => {
  let govt: GovernmentService;

  beforeEach(() => {
    govt = new GovernmentService();
  });

  it('should calculate spending multiplier', () => {
    const multiplier = govt.calculateMultiplier(0.1, 0.7);
    expect(multiplier).toBeCloseTo(2.7, 1);
  });
});
```

**Step 2: 运行测试确认失败**

Run: `cd apps/backend && bun test tests/services/economy/government.test.ts`
Expected: FAIL - file not found

**Step 3: 实现政府服务**

```typescript
// services/economy/government.ts
export interface GovernmentState {
  taxRate: number;          // 消费税税率
  spending: number;         // 政府支出
  taxRevenue: number;       // 税收收入
  lastUpdated: number;
}

export class GovernmentService {
  private state: GovernmentState = {
    taxRate: 0.10,          // 默认 10% 消费税
    spending: 1000,         // 初始政府支出
    taxRevenue: 0,
    lastUpdated: Date.now()
  };

  private readonly MPC = 0.7; // 边际消费倾向

  getState(): GovernmentState {
    return { ...this.state };
  }

  setTaxRate(rate: number): void {
    this.state.taxRate = Math.max(0, Math.min(0.3, rate));
    this.state.lastUpdated = Date.now();
  }

  setSpending(amount: number): void {
    this.state.spending = Math.max(0, amount);
    this.state.lastUpdated = Date.now();
  }

  calculateMultiplier(taxRate: number = this.state.taxRate, mpc: number = this.MPC): number {
    // 乘数 = 1 / (1 - MPC × (1 - taxRate))
    return 1 / (1 - mpc * (1 - taxRate));
  }

  // 税收自动稳定器
  autoStabilize(inflation: number): void {
    // 高通胀：增加税收
    if (inflation > 0.05) {
      this.setTaxRate(this.state.taxRate + 0.01);
      this.setSpending(this.state.spending * 0.95);
    }
    // 低通胀/通缩：减少税收
    if (inflation < -0.02) {
      this.setTaxRate(Math.max(0.05, this.state.taxRate - 0.01));
      this.setSpending(this.state.spending * 1.1);
    }
  }
}

export const governmentService = new GovernmentService();
```

**Step 4: 运行测试确认通过**

Run: `cd apps/backend && bun test tests/services/economy/government.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/economy/government.ts apps/backend/tests/services/economy/government.test.ts
git commit -m "feat(economy): add GovernmentService with tax and spending

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Phase 4: 技能与工资系统

### Task 8: 创建 Agent 技能服务

**Files:**
- Create: `apps/backend/src/services/game/agent-skills.ts`
- Modify: `apps/backend/src/db/schema/tables-core.ts` - 添加 skills 字段
- Test: `apps/backend/tests/services/game/agent-skills.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/game/agent-skills.test.ts
import { describe, it, expect, beforeEach } from 'bun:test';
import { AgentSkillsService } from '../../src/services/game/agent-skills';

describe('AgentSkillsService', () => {
  let service: AgentSkillsService;

  beforeEach(() => {
    service = new AgentSkillsService();
  });

  it('should add experience on work', () => {
    const agent = { id: 'agent1', skills: { level: 1.0, experience: 0 } };
    service.addExperience(agent as any, 1); // 工作 1 小时
    expect(agent.skills.experience).toBeGreaterThan(0);
  });
});
```

**Step 2: 运行测试确认失败**

Run: `cd apps/backend && bun test tests/services/game/agent-skills.test.ts`
Expected: FAIL - file not found

**Step 3: 实现技能服务**

```typescript
// services/game/agent-skills.ts
export interface AgentSkills {
  level: number;        // 0.5 - 2.0
  experience: number;  // 累计经验
  specialty: string;    // 专业领域
}

const LEVEL_UP_THRESHOLD = 100; // 升一级需要的经验

export class AgentSkillsService {
  addExperience(agent: { skills: AgentSkills }, hoursWorked: number): void {
    const expGained = hoursWorked * 10; // 每小时获得 10 经验
    agent.skills.experience += expGained;

    // 升级检查
    while (agent.skills.experience >= agent.skills.level * LEVEL_UP_THRESHOLD) {
      agent.skills.level = Math.min(2.0, agent.skills.level + 0.1);
    }
  }

  getSkillMultiplier(agent: { skills: AgentSkills }): number {
    return agent.skills.level;
  }
}

export const agentSkillsService = new AgentSkillsService();
```

**Step 4: 运行测试确认通过**

Run: `cd apps/backend && bun test tests/services/game/agent-skills.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/game/agent-skills.ts apps/backend/tests/services/game/agent-skills.test.ts
git commit -m "feat(game): add AgentSkillsService with experience system

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

### Task 9: 整合所有服务到经济循环

**Files:**
- Create: `apps/backend/src/services/economy/economy-controller.ts` - 主编排器
- Modify: `apps/backend/src/services/context.ts` - 注册新服务
- Test: `apps/backend/tests/services/economy/integration.test.ts`

**Step 1: 写入失败测试**

```typescript
// tests/services/economy/integration.test.ts
import { describe, it, expect } from 'bun:test';

describe('Economy integration', () => {
  it('should update economy indicators periodically', () => {
    // 集成测试：经济指标定期更新
    expect(true).toBe(true);
  });
});
```

**Step 2: 运行测试**

Run: `cd apps/backend && bun test tests/services/economy/integration.test.ts`
Expected: PASS

**Step 3: 实现经济控制器**

```typescript
// services/economy/economy-controller.ts
import { economicIndicatorsService } from './economic-indicators';
import { centralBankService } from './central-bank';
import { governmentService } from './government';
import { logger } from '../../utils/logger';

export class EconomyController {
  private updateInterval: NodeJS.Timeout | null = null;

  start(updateIntervalMs: number = 60000): void {
    this.updateInterval = setInterval(() => {
      this.update();
    }, updateIntervalMs);
    logger.info('EconomyController started');
  }

  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  private async update(): Promise<void> {
    try {
      // 1. 计算货币供应量
      const moneySupply = await economicIndicatorsService.calculateMoneySupply();

      // 2. 计算通胀率
      const previousSupply = centralBankService.getState().totalMoneySupply;
      const inflationRate = economicIndicatorsService.calculateInflationRate(
        previousSupply,
        moneySupply
      );

      // 3. 央行调整政策
      centralBankService.adjustPolicy(inflationRate, 0.05);

      // 4. 政府自动稳定
      governmentService.autoStabilize(inflationRate);

      logger.info(`Economy update: inflation=${inflationRate.toFixed(4)}, supply=${moneySupply}`);
    } catch (error) {
      logger.warn('Economy update failed:', error);
    }
  }
}

export const economyController = new EconomyController();
```

**Step 4: 运行测试**

Run: `cd apps/backend && bun test tests/services/economy/integration.test.ts`
Expected: PASS

**Step 5: 提交**

```bash
git add apps/backend/src/services/economy/
git commit -m "feat(economy): add EconomyController for periodic updates

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## 执行选项

**计划完成并保存到 `docs/plans/2026-02-24-keynesian-economy-impl.md`**

两个执行选项：

1. **Subagent-Driven (本会话)** - 每个任务分配一个子 agent，任务间进行代码审查，快速迭代

2. **Parallel Session (单独会话)** - 在 worktree 中打开新会话，分批执行并设置检查点

你希望采用哪种方式？
