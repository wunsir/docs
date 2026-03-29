# 社团招新智能匹配平台实施计划（前端优先版）

日期：2026-03-29

## 1. 结论

- 当前推荐路线：`GitHub Pages + Vite + React + TypeScript + Tailwind`
- 当前运行形态：纯前端可完整运行
- AI 形态：可选增强，默认采用 `BYOK`（用户自行配置兼容 OpenAI 的 API Key）
- 后续升级路径：接入外部轻后端代理后，将 AI 从 `BYOK` 升级为默认可用

这是当前最适合比赛展示的方案，因为：

- 页面表现力和交互上限高于 `Gradio`
- GitHub Pages 部署稳定、简单、免费
- 主流程可以完全离线于后端存在
- AI 不是硬依赖，不会拖垮交付

## 2. 路由结论

- `task_type`: `feature`
- `task_class`: `standard`
- `selected_chain`: `superpowers:brainstorming -> superpowers:writing-plans -> superpowers:subagent-driven-development -> superpowers:requesting-code-review -> superpowers:verification-before-completion`
- `required_gates`:
  - 主流程必须纯前端可跑通
  - AI 增强必须可开关、可降级
  - GitHub Pages 必须能直接部署
  - 不引入必须依赖服务端的核心功能
- `fallback_path`:
  - 无 API Key：只保留规则推荐和模板解释
  - 有 CORS 或接口限制：关闭浏览器直连 AI，仅保留前端主链路
  - 后续若要开箱即用 AI：新增外部代理后端，不重做前端架构

## 3. 产品定位

做一个 `社团招新智能匹配平台 + AI 社团顾问`。

目标不是做社团列表浏览器，而是帮助新生在入学早期快速找到：

- 更适合自己的社团
- 更容易坚持参加的社团
- 更符合成长目标的社团

## 4. 演示主线

演示固定走这条路径：

1. 进入首页
2. 开始智能测评
3. 生成用户画像
4. 查看 Top 5 推荐
5. 进入社团详情
6. 一键报名
7. 查看“我的申请”
8. 切换到社团侧查看候选人列表

## 5. 范围冻结

## 5.1 必做

- 首页
- 智能测评页
- 用户画像页
- 推荐结果页
- 社团详情页
- 我的申请页
- 社团侧候选人页
- 规则匹配引擎
- 推荐理由与注意事项
- 本地持久化

## 5.2 强加分项

- 自由文本偏好输入
- AI 深度分析开关
- 时间冲突诊断
- 雷达图/标签图谱
- 多维排序切换：最适合 / 最能成长 / 最省时间

## 5.3 明确不做

- 真实登录注册
- 真实数据库
- 实时消息通知
- 多角色权限系统
- 让大模型直接控制最终排序

## 6. 技术架构

## 6.1 当前阶段

- 构建工具：`Vite`
- 框架：`React 18 + TypeScript`
- 路由：`react-router-dom`
- 路由模式：`HashRouter`
- 样式：`Tailwind CSS`
- 图表：`Recharts`
- 状态：`React Context + useReducer` 或轻量本地状态
- 数据持久化：`localStorage`
- 发布：`GitHub Pages`

选择 `HashRouter` 的原因：

- GitHub Pages 是静态托管
- 不需要额外 404 fallback 技巧
- 可避免刷新子路由时直接 404

## 6.2 AI 架构

当前采用双层：

- 基础层：前端规则匹配引擎，始终可用
- 增强层：浏览器端可选 AI 分析

增强层当前支持两种工作方式：

### 方式 A：BYOK

用户在页面中手动输入兼容 OpenAI 的 Key 与 Base URL。

特点：

- 不需要后端
- 适合 GitHub Pages
- 风险是浏览器直连接口可能受 CORS 限制

### 方式 B：后续升级到外部代理

增加独立轻后端，前端改调自己的 `/ai/*` 代理接口。

特点：

- 不暴露平台方的 API Key
- AI 可默认开启
- 需要额外部署一个轻服务

## 6.3 后续外部后端建议

后续可挂接任一轻后端：

- Cloudflare Workers
- Vercel Functions
- Netlify Functions
- Render Web Service
- ModelScope 可运行服务

后端职责只保留：

- 代理 AI 请求
- 管理服务端密钥
- 做超时、错误和限流兜底

后端不承担：

- 核心推荐排序
- 用户系统
- 业务数据库

## 7. 页面结构

## 7.1 首页

目的：

- 快速传达平台价值
- 引导进入智能匹配

内容：

- Hero 区
- 价值点介绍
- 热门社团预览
- 开始测评按钮

## 7.2 智能测评页

目的：

- 收集用户结构化偏好

问题维度：

- 兴趣标签
- 技能基础
- 每周可投入时间
- 期望收获
- 性格偏好
- 活动时段偏好
- 自由文本补充

形式：

- 分步卡片式问答
- 进度条
- 上一步 / 下一步

## 7.3 用户画像页

目的：

- 让结果更像“AI 理解你”，而不是冷冰冰打分

展示：

- 画像名称
- 关键词标签
- 维度雷达图
- 一句话画像总结

## 7.4 推荐结果页

目的：

- 展示 Top 5 匹配结果

每个卡片包含：

- 匹配分
- 推荐理由
- 注意事项
- 时间投入提示
- 查看详情按钮

支持排序切换：

- 最适合
- 最能成长
- 最省时间

## 7.5 社团详情页

内容：

- 社团介绍
- 活动风格
- 典型活动
- 时间投入
- 成员画像
- 适合人群
- 一键报名

## 7.6 我的申请页

内容：

- 已报名社团列表
- 报名时间
- 匹配分
- 报名原因摘要

## 7.7 社团侧候选人页

内容：

- 候选人列表
- 匹配分
- 用户标签
- 推荐联系优先级

这个页面是为了支撑“双边匹配”的产品叙事。

## 8. 数据模型

## 8.1 社团数据

建议使用 `src/data/clubs.ts` 或 `src/data/clubs.json`，字段包括：

- `id`
- `name`
- `category`
- `slogan`
- `description`
- `tags`
- `skillLevel`
- `commitmentLevel`
- `activitySlots`
- `growthGoals`
- `vibe`
- `status`
- `benefits`
- `risks`

建议至少做 8 个社团，覆盖：

- 文艺类
- 体育类
- 技术类
- 志愿公益类
- 学生组织类
- 媒体传播类
- 辩论表达类
- 创业实践类

## 8.2 用户测评数据

建议使用 `src/data/questionnaire.ts`，字段包括：

- `interests`
- `skillLevel`
- `weeklyHours`
- `goals`
- `personality`
- `timePreference`
- `freeText`

## 9. 推荐算法

## 9.1 基础评分权重

- 兴趣标签匹配：40%
- 时间匹配：20%
- 成长目标匹配：15%
- 性格/社团氛围匹配：15%
- 技能基础匹配：10%

## 9.2 输出结构

每条推荐结果输出：

- `score`
- `matchLevel`
- `reasons`
- `warnings`
- `growthHighlights`
- `timeFit`

## 9.3 时间冲突诊断

需要单独计算：

- 高适配且无冲突
- 高适配但轻度冲突
- 高适配但重度冲突

## 10. AI 设计

## 10.1 当前阶段的 AI 能力

AI 只用于增强以下部分：

- 自由文本理解
- 用户画像润色
- 推荐理由润色
- 问答式建议

AI 不控制：

- 最终排序
- 报名资格
- 社团推荐的硬逻辑

## 10.2 BYOK 交互设计

前端提供：

- `AI 设置` 面板
- `API Key`
- `Base URL`
- `Model`
- `开启 AI 深度分析` 开关

行为要求：

- 配置仅保存在本地浏览器
- 页面上明确提示“不会上传到仓库”
- 若未配置，则自动切到规则版结果

## 10.3 后续代理升级接口

前端从一开始就抽象一个 `aiClient`。

当前实现：

- `browserAiClient`

后续可替换为：

- `proxyAiClient`

这样后面加外部后端时，只需替换调用层，不需要重写页面。

## 11. 建议目录结构

```text
E:\Programming\meituan\
  package.json
  vite.config.ts
  tsconfig.json
  index.html
  README.md
  .env.example
  public\
  src\
    main.tsx
    app\
      router.tsx
      providers.tsx
    pages\
      HomePage.tsx
      QuizPage.tsx
      PersonaPage.tsx
      MatchesPage.tsx
      ClubDetailPage.tsx
      ApplicationsPage.tsx
      RecruiterPage.tsx
    components\
      layout\
      cards\
      charts\
      quiz\
      ai\
    data\
      clubs.ts
      questionnaire.ts
    features\
      matching\
        matcher.ts
        profiler.ts
        explainers.ts
        types.ts
      applications\
        storage.ts
      ai\
        aiClient.ts
        browserAiClient.ts
        prompts.ts
        types.ts
      settings\
        aiSettingsStorage.ts
    hooks\
    styles\
      globals.css
      theme.css
    utils\
  docs\
    plans\
      2026-03-29-club-match-platform-frontend-plan.md
```

## 12. GitHub Pages 部署策略

## 12.1 发布要求

- 打包后输出纯静态文件
- 使用 `HashRouter`
- 配置 `base` 以适配仓库名路径
- 使用 GitHub Actions 自动部署到 Pages

## 12.2 验收标准

- 首页可访问
- 测评和推荐主流程可走通
- 刷新后路由不报错
- 本地存储有效

## 13. 六小时执行顺序

## 13.1 第 1 小时

- 初始化 `Vite + React + TS`
- 接入 Tailwind
- 配置路由、主题、基础布局
- 出首页和测评页骨架

## 13.2 第 2 小时

- 写社团 mock 数据
- 写问卷数据
- 写 matcher / profiler
- 补纯函数测试

## 13.3 第 3 小时

- 接通测评 -> 画像 -> 推荐结果主链路
- 做推荐卡片和详情页

## 13.4 第 4 小时

- 实现报名流程
- 实现我的申请页
- 实现社团侧候选人页

## 13.5 第 5 小时

- 做 AI 设置面板
- 实现浏览器端 `browserAiClient`
- 接通 AI 深度分析的可选增强
- 做失败降级

## 13.6 第 6 小时

- 全站视觉打磨
- 响应式修正
- GitHub Pages 部署配置
- README、演示脚本、自测

## 14. 风险与控制

## 14.1 主要风险

- 浏览器直连模型服务时出现 CORS 限制
- 用户不愿意填写自己的 Key
- AI 响应慢，影响体验

## 14.2 控制策略

- 永远先展示规则匹配结果
- AI 分析异步加载，不阻塞主页面
- AI 区块可折叠、可单独失败
- 在 README 中写清楚：AI 是增强项，不影响主流程

## 15. 后续外部后端升级计划

当需要默认启用 AI 时，新增一个轻后端项目即可。

推荐职责：

- `POST /api/analyze-profile`
- `POST /api/explain-matches`
- `POST /api/chat`

前端不需要调整页面结构，只需：

- 将 `aiClient` 从浏览器实现切换为代理实现
- 增加环境区分和接口地址配置

## 16. 完成标准

只有满足以下条件，才算前端方案完成：

1. 不配置 AI 也能完整演示
2. GitHub Pages 可直接部署
3. 页面观感明显高于普通课程作业
4. 推荐结果有可解释性
5. 报名链路完整
6. 后续接代理后端时，不需要重构页面
