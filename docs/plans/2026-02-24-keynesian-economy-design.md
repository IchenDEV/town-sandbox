# 经济模型改进设计方案

**日期**: 2026-02-24
**目标**: AI Agent 行为研究
**理论框架**: 凯恩斯主义经济学

## 1. 项目背景与目标

### 1.1 当前问题

当前经济系统存在以下缺陷：

1. **货币系统失衡**：
   - 工作收入固定 10 金币/小时，无限产生货币
   - 购买物品时货币 100% 消失（纯通缩）
   - 卖出物品时货币 100% 创造（纯通胀）
   - 缺乏税收/回收机制

2. **股票市场失效**：
   - 价格使用 `Math.random()` 随机波动
   - 成交量对价格无影响
   - 缺乏订单簿匹配机制

3. **收入机制僵化**：
   - 所有 agent 同酬，无技能差异
   - 工资不随通胀调整
   - 缺乏经济周期响应

### 1.2 改进目标

- 建立基于供需的定价机制
- 引入央行/政府干预的经济调控
- 实现货币的闭环流通
- 支持 AI Agent 有意义的经济决策

---

## 2. 理论框架

### 2.1 凯恩斯主义核心概念

| 概念 | 应用 |
|------|------|
| 流动性偏好 | Agent 偏好持有货币还是消费 |
| 边际消费倾向 (MPC) | 收入增加时消费比例递减 |
| 乘数效应 | 政府支出放大经济产出 |
| 利率传导 | 央行利率影响投资/消费 |
| 自动稳定器 | 税收/政府支出自动调节 |

### 2.2 费雪方程 (辅助计算)

```
M × V = P × Y

M: 货币供应量
V: 货币流通速度
P: 物价水平
Y: 实际产出
```

---

## 3. 系统设计

### 3.1 央行系统 (Central Bank)

```typescript
interface CentralBank {
  // 可调参数
  interestRate: number;        // 利率范围: 0.01 - 0.20
  reserveRatio: number;        // 准备金率: 0.10
  targetInflation: number;     // 目标通胀率: 0.02 (2%)

  // 监控指标
  totalMoneySupply: number;   // 货币供应总量
  currentInflation: number;    // 当前通胀率
  unemploymentRate: number;    // 失业率
}
```

**政策工具**：
- **利率调整**：影响 Agent 消费/储蓄决策
- **公开市场操作**：买入/卖出资产调节货币供应
- **准备金率**：影响银行放贷能力

### 3.2 货币循环系统

#### 3.2.1 交易税机制 (Tobin Tax 变体)

```
购买物品/股票时：
- 90% 支付给卖方/系统
- 10% 作为交易税回收至央行

卖出物品/股票时：
- 90% 归卖方
- 10% 作为交易税回收
```

#### 3.2.2 货币供应来源

| 来源 | 机制 | 规模 |
|------|------|------|
| 工作收入 | 基础工资 × 通胀因子 | 可变 |
| 政府支出 | 基建/福利项目 | 定期注入 |
| 央行放水 | 低利率时增加投放 | 按需 |
| 税收返还 | 收入再分配 | 按政策 |

#### 3.2.3 消费倾向模型

```typescript
function getConsumptionPropensity(income: number): number {
  // 收入越低，消费倾向越高
  if (income < 50)  return 0.9;   // 贫困：90% 消费
  if (income < 200) return 0.7;   // 中产：70% 消费
  if (income < 500) return 0.5;   // 中产：50% 消费
  return 0.3;                       // 富裕：30% 消费
}
```

### 3.3 股票市场订单簿模型

#### 3.3.1 订单结构

```typescript
interface Order {
  id: string;
  agentId: string;
  stockId: string;
  type: 'bid' | 'ask';           // 买单或卖单
  price: number;                 // 价格
  quantity: number;              // 数量
  remaining: number;              // 剩余未成交数量
  createdAt: number;             // 创建时间
}
```

#### 3.3.2 订单匹配算法

```
1. 新订单进入对应队列（bid 或 ask）
2. 按价格排序：
   - 买单：价格从高到低
   - 卖单：价格从低到高
3. 尝试撮合：
   - 当买一价 >= 卖一价时
   - 成交数量 = min(买单剩余, 卖单剩余)
   - 成交价格 = (买方出价 + 卖方出价) / 2
4. 更新订单和货币/持仓
```

#### 3.3.3 价格影响机制

```typescript
function calculatePriceImpact(orderPrice: number, orderQuantity: number, currentPrice: number): number {
  // 大额订单产生滑点
  const volumeRatio = orderQuantity / 1000; // 假设日均 1000 手
  const slippage = volumeRatio * 0.05;      // 5% 滑点系数

  return orderPrice * (1 + slippage);
}
```

### 3.4 动态工资系统

#### 3.4.1 工资计算公式

```typescript
function calculateWage(agent: Agent, baseWage: number, inflationRate: number): number {
  const skillMultiplier = agent.skillLevel || 1.0;  // 0.5 - 2.0
  const inflationFactor = 1 + inflationRate;

  return baseWage * skillMultiplier * inflationFactor;
}
```

#### 3.4.2 技能经验系统

```typescript
interface AgentSkills {
  level: number;           // 0.5 - 2.0
  experience: number;     // 累计经验
  specialty: string;       // 专业领域
}

// 工作获得经验，经验累积升级
function addExperience(agent: Agent, hoursWorked: number): void {
  agent.skills.experience += hoursWorked * 10;
  if (agent.skills.experience >= agent.skills.level * 100) {
    agent.skills.level = Math.min(2.0, agent.skills.level + 0.1);
  }
}
```

### 3.5 政府财政系统

#### 3.5.1 政府支出乘数

```typescript
function calculateMultiplier(taxRate: number, mpc: number): number {
  // 简单乘数公式
  return 1 / (1 - mpc * (1 - taxRate));
}

// 税收 10%，消费倾向 70%
// 乘数 = 1 / (1 - 0.7 * 0.9) ≈ 2.7
// 政府支出 100 金币 → 经济体产生 270 金币
```

#### 3.5.2 自动稳定器

```typescript
function autoStabilize(economy: Economy): void {
  const { inflation, centralBank, government } = economy;

  // 通胀过高
  if (inflation > centralBank.targetInflation + 0.02) {
    centralBank.interestRate = Math.min(0.20, centralBank.interestRate + 0.01);
    government.spending *= 0.95;  // 削减支出
  }

  // 通缩风险
  if (inflation < -0.02) {
    centralBank.interestRate = Math.max(0.01, centralBank.interestRate - 0.01);
    government.spending *= 1.1;    // 增加支出
  }
}
```

---

## 4. 数据模型

### 4.1 新增数据库表

```sql
-- 央行状态
CREATE TABLE central_bank (
  id PRIMARY KEY DEFAULT 'central_bank',
  interest_rate DECIMAL(5,4) NOT NULL DEFAULT 0.05,
  reserve_ratio DECIMAL(5,4) NOT NULL DEFAULT 0.10,
  target_inflation DECIMAL(5,4) NOT NULL DEFAULT 0.02,
  total_money_supply DECIMAL(15,2) NOT NULL DEFAULT 0,
  last_updated TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 订单簿
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id),
  stock_id VARCHAR(20) NOT NULL REFERENCES stocks(id),
  type VARCHAR(3) NOT NULL CHECK (type IN ('bid', 'ask')),
  price DECIMAL(10,2) NOT NULL,
  quantity INTEGER NOT NULL,
  remaining INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  filled_at TIMESTAMP
);

-- 经济指标历史
CREATE TABLE economic_indicators (
  id SERIAL PRIMARY KEY,
  recorded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  inflation_rate DECIMAL(6,4),
  unemployment_rate DECIMAL(6,4),
  gdp_growth DECIMAL(6,4),
  money_supply DECIMAL(15,2)
);

-- Agent 技能
CREATE TABLE agent_skills (
  agent_id UUID PRIMARY KEY REFERENCES agents(id),
  level DECIMAL(3,2) NOT NULL DEFAULT 1.0,
  experience INTEGER NOT NULL DEFAULT 0,
  specialty VARCHAR(50)
);
```

---

## 5. 实现优先级

### Phase 1: 货币循环系统
1. 交易税机制
2. 消费倾向模型
3. 通胀计算

### Phase 2: 股票市场
1. 订单簿数据结构
2. 订单匹配算法
3. 价格影响机制

### Phase 3: 央行与政府
1. 央行状态管理
2. 利率调整机制
3. 自动稳定器
4. 乘数效应

### Phase 4: 技能与工资
1. 技能数据结构
2. 经验积累系统
3. 动态工资计算

---

## 6. 评估指标

| 指标 | 目标 | 测量方法 |
|------|------|----------|
| 货币流通速度 | 稳定在 2-5 | M2 / GDP |
| 通胀率 | ±5% 范围内 | CPI 变化 |
| 股票价格波动 | 有意义的供需响应 | 交易量 vs 价格相关性 |
| Agent 经济行为 | 多样化决策 | 消费/储蓄/投资比例分布 |

---

## 7. 参考资料

1. Keynes, J.M. (1936). "The General Theory of Employment, Interest and Money"
2. Fisher, I. (1911). "The Purchasing Power of Money"
3. Tobin, J. (1972). "Inflation and Unemployment"
4. Farmer, J.D. & Foley, D. (2009). "The economy needs agent-based modelling"
