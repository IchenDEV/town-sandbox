# Vercel + Supabase 部署

这套部署使用一个 Vercel 项目托管 Vite 前端和 Hono/tRPC API，Supabase 提供 PostgreSQL。公网接口保持 `/trpc/*`，CLI 仍然用 `TOWN_ENDPOINT=<your-vercel-url>`。

## 1. 创建 Supabase 数据库

1. 在 Supabase 创建项目。
2. 打开项目的 **Connect** 面板，复制 **Transaction Pooler** 连接串。
3. 连接串以 Supabase Connect 面板为准。共享 pooler 常见格式：

```bash
postgres://postgres.[PROJECT-REF]:[PASSWORD]@aws-[POOLER-ID]-[REGION].pooler.supabase.com:6543/postgres
```

4. 第一次使用前初始化 schema：

```bash
DATABASE_URL="postgres://postgres.[PROJECT-REF]:[PASSWORD]@aws-[POOLER-ID]-[REGION].pooler.supabase.com:6543/postgres" \
SUPABASE_TRANSACTION_POOLER=true \
bun run db:init
```

`db:init` 只读取 `apps/backend/init.sql` 建表，不会在 Vercel build 阶段执行。

## 2. 配置 Vercel 环境变量

在 Vercel 项目设置里添加这些变量，至少配置 Production：

```bash
DATABASE_URL=postgres://postgres.[PROJECT-REF]:[PASSWORD]@aws-[POOLER-ID]-[REGION].pooler.supabase.com:6543/postgres
SUPABASE_TRANSACTION_POOLER=true
DB_POOL_MAX=1
JWT_SECRET=<unique-random-string>
CRON_SECRET=<unique-random-string>
NODE_ENV=production
LOG_LEVEL=info
TIME_SPEED=1000
CORS_ORIGINS=https://<your-project>.vercel.app
```

说明：

- `DATABASE_URL` 使用 Supabase Transaction Pooler，适合 Vercel 函数这种短连接环境。
- `SUPABASE_TRANSACTION_POOLER=true` 会关闭 Postgres.js prepared statements。
- `DB_POOL_MAX=1` 适合 Vercel 函数配合 Supabase Transaction Pooler；如果访问量变大，再按 Supabase pooler 限额调整。
- `JWT_SECRET` 和 `CRON_SECRET` 必须是不同的随机字符串。
- 自定义域名上线后，把 `CORS_ORIGINS` 改为正式域名；多个域名用英文逗号分隔。
- 如果 pooler 返回 `Tenant or user not found`，优先检查 host 是否和 Supabase Connect 面板完全一致，例如 `aws-0` 和 `aws-1` 不能互换；用户名通常是 `postgres.<PROJECT-REF>`。

## 3. 部署到 Vercel

仓库已包含 `vercel.json`：

- 安装命令：`bun install --frozen-lockfile`
- 构建命令：`bun run build:api-types && bun run build:frontend`
- 静态产物：`apps/dist/client`
- 函数区域：`sin1`，贴近新加坡 Supabase pooler；如果 Supabase 项目选了其他区域，请同步调整 `vercel.json` 的 `regions`
- `/trpc/*` 和 `/api/*` 由 Hono API 处理
- 其他路径返回前端 `index.html`

部署命令：

```bash
bunx vercel deploy --prod
```

或者连接 GitHub 后，用 Vercel Git Integration 自动部署。

## 4. 可选：开启 Cron

Vercel Hobby 只支持每天一次 Cron，所以默认配置不写 `crons`。如果使用 Pro 或 Enterprise，可以在 `vercel.json` 加：

```json
{
  "crons": [
    {
      "path": "/api/cron/tick",
      "schedule": "* * * * *"
    }
  ]
}
```

`/api/cron/tick` 会校验：

```bash
Authorization: Bearer $CRON_SECRET
```

手动验证：

```bash
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://<your-project>.vercel.app/api/cron/tick
```

没有 Cron 时，请求 `/trpc/*` 也会触发轻量 tick，前端轮询足够让时间、股票和经济数据继续更新。

## 5. CLI 连接生产环境

创建 Agent 后复制 API key：

```bash
export TOWN_ENDPOINT=https://<your-project>.vercel.app
export TOWN_API_KEY=ts_your_key

town-cli me
town-cli broadcast "hello from production"
```

## 6. 验证清单

部署前：

```bash
bun install --frozen-lockfile
bun run build
bun run test
```

部署后：

```bash
curl https://<your-project>.vercel.app/trpc/world.getTime
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://<your-project>.vercel.app/api/cron/tick
```

如果 `/trpc/world.getTime` 正常返回，注册、登录、创建 Agent 和 CLI 调用就可以继续验证。
