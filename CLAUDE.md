# CLAUDE.md — landing-page-express

落地页管理平台的后端 API 服务，基于 Express + TypeScript + Prisma 构建，数据库为 MariaDB。

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 运行时 | Node.js (ESM, `"type": "module"`) |
| 语言 | TypeScript 7，`strict` 模式，`nodenext` 模块解析 |
| Web 框架 | Express 5 |
| ORM | Prisma 7 + `@prisma/adapter-mariadb` (Driver Adapter) |
| 数据库 | MariaDB / MySQL |
| 认证 | JWT（Access Token 15m + Refresh Token 7d） |
| 密码加密 | bcrypt (10 rounds) |
| 请求校验 | Zod 3 |
| 安全中间件 | helmet、cors、express-rate-limit |
| 日志 | morgan (dev) + 自定义 logger 中间件 |
| 压缩 | compression |
| 开发工具 | tsx watch（热重载）、typescript |

---

## 开发命令

```bash
# 开发模式（热重载）
npm run dev

# 编译 TypeScript
npm run build

# 生产启动（需先 build）
npm start
```

> **注意**：`npm run dev` 是长运行进程，请在终端手动执行。

---

## 环境变量

在项目根目录创建 `.env` 文件：

```env
# 数据库连接（必填）
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=root
DATABASE_PASSWORD=your_password
DATABASE_NAME=landing_page_db

# JWT（不填使用不安全的默认值，仅限开发）
JWT_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d

# 服务器
SERVER_PORT=3000
NODE_ENV=development

# Prisma（prisma.config.ts 读取）
DATABASE_URL=mysql://user:password@localhost:3306/landing_page_db
```

---

## 项目结构

```
landing-page-express/
├── prisma/
│   ├── schema.prisma          # 数据库模型定义
│   └── migrations/            # 迁移文件
├── prisma.config.ts           # Prisma 配置（schema 路径、迁移路径、datasource）
├── src/
│   ├── index.ts               # 应用入口，注册中间件和路由
│   ├── generated/prisma/      # Prisma 生成的客户端（勿手动编辑）
│   ├── prisma/
│   │   └── client.ts          # Prisma 单例（使用 Driver Adapter）
│   ├── routes/                # 路由定义（薄层，仅组装中间件链）
│   ├── controllers/           # 请求/响应处理，调用 Service
│   ├── services/              # 业务逻辑，调用 Repository
│   ├── repositories/          # 数据访问层，封装 Prisma 调用
│   ├── middleware/            # Express 中间件
│   ├── validators/            # Zod schema 定义（兼做类型推导来源）
│   ├── utils/                 # 工具函数（AppError、jwt、response）
│   ├── config/                # 配置模块
│   └── types/
│       └── express.d.ts       # Express Request 扩展（req.user）
└── tsconfig.json
```

---

## 架构模式

项目采用分层架构，依赖方向严格单向：

```
Route → Controller → Service → Repository → Prisma Client
```

- **Route**：只负责注册中间件链（`authenticate`、`validate`、controller handler）。
- **Controller**：解析请求参数，调用 Service，调用 `success()` 返回响应，捕获异常并 `next(err)`。
- **Service**：包含业务规则（权限检查、状态机、唯一性校验），不直接访问数据库。
- **Repository**：封装所有 Prisma 查询，返回 Prisma 类型，不含业务逻辑。

### 响应格式

所有响应使用 `src/utils/response.ts` 的工具函数，统一格式：

```json
{ "code": 200, "message": "success", "data": { ... } }
{ "code": 404, "message": "落地页不存在", "data": null }
```

### 错误处理

- 业务错误：`throw new AppError(statusCode, message)`，由 `errorHandler` 中间件统一捕获。
- 未知错误：`errorHandler` 返回 500，错误详情仅打印到服务器日志。
- 校验错误：`validate()` 中间件根据 Zod 错误类型自动返回 400（结构错误）或 422（格式/业务规则错误）。

---

## API 路由

### 公开路由（无需认证）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/p/:slug` | 访问已发布的落地页 |
| POST | `/p/:slug/submit` | 提交表单（10次/分钟/IP） |
| POST | `/p/:slug/pv` | 上报 PV（30次/分钟/IP） |

### 认证路由

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/auth/register` | 注册 |
| POST | `/auth/login` | 登录，返回 accessToken + refreshToken |
| POST | `/auth/refresh` | 刷新 accessToken |
| POST | `/auth/logout` | 注销（撤销 refreshToken） |

### 用户路由（需认证）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/users/me` | 获取当前用户信息 |
| PUT | `/users/me` | 更新当前用户信息 |
| PUT | `/users/me/password` | 修改密码 |
| GET | `/users/` | 用户列表（legacy） |
| POST | `/users/` | 创建用户（legacy） |

### 落地页路由（需认证）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/pages` | 落地页列表（支持 `?status=` 筛选） |
| POST | `/pages` | 创建落地页（可选 `templateId`） |
| GET | `/pages/:id` | 获取落地页详情 |
| PUT | `/pages/:id` | 更新落地页 |
| DELETE | `/pages/:id` | 删除落地页 |
| POST | `/pages/:id/publish` | 发布（DRAFT → PUBLISHED） |
| POST | `/pages/:id/unpublish` | 取消发布（PUBLISHED → DRAFT） |

### 嵌套子资源路由（需认证，均使用 `mergeParams: true`）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET/POST | `/pages/:pageId/sections` | 章节列表/创建 |
| PUT | `/pages/:pageId/sections/reorder` | 批量排序（必须在 `/:sectionId` 前注册） |
| PUT/DELETE | `/pages/:pageId/sections/:sectionId` | 更新/删除章节 |
| GET | `/pages/:pageId/seo` | 获取 SEO 信息 |
| PUT | `/pages/:pageId/seo` | 更新 SEO 信息（upsert） |
| GET | `/pages/:pageId/leads` | 线索列表（分页） |
| GET | `/pages/:pageId/leads/export` | 导出线索 CSV |
| GET | `/pages/:pageId/stats` | 统计数据 |

### 模板路由（需认证）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/templates` | 模板列表 |
| GET | `/templates/:id` | 模板详情 |

---

## 数据库模型（Prisma Schema）

核心模型及关系：

```
User ─── UserRole ─── Role ─── RoleMenu ─── Menu
User ─── RefreshToken
User ─── LandingPage ─── Section
                      ├── SeoMeta (1:1)
                      ├── Lead (1:N)
                      ├── PageStat (1:N)
                      └── (Template 独立表，通过 config JSON 关联)
```

- **LandingPage**：落地页，状态枚举 `DRAFT | PUBLISHED | ARCHIVED`
- **Section**：落地页章节，`config` 为 JSON，`sortOrder` 控制显示顺序
- **SeoMeta**：落地页 SEO 元数据，1:1 关联
- **Lead**：表单提交线索，支持 UTM 参数
- **PageStat**：按天聚合的 PV/UV/表单提交统计，`[landingPageId, date]` 唯一约束
- **Template**：页面模板，`config` 为章节配置 JSON 数组

---

## 中间件

| 文件 | 说明 |
|------|------|
| `authenticate.ts` | 解析 `Authorization: Bearer <token>`，将 `{ userId, roles }` 写入 `req.user` |
| `validate.ts` | 使用 Zod schema 校验 `body / query / params`，校验通过后用 coerced 值替换原始值 |
| `rateLimiter.ts` | 工厂函数，返回 IP 限速中间件，超限抛 `AppError(429)` |
| `errorHandler.ts` | 全局错误处理，`AppError` 返回对应状态码，其他错误返回 500 |
| `logger.ts` | 简单的请求日志（方法 + 路径） |

---

## 关键约定

**TypeScript 导入**：所有本地模块导入使用 `.js` 扩展名（ESM + `nodenext` 要求）：
```typescript
import { AppError } from "../utils/AppError.js";
```

**Prisma 客户端**：使用 Driver Adapter 模式（`@prisma/adapter-mariadb`），生成路径为 `src/generated/prisma/`，不使用默认 `node_modules/.prisma/client`。

**路由参数合并**：嵌套子路由（sections、leads、seo、stats）需要父路由的 `:pageId` 参数，必须设置 `Router({ mergeParams: true })`。

**路由顺序敏感**：固定路径必须在动态路径前注册，例如：
```typescript
router.put("/reorder", ...)      // ← 必须在下面之前
router.put("/:sectionId", ...)
```

**所有权校验**：Service 层通过 `ownerCheck(page.userId, req.user.userId)` 确保资源属于当前用户，违反时抛 `AppError(403)`。

**Prisma 单例**：开发环境通过 `global.prisma` 避免热重载时多次实例化。

---

## Prisma 常用命令

```bash
# 拉取数据库结构到 schema（introspect）
npx prisma db pull

# 推送 schema 变更到数据库（开发用，不生成迁移文件）
npx prisma db push

# 创建并运行迁移
npx prisma migrate dev --name <migration-name>

# 生成 Prisma Client
npx prisma generate

# 打开 Prisma Studio
npx prisma studio
```
