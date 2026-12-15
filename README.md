# dsh-enhance-prompt

DeepSeek Harness Web UI 的「提示词增强」插件：在输入框底部的右侧控制区（模型选择器与发送按钮左侧）显示一个 ✦ 按钮。只有输入框里有草稿时才会出现；点击后，插件会结合当前会话的上下文、使用所选模型把草稿改写为更清晰、更有效的提示词，并原地替换输入框中的内容。改写的力度、使用的模型和额外规则都可以在「设置 → 提示词增强」里调整。

## 功能

- 仅在输入框有内容时显示，草稿为空时自动隐藏。
- 结合当前会话最近的消息作为上下文；保持草稿原意，不改写其中的代码、命令与专有名词。
- 生成期间显示加载动画；如果草稿在生成过程中被修改，则放弃回填，避免覆盖你的输入。
- 失败时在按钮上方显示简短错误提示（如网络错误、空结果、无可用模型）。
- 界面文案支持 8 种语言（de/en/es/fr/ja/pt/ru/zh），跟随 DSH 界面语言。
- 独立的「提示词增强」设置页（设置 → 提示词增强），可配置增强强度、指定模型、自定义规则，并即时保存到 profile 的 `cordis.patch.yml`。

## 设置

打开 DSH 的 **设置**（左下角头像菜单 → 设置，或 `Ctrl+,`），在左侧选择 **提示词增强**。

| 设置项 | 说明 | 默认值 |
| --- | --- | --- |
| 增强强度 | **轻量**：只修歧义与措辞，保持原样与篇幅；**标准**：明确目标、补充关键要求并结构化；**深度**：拆解为步骤、边界条件、验收标准与输出格式。 | 标准 |
| 指定模型 | 增强提示词时使用的模型。留空（「跟随当前模型」）时使用当前会话的默认模型；指定后只影响增强用的模型，不影响聊天使用的模型。 | 跟随当前模型 |
| 自定义规则 | 追加到增强指令中的额外规则，例如用语、格式、保留要求等；最多 4000 字符。 | 空 |

保存后会写入 profile 的 `cordis.patch.yml` 中 `dsh-enhance-prompt` 这一项的 `config`（`strength` / `provider` / `model` / `rules`），立即生效，不需要重启。「恢复默认」只会把表单改回默认值，仍需点击「保存设置」才会写入。

## 组成文件

- `index.js`（Host 端）：声明 `Config`（`strength` / `provider` / `model` / `rules`，均为 volatile 字段），通过 `connection.fetch.register` 注册 `POST /api/enhance-prompt/complete`。同一路由处理三种请求：`{ action: "settings" }` 读取设置、可用模型列表与当前默认模型；`{ action: "save", settings }` 校验并通过 `configEditor.edit` 持久化；以及 `{ draft, sessionId }` 读取会话中模型可见的历史（`sessions.get(id).deriveMessages()`），调用所选模型或默认模型（`agentDefaultModel.currentSelection()` + `llm.stream`），返回 `{ ok: true, value: { text } }`。
- `client.js`（Web 端）：在 `conversation.input.right` 槽位渲染按钮，`useInput((s) => s.draft.trim()) !== ""` 时可见；仅当请求期间草稿未被修改时，才用 `inputActions.setDraft(text)` 替换草稿。另外在 `settings.section` / `settings.section.icon` 槽位注册设置页。
- `cordis.patch.yml`：插入插件行。
- `icon.svg`、`locale/*.json`、`package.json`：插件图标、多语言文案与包清单。

## 工作原理

1. 点击按钮后，Web 端把当前草稿与 `sessionId` 通过 `POST` 发送到 `/api/enhance-prompt/complete`。
2. Host 端取最近 10 条 user/assistant 消息作为上下文（总预算约 12000 字符，单条上限 4000 字符），按「强度说明 + 自定义规则」拼好系统提示词，再调用指定模型（未指定时用当前会话默认模型）生成增强后的提示词（标准输出上限 2400 tokens、深度最多 3200 tokens，超时 120 秒）。
3. Host 端返回纯文本结果；Web 端在草稿未被改动的前提下替换输入框内容。
4. 该功能通过 HTTP 路由而非斜杠命令实现，因此不会在会话里留下命令记录，也不会污染聊天历史。

## 安装

在 DSH 中用插件管理器安装本目录：

```text
plugin_manager install_bundle <本目录绝对路径>
```

安装后，profile 的 `package.json` 中会加入：

```json
"@local/dsh-enhance-prompt": "link:<本目录绝对路径>"
```

并在 `node_modules/@local/dsh-enhance-prompt` 建立指向本目录的符号链接。

## 目录与 git

本目录既是插件源码，也是桌面 profile 链接进 `node_modules/@local/dsh-enhance-prompt` 的包。它是一个 git 仓库（`main` 分支，标签 `v1.1.0`），可以复制或克隆到其他机器，再用 `plugin_manager install_bundle <path>` 重新安装。

- 请在本目录编辑文件，不要在别的工作区副本里改。
- `client.js`、`locale/*.json`、`icon.svg`：由 Web 客户端的构建监听拾取；看不到变化时刷新页面。
- `index.js`、`package.json`、`cordis.patch.yml`：需要重启 DSH。
- 如果本目录被移动，请从新路径重新执行 `plugin_manager install_bundle`，让 profile 依赖指向新位置。

## 开发说明

- Host 端只依赖 DSH 自带的 `@deepseek-ai/schemastery`（用于声明 `Config`），其余服务均通过字符串键获取（`connection`、`llm`、`sessions`、`agentDefaultModel`、`configEditor`、可选的 `settings`）。
- Web 端从浏览器模块表获取 `react`，不重复打包 React。
- 请求期间按钮进入 `busy` 状态；草稿为空或 composer 处于发送/提交阶段时按钮禁用。

## 更新记录

- `v1.1.0`：新增「设置 → 提示词增强」设置页：可选增强强度（轻量 / 标准 / 深度）、指定增强模型（默认跟随当前会话模型）和自定义规则；设置持久化到 profile 的 `cordis.patch.yml`，保存后即时生效。
- `v1.0.1`：把「正在增强提示词…」的加载动画改为平滑的 SVG 圆弧（16px、圆头描边），加载期间按钮不再整体变灰，速度与配色更协调。
- `v1.0.0`：首个版本。
