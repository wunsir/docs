# 最小角色权限实施计划（学生端 / 社团端）

日期：2026-03-29

## 1. 路由结论

- `task_type`: `feature`
- `task_class`: `standard`
- `selected_chain`: `superpowers:brainstorming -> superpowers:writing-plans -> manual same-session execution -> manual code review -> superpowers:verification-before-completion`
- `required_gates`:
  - 默认身份必须仍然是学生，学生主流程不能被打断
  - 不引入真实登录、账号体系、后端依赖
  - `/recruiter` 必须受控，且无权限时要清晰可解释
  - 社团管理页只能显示当前 demo 身份可管理的社团数据
  - `npm run build` 必须通过
- `fallback_path`:
  - 如果路由级保护改动过大，则保留 `/recruiter` 路由并在页面内显示明确的无权限提示
  - 如果全局导航耦合过高，则最少只在壳层和页面内隐藏“社团管理”入口，不扩展更多入口
  - 如果时间不足以补 UI 验证，则至少保住纯函数测试和构建验证

说明：

- 按 `feature.standard` 走，但由于本轮约束禁止开 worker 子 agent，执行方式改为主线程同会话手动实施。
- 用户已经明确给出产品结论和推荐方向，本计划直接视为设计已批准，不再发散到完整 auth 设计。

## 2. 角色模型

- 基础身份固定为 `student`
- demo 身份通过本地存储维护，不接真实账号
- 额外权限通过 `adminClubIds` 表示
- 本轮只提供两个 demo 身份：
  - `student-default`: 普通学生，无额外权限
  - `robotics-admin`: 学生身份 + `robotics-lab` 的 `clubAdmin` 权限
- `activeView` 支持：
  - `student`
  - `recruiter`
- 若当前身份没有任何 `adminClubIds`，则 `activeView` 必须被收敛为 `student`

## 3. 文件落点

### 3.1 新增

- `src/features/session/demoSession.ts`
  - 纯函数与存储 helper
  - demo 身份配置
  - session 读写与 sanitize
  - 权限判断 helper
- `src/features/session/demoSession.test.ts`
  - 校验默认 session
  - 校验无权限身份无法保留 recruiter 视角
  - 校验 clubAdmin 权限判断
- `src/features/session/demoSessionContext.tsx`
  - provider / hook
  - 暴露当前身份、当前视角、可管理社团、切换方法

### 3.2 修改

- `src/app/providers.tsx`
  - 将 demo session provider 接到现有 provider 栈
- `src/app/router.tsx`
  - 给 `/recruiter` 增加最小权限保护包装
- `src/app/routes.ts`
  - 为导航项增加权限元信息，支持隐藏社团管理入口
- `src/components/layout/AppShell.tsx`
  - 注入轻量“身份 / 视角切换器”
  - 按权限过滤导航
- `src/pages/HomePage.tsx`
  - 补一条简短 demo 说明，让视角切换入口更可理解
- `src/pages/ApplicationsPage.tsx`
  - 非管理员不再直接给出社团管理跳转
  - 管理员只对可管理社团显示跳转
- `src/pages/ClubDetailPage.tsx`
  - 已报名后的社团管理跳转改成权限感知
- `src/pages/RecruiterPage.tsx`
  - 只展示当前身份可管理的社团
  - 无可管理报名时展示“有权限但当前无数据”的空态
  - 非法 `clubId` 查询参数自动收敛到可管理范围

## 4. 具体执行顺序

1. 先写 `demoSession` 纯函数和测试，固定角色模型与 sanitize 行为。
2. 接入 `DemoSessionProvider` 到应用根部。
3. 在壳层加入轻量 switcher，并按权限过滤导航入口。
4. 为 `/recruiter` 增加 guard，保证无权限访问时有明确提示。
5. 更新 `RecruiterPage`，把可见社团和候选池收窄到 `adminClubIds`。
6. 更新申请页和社团详情页的跳转文案与 CTA，避免把无权限用户直接送去社团管理。
7. 运行测试与构建验证，确保本轮只增加 demo 权限层，不破坏现有学生主流程。

## 5. 失败模式与处理

- 本地存储损坏：
  - 退回默认学生身份 + 学生视角
- 用户手输 `/recruiter`：
  - 显示明确的无权限说明，不表现成空白页或 404
- 用户拥有管理员身份，但请求了不在 `adminClubIds` 里的 `clubId`：
  - 页面自动回落到首个可管理社团，并提示当前范围已收窄
- 当前管理员社团没有任何报名：
  - 仍允许进入社团管理页，但展示“当前无候选人”的可解释空态

## 6. 验证命令

- `npm run test -- demoSession storage`
  - 如果命令匹配范围不稳定，则退回完整 `npm run test`
- `npm run build`

## 7. 回滚说明

- 本轮改动集中在新增 session feature 和页面层条件渲染。
- 若需要回滚，优先移除 provider 接入、router guard 和 sidebar switcher；不会影响现有 matching / applications 存储结构。
