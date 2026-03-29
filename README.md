# 社团招新智能匹配平台

一个面向比赛演示的纯前端项目，用来展示“新生侧智能匹配 + 社团侧候选人视图”的双边招新体验。

项目目标不是做社团列表页，而是用一条完整主流程回答 3 个问题：

- 我适合什么社团
- 为什么推荐我去这个社团
- 报名之后，社团侧会如何看到我

## 项目亮点

- 规则引擎先出稳定结论：画像、Top 5 推荐、时间诊断、风险提醒都不依赖 AI 才能跑通。
- 推荐解释可讲清楚：每张推荐卡都展示理由、维度分数、时间承载和注意事项。
- 报名链路闭环：详情页一键报名后，会同步生成“我的申请”和“社团侧候选人”视图。
- AI 正确降级：AI 只增强解释，不参与最终排序；未配置或请求失败时，只影响当前 AI 卡片。
- GitHub Pages 友好：使用 `HashRouter`，配合自动 `base` 配置，静态托管下刷新子路由依然稳定。

## 演示主线

推荐按下面这条路径讲，控制在 3 分钟内：

1. 首页：说明这是“社团招新智能匹配平台”，不是普通社团列表。
2. 智能测评：快速展示兴趣、成长目标、时间偏好和自由补充是如何进入规则引擎的。
3. 用户画像：强调画像由规则结果生成，AI 只是可选增强说明。
4. 推荐结果：展示 Top 5、排序切换、推荐理由、风险提醒和时间诊断。
5. 社团详情：打开一个高分社团，说明为什么适合，并完成一键报名。
6. 我的申请：验证报名记录、匹配分和理由快照已经保留。
7. 社团侧：切换到候选人池，证明双边联动已经闭环。

## 页面结构

- `首页`：项目定位、演示路径、当前画像和热门推荐预览。
- `智能测评`：分步收集兴趣、技能基础、时间投入、成长目标、氛围偏好和自由补充。
- `用户画像`：展示画像标题、标签、雷达图和适合的社团特征。
- `推荐结果`：展示 Top 5 推荐、排序视角、推荐理由、风险提醒和时间诊断。
- `社团详情`：展示社团介绍、活动方式、收益风险和一键报名。
- `我的申请`：展示本地报名记录、匹配分快照和跨页联动结果。
- `社团侧`：展示候选人列表、联系优先级和风险提示。

## AI 说明

当前 AI 采用可选 BYOK 模式：

- 用户在页面中填写 `API Key / Base URL / Model`
- 配置仅保存在浏览器 `localStorage`
- AI 只会增强“用户画像”和“推荐结果”的解释文案
- AI 不会修改最终排序、分数或推荐名单

降级策略：

- 未开启 AI：直接展示规则版画像和规则版推荐
- 缺少 Key / Base URL / Model：AI 卡片提示补全配置，不影响主流程
- 请求失败、超时、CORS 拦截：只有当前 AI 卡片进入错误态，页面其他部分继续可用

## 本地运行

```bash
npm install
npm run dev
```

默认开发地址通常为 `http://localhost:5173`。

## 测试与构建

```bash
npm test
npm run build
```

`build` 会先做 TypeScript 检查，再执行 Vite 构建。

## GitHub Pages 部署

项目已配置 GitHub Actions 自动部署到 Pages：

- 路由模式：`HashRouter`
- 构建工具：`Vite`
- `base` 来源：
  - 本地未设置环境变量时默认使用 `/`
  - GitHub Actions 中通过 `VITE_PUBLIC_BASE_PATH=/${{ github.event.repository.name }}/` 自动注入

相关文件：

- `vite.config.ts`
- `.github/workflows/deploy.yml`

部署要求：

- 仓库启用 GitHub Pages
- 默认分支为 `main`
- 推送到 `main` 后触发构建与部署

部署后的访问地址格式：

- `https://<你的 GitHub 用户名>.github.io/<仓库名>/#/`
- 例如仓库名为 `docs` 时，首页路径会是 `.../docs/#/`

这样做的原因是：

- GitHub Pages 只负责静态文件托管
- 项目使用 `HashRouter`，所以子路由刷新时不会向服务器请求不存在的真实路径
- `vite.config.ts` 会在 Pages 环境自动使用仓库名作为 `base`

## 数据与状态

- 社团数据、问卷蓝图：本地静态 mock 数据
- 推荐逻辑：纯前端规则引擎
- 测评状态、AI 设置、报名记录：浏览器 `localStorage`
- 社团侧候选人：由报名记录实时派生，不依赖后端

当前会用到的本地存储键：

- `club-match-platform.matching-session`
- `club-match-platform.applications`
- `club-match-platform.ai-settings`

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Vitest

## 目录概览

- `src/app`：应用入口、路由与 provider
- `src/pages`：页面级视图
- `src/components`：布局、卡片、图表和 AI 组件
- `src/data`：社团数据与问卷蓝图
- `src/features/matching`：画像构建、规则匹配、解释文案、匹配状态
- `src/features/applications`：报名存储与社团侧候选人派生
- `src/features/ai`：AI client、prompt 和结果解析
- `src/features/settings`：AI 设置与本地持久化
- `src/styles`：全局样式和主题变量

## 当前边界

为了保证比赛演示稳定，当前明确不做：

- 真实登录注册
- 真实数据库
- 真实消息通知
- 让大模型直接控制最终排序

如果后续要接外部代理后端，优先替换 `src/features/ai/aiClient.ts` 对应的 client 实现，而不是重写页面。

## 验收清单

- 不配置 AI 也能完成首页 -> 测评 -> 画像 -> 推荐 -> 详情 -> 报名 -> 我的申请 -> 社团侧的完整演示
- `npm test` 通过
- `npm run build` 通过
- GitHub Pages 支持仓库子路径部署
- README 足以帮助评委理解产品主线、AI 边界和演示顺序
