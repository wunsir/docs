# 社团招新智能匹配平台实施计划（魔搭部署版）

日期：2026-03-29

## 1. 路由结论

- `task_type`: `feature`
- `task_class`: `standard`
- `selected_chain`: `superpowers:brainstorming -> superpowers:writing-plans -> superpowers:subagent-driven-development -> superpowers:requesting-code-review -> superpowers:verification-before-completion`
- `required_gates`:
  - 冻结 MVP++ 范围，不新增重后端、登录、数据库
  - 平台默认必须在无大模型 Key 的情况下可运行
  - 所有 AI 功能必须可降级，不阻塞主链路
  - 最终交付必须满足本地运行、构建验证、魔搭入口适配
- `fallback_path`:
  - 若大模型不可用，保留规则匹配、固定推荐理由模板、完整报名流程
  - 若魔搭不支持当前运行方式，优先回退到 `app.py` 单入口的纯 Python/Gradio 运行模式

## 2. 决策冻结

### 2.1 产品定位

做一个可演示、可部署、可解释的 `社团招新智能匹配平台 + AI 社团顾问`，核心不是展示社团列表，而是帮助新生在入学早期快速找到：

- 适合自己的社团
- 能坚持参与的社团
- 对成长目标更有帮助的社团

### 2.2 演示主线

评测演示固定走这条路径：

1. 进入首页，说明平台价值
2. 完成智能测评
3. 查看 `用户画像 + Top 5 推荐`
4. 查看单个社团详情与推荐原因
5. 一键报名
6. 在社团侧查看候选人列表和优先联系顺序

### 2.3 明确不做

- 不做真实登录注册
- 不做数据库和持久化后端
- 不做复杂权限模型
- 不做真实消息通知
- 不做让大模型直接控制最终排序的黑盒逻辑

## 3. 技术路线

## 3.1 选型结论

为适配魔搭平台，选择 `Python + Gradio Blocks + modelscope-studio 风格组件/自定义 CSS` 的平台友好实现。

原因：

- 魔搭公开材料和示例对 `app.py`、`Gradio/Streamlit`、静态 `index.html` 有明确支持信号
- 大模型 Key 可以放在服务端环境变量中，不暴露给浏览器
- 6 小时内开发和部署风险低于 `Next.js SSR`
- 无需依赖 Node 运行时是否被平台一等支持

## 3.2 运行形态

- 单入口：`app.py`
- UI：`Gradio Blocks`
- 业务逻辑：纯 Python 模块
- 图表：`plotly`
- 数据：本地 `JSON`
- AI：可选 OpenAI 兼容接口或阿里云/百炼兼容接口

## 3.3 AI 策略

采用双引擎：

- 基础引擎：规则打分 + 模板解释，始终可用
- AI 增强引擎：在配置了 Key 后启用

AI 只负责：

- 解析用户自由文本偏好
- 生成更自然的画像文案
- 生成推荐理由、注意事项、追问建议

AI 不负责：

- 直接决定最终排序
- 决定报名通过与否
- 代替主链路的业务逻辑

## 4. 目标目录结构

```text
E:\Programming\meituan\
  app.py
  requirements.txt
  README.md
  .env.example
  data\
    clubs.json
    questionnaire.json
  src\
    config.py
    models.py
    mock_data.py
    services\
      profiler.py
      matcher.py
      explainer.py
      ai_client.py
    ui\
      theme.py
      components.py
      pages.py
      state.py
  tests\
    test_matcher.py
    test_profiler.py
  assets\
    hero-banner.png
    empty-state.svg
  docs\
    plans\
      2026-03-29-club-match-platform-modelscope-plan.md
```

## 5. 功能范围

## 5.1 必做

- 首页
- 智能测评页
- 用户画像页
- 推荐结果页
- 社团详情页
- 一键报名页
- 社团侧候选人列表页
- 规则匹配引擎
- 推荐理由和风险提示
- 本地报名状态保存

## 5.2 强加分项

- 自由文本输入：`再说一句你的偏好`
- AI 深度分析开关
- 时间冲突诊断
- 雷达图或标签图谱
- 候选人排序依据展示

## 5.3 可放弃项

- 对话式 AI 顾问连续聊天
- 多社团筛选器矩阵
- 多角色复杂切换
- 真实表单回传和邮件通知

## 6. 数据模型

## 6.1 新生问卷字段

- 兴趣标签：如摄影、舞蹈、公益、编程、主持、写作
- 技能基础：零基础/入门/熟练
- 每周可投入时间：1-2 小时、3-5 小时、5 小时以上
- 期望收获：交友、技能提升、比赛经历、简历加分、放松娱乐
- 性格偏好：外向表达、稳定协作、幕后执行、组织管理
- 活动时段偏好：工作日晚、周末、机动
- 自由文本：可选

## 6.2 社团数据字段

- `id`
- `name`
- `category`
- `description`
- `tags`
- `required_commitment`
- `activity_slots`
- `growth_values`
- `vibe`
- `recruit_status`
- `hero_reason_templates`
- `risk_templates`

## 7. 匹配算法

## 7.1 基础打分

- 兴趣标签重合：40%
- 时间匹配：20%
- 技能匹配：10%
- 成长目标匹配：15%
- 性格/氛围匹配：15%

最终输出：

- `score`
- `matched_reasons`
- `warnings`
- `fit_dimensions`

## 7.2 画像生成

先基于问卷映射为 4 个维度分：

- 社交驱动
- 创造表达
- 组织管理
- 专业成长

再映射成 4 到 6 个可读画像标签，例如：

- 探索型创作者
- 组织型行动派
- 稳定型协作者
- 舞台型表达者

## 7.3 时间冲突诊断

对每个社团额外计算：

- `fit`
- `partial_conflict`
- `high_conflict`

推荐页需要明确展示：

- 高匹配且时间友好
- 高匹配但时间有冲突

## 8. 页面设计

## 8.1 首页

- 大标题：帮新生更快找到有归属感的社团
- 两个入口：`开始智能匹配`、`先看看热门社团`
- 展示 3 个价值点：省时间、可解释、低门槛报名

## 8.2 智能测评页

- 用分步卡片，不做长表单
- 每步只问 1 到 2 个问题
- 底部展示进度条
- 最后一步加入自由文本输入

## 8.3 用户画像页

- 显示画像标题
- 显示关键词标签
- 显示 4 维雷达图
- 显示一句“你更适合怎样的社团”

## 8.4 推荐结果页

- Top 5 卡片
- 每张卡显示匹配分、推荐原因、注意事项、活动时段
- 支持切换：`最适合`、`最能成长`、`最省时间`

## 8.5 社团详情页

- 社团介绍
- 典型活动
- 成员特征
- 时间投入
- 适合什么样的新生
- 一键报名

## 8.6 社团侧候选人页

- 候选人列表
- 匹配分
- 推荐标签
- 联系优先级建议

## 9. 子 Agent 执行策略

按 `subagent-driven-development` 执行，但不在同一分支并行写同一代码面。

### 9.1 允许并行的探索任务

- `Explorer A`：收敛 mock 数据和问卷结构
- `Explorer B`：收敛魔搭部署与依赖清单
- `Explorer C`：收敛视觉主题和页面层级

### 9.2 串行实现任务

1. `Worker 1`：搭运行骨架和目录结构
2. `Worker 2`：实现匹配引擎和画像生成
3. `Worker 3`：实现前台主流程 UI
4. `Worker 4`：实现 AI 增强与降级
5. `Worker 5`：实现社团侧候选人页和收尾

每个实现任务结束后必须过两道 gate：

- 规格符合性检查
- 代码质量检查

## 10. 六小时执行计划

## 10.1 第 1 小时：骨架与主题

目标：

- 建立 Python 虚拟环境
- 写 `requirements.txt`
- 搭建 `app.py` 和 `src/ui/*`
- 确定配色、字体、卡片风格、页面骨架

完成证据：

- `python app.py` 可启动
- 首页和测评页骨架可见

## 10.2 第 2 小时：数据与规则引擎

目标：

- 完成 `data/clubs.json`
- 完成 `data/questionnaire.json`
- 完成 `src/services/profiler.py`
- 完成 `src/services/matcher.py`

完成证据：

- 单元测试通过
- 输入固定问卷可稳定得到 Top 5 结果

## 10.3 第 3 小时：主流程可跑通

目标：

- 接通测评 -> 画像 -> 推荐 -> 详情 -> 报名
- 完成本地状态保存

完成证据：

- 手工走通完整新生端流程

## 10.4 第 4 小时：AI 增强层

目标：

- 完成 `src/services/ai_client.py`
- 完成 AI 可选开关
- 完成无 Key 降级逻辑

完成证据：

- 配置 Key 时可生成增强解释
- 不配置 Key 时不报错，仍能完成主流程

## 10.5 第 5 小时：社团侧与视觉打磨

目标：

- 完成候选人列表页
- 完成雷达图、标签图谱、空状态
- 调整移动端和演示状态

完成证据：

- 新增报名后，候选人页能看到记录和优先级

## 10.6 第 6 小时：验收与部署包装

目标：

- 完成 `README.md`
- 完成 `.env.example`
- 跑完整测试
- 校验魔搭部署入口

完成证据：

- 本地运行通过
- 测试通过
- 依赖安装成功
- 部署文件齐备

## 11. 需要写的关键文件

### 11.1 应用入口

- `app.py`
  - 初始化 Gradio Blocks
  - 注册页面和事件
  - 管理全局状态

### 11.2 业务模块

- `src/services/profiler.py`
  - 问卷答案 -> 画像维度
- `src/services/matcher.py`
  - 用户画像 -> 社团排序
- `src/services/explainer.py`
  - 规则结果 -> 可读解释
- `src/services/ai_client.py`
  - AI 接口调用与异常兜底

### 11.3 UI 模块

- `src/ui/theme.py`
  - 颜色、阴影、圆角、排版
- `src/ui/components.py`
  - 卡片、标签、步骤条、结果块
- `src/ui/pages.py`
  - 首页、测评页、画像页、推荐页、详情页、社团侧页

### 11.4 测试模块

- `tests/test_matcher.py`
  - 结果排序与分数边界
- `tests/test_profiler.py`
  - 画像映射规则

## 12. 依赖建议

建议依赖：

- `gradio`
- `plotly`
- `pydantic`
- `python-dotenv`
- `pytest`
- `httpx`

若接 OpenAI 兼容接口：

- `openai`

## 13. 验证命令

本地开发：

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

测试：

```powershell
pytest -q
```

基础冒烟：

```powershell
python -c "from src.services.matcher import rank_clubs; print('ok')"
```

## 14. 魔搭部署适配清单

默认目标：

- 入口文件存在：`app.py`
- 依赖文件存在：`requirements.txt`
- 使用环境变量保存大模型 Key
- 无 Key 情况可正常运行
- README 写清启动方式、功能、演示截图

部署前检查：

- 不依赖本地绝对路径
- 不依赖 Node 运行时
- 所有静态资源相对引用
- 启动不需要交互式命令

待官方核验项：

- 若创空间要求显式 `deployspec.entry_file`，将入口指向 `app.py`
- 若平台限定端口或启动命令，按官方卡片文档补充
- 若 `modelscope-studio` 组件有额外约束，按官方示例修正

## 15. 风险与回退

### 15.1 风险

- AI 接口超时或额度问题
- 魔搭运行时对依赖或入口有额外限制
- Gradio UI 视觉效果弱于 React 成品

### 15.2 回退策略

- AI 故障：关闭增强分析，仅保留规则解释
- 图表故障：隐藏雷达图，保留标签解释
- 平台适配受阻：收缩为单页 `app.py` 版，不做复杂切换

## 16. 完成标准

满足以下条件才能宣称完成：

1. 新手端完整走通：首页 -> 测评 -> 画像 -> 推荐 -> 详情 -> 报名
2. 社团侧能看到候选人排序
3. 无大模型 Key 仍可运行
4. 有 Key 时 AI 增强可用且失败可降级
5. `pytest -q` 通过
6. 本地运行无阻塞错误
7. 魔搭部署所需文件齐备

## 17. 参考资料

- 魔搭创空间卡片文档：<https://modelscope.cn/docs/%E5%88%9B%E7%A9%BA%E9%97%B4%E5%8D%A1%E7%89%87>
- 魔搭创空间示例：<https://www.modelscope.cn/studios/studio-demo-station/qwen3-chat-demo>

注：

- 上述计划中关于 `app.py`、静态 `index.html`、`deployspec.entry_file` 的平台支持判断，来自公开文档和示例信号。
- 关于 Node 一等支持、端口规则、启动命令细节，仍应在真正部署前用官方页面再次核验。
