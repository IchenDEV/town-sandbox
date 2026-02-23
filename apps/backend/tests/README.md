# 测试分类文档

## 测试结构

### 服务单元测试 (tests/services/)

每个服务一个测试文件，测试核心业务逻辑。

| 文件 | 描述 | 重要性 |
|------|------|--------|
| economy-service.test.ts | 经济服务：余额、交易、转账 | ⭐⭐⭐ 核心 |
| world-service.test.ts | 世界服务：地点、物品 | ⭐⭐⭐ 核心 |
| models-world.test.ts, models-agent.test.ts, models-message.test.ts | 数据模型（JSON 文件操作） | ⭐⭐⭐ 核心 |
| time-service.test.ts | 时间服务 | ⭐⭐ 重要 |
| time-weather-service.test.ts | 天气服务 | ⭐ 辅助 |
| item-service.test.ts | 物品服务 | ⭐⭐ 重要 |
| location-service-core.test.ts, location-service-export.test.ts | 位置服务 | ⭐⭐ 重要 |
| social-service.test.ts | 社交服务 | ⭐⭐ 重要 |
| stock-service.test.ts | 股票服务 | ⭐⭐ 重要 |
| activity-log-service-core.test.ts, activity-log-service-load.test.ts, activity-log-service-persist.test.ts | 活动日志服务 | ⭐⭐ 重要 |
| communication-service.test.ts | 通信服务 | ⭐⭐ 重要 |
| event-service-core.test.ts, event-service-listeners.test.ts | 事件服务 | ⭐⭐ 重要 |
| work-pow-service.test.ts | 工作 PoW 服务 | ⭐⭐ 重要 |

## 测试原则

1. **每个测试只测一件事** - 不要在一个测试里测多个场景
2. **测试名称要清晰** - `should return balance` 比 `test1` 好
3. **Mock 外部依赖** - 数据库、网络调用应该被 mock
4. **保持测试独立** - 每个测试应该能单独运行

## 运行测试

```bash
# 运行所有服务测试
bun run test

# 运行单个测试文件
bun test tests/services/economy-service.test.ts
```
