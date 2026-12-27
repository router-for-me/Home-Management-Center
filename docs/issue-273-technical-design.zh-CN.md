# HMC #273 技术方案 · 计费、运行诊断与凭证管理

[需求 #273](https://github.com/router-for-me/Home-Management-Center/issues/273) · [会话分析 #68](https://github.com/router-for-me/Home-Management-Center/issues/68) · 2026-12-21 · 技术设计

> **当前入口** 在「财务与报表 → 模型价格 → 全局计费与调用策略」直接切换「允许调用未定价模型」。在「运行日志 → 逐笔事务日志」查看当前节点状态和剩余时间。第 1–10 节保留初始设计，第 11–12 节记录实际实施与版本边界。

## 1. 决策摘要

**先交付两个可单独合入的改动。** 管理员在「模型价格 → 配置全局计费匹配」限制未定价路由，在「运行日志」临时开启集群逐笔事务日志。两个功能分别判断支持情况，均不依赖新增页面。#273 其余 12 项按模块交付，会话分析在 #68 拆为筛选和时间线两步。

**按 HMC 接入量拆分。** Home dev 已实现 14 项所需的后端能力。01、03–07、13 共 7 项沿用现有请求，重点在字段读写、筛选和交互。02、08–12、14 共 7 项要在前端新增请求方法。#68 另需接入会话树和记录筛选。第 2 节列出接口，第 4–8 节按编号给出设计，第 9 节对应验收。

对照 [HMC main 13481d2](https://github.com/router-for-me/Home-Management-Center/tree/13481d21c5a1d783cdbd673ce1e9fe139a96561b)、[Home dev 63e583b](https://github.com/router-for-me/CLIProxyAPIHome/tree/63e583bc1a28f5b897eb2d92b69587b22e1a05ae)、[CPA dev c947477](https://github.com/router-for-me/CLIProxyAPI/tree/c947477e3b3132ff987b680031c9fe93e4b4c6d5)、[CPAMC dev dab0272](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/tree/dab02725b6e834b3a4a7235e40255c24fffc3550)。四个本地提交均与核查时对应 GitHub 分支头一致。Home 使用 [固定的 CPA SDK 365b0e9](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/go.mod#L5-L15)，CPA 工作区较新，不能据此推断 Home 的运行行为。

| 部署                                                                                                                                                                                                      | 未定价模型                                                         | 逐笔事务日志                                 | 交付建议                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [Home v1.3.3](https://github.com/router-for-me/CLIProxyAPIHome/tree/17e3d8367dee9669c524e836cb6343c22cd54b33)，核查时的[最新正式版](https://github.com/router-for-me/CLIProxyAPIHome/releases/tag/v1.3.3) | 已存取字段，旧默认值为 `false`，该版本没有接通逐路由检查           | 未注册 GET / PUT                             | 显示策略存储值及升级提示，限制开关只读。日志入口提示不支持。其余 12 项及会话查询均已有代码基础 |
| Home dev 63e583b                                                                                                                                                                                          | 新装和无新版策略标记的旧记录默认允许。关闭后逐个候选检查，覆盖 ACP | 有。共享到期时间，当前节点生效还取决于 Debug | 两项可直接联调。集群须逐节点核对实际构建                                                       |
| 其他版本或自编译                                                                                                                                                                                          | 读字段判断是否可配置。无法单靠该字段证明调度端执行                 | 以实际 GET 和响应结构判断                    | 未知构建保留明确的未验证提示。不要从版本字符串推测所有能力                                     |
| 独立 CPA v8                                                                                                                                                                                               | 无 Home 计费、用户和会话树资源                                     | 运行日志存在，未注册此开关                   | 可借用凭证刷新、OAuth 取消、指定插件额度及模型配置。HMC 仍通过当前连接访问                     |

**上线条件。** 若上线目标包含可靠限制未定价调用，应先把参与调度的 Home 节点升级到包含 [63e583b](https://github.com/router-for-me/CLIProxyAPIHome/commit/63e583bc1a28f5b897eb2d92b69587b22e1a05ae) 的已验证构建，再由管理员核对并按需关闭。仅升级控制台无法改变接单行为。日志功能需包含 [b3d5bb5](https://github.com/router-for-me/CLIProxyAPIHome/commit/b3d5bb591f49f939584fb038b13aff76c27ac412)。两项均已有 Home 实现，无须为本次接入另建管理接口。

**依据。** [旧版价格检查函数](https://github.com/router-for-me/CLIProxyAPIHome/blob/17e3d8367dee9669c524e836cb6343c22cd54b33/internal/cluster/billing.go#L1982-L2008) 在该版本只有定义。[当前策略读取与升级](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/billing.go#L1984-L2046) 与 [候选调度](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/home/runtime.go#L1100-L1128) 已相连。用相同的单候选、拒绝定价回调在两个版本上执行 `DispatchForAPIKey`，v1.3.3 回调 0 次且选中候选，dev 回调 1 次且返回 `model_not_found`。这是区分“已保存”和“已拦截”的原因。

## 2. 能力与接口清单

以 [Home Management API](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md)、[User API](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/user/api.md)、[数据库路由](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/managementhttp/server.go#L133-L274) 和 [v8 运行路由](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/managementhttp/routes_v8.go) 为准。下表管理路径省略 `/v8/management`，用户路径写全。Home 本地 SQLite 和集群均使用数据库管理路由。下表的“现状”指 HMC 当前代码。

| 编号 | 能力与 HMC 入口          | 可直接调用的 Home 接口                                                                                                                  | 现状和主要改动                                                     |
| ---- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 01   | 全局计费匹配             | GET、PATCH `/billing/settings`                                                                                                          | 已接。补 `allow_unpriced_models`、只提交改动、版本提示             |
| 02   | 运行日志工具栏           | GET、PUT `/observability/transaction-details`                                                                                           | 新接。集群状态、节点生效状态、到期复查                             |
| 03   | 扣款记录筛选             | GET `/billing/charges`                                                                                                                  | 已接。增加 `cost_diagnostic` 和旧数据兼容                          |
| 04   | 扣款详情                 | 同一扣款列表中的行数据                                                                                                                  | 已有抽屉。补实扣分解、凭证和计价快照，无须单条扣款接口             |
| 05   | 新建及编辑用户           | GET、POST `/users`，GET、PATCH `/users/:id`                                                                                             | 已接。补可清空的用户倍率                                           |
| 06   | 模型价格新建及编辑       | GET、POST `/billing/model-prices`，PATCH `/billing/model-prices/:id`                                                                    | 已接基础价格。补 10 个可选价格、倍率映射、表达式及差量更新         |
| 07   | 模型价格导入             | POST `/billing/model-prices/import/preview` 和 `/billing/model-prices/import/apply`                                                     | 已接服务端预览。扩展 `catalog_json` 和来源校验，沿用确认与幂等流程 |
| 08   | 账号凭证行和工具栏       | POST `/credentials/refresh`                                                                                                             | 新接。单条或全部符合条件的凭证，逐条报告结果                       |
| 09   | OAuth 待授权面板         | DELETE `/oauth/session?state=…`，复用 GET `/oauth/status`                                                                               | 已有轮询和回调。补服务端取消和竞态处理                             |
| 10   | 凭证模型页及跨账号诊断   | GET `/credentials/model-states`、`/credentials/:credential_id/model-states`                                                             | 新接。保留现有模型清单，另读当前 Home 节点运行快照                 |
| 11   | 凭证额度页               | GET `/credentials/quota/providers`，POST `/credentials/quota/fetch`、`/credentials/quota/reset`，GET、POST、DELETE `/plugins/:id/quota` | 已有内建采集和持久快照。补插件即时结果、异步跟踪和重置             |
| 12   | 用户管理 → 组绑定        | PATCH `/model-group-details/:id`、`/channel-group-details/:id`                                                                          | 现有明细只增删。原地修改渠道范围或凭证                             |
| 13   | Provider 模型编辑器      | GET、PUT 已有 `/config/api-keys/<provider>` 配置子树                                                                                    | 已有 `thinking.levels` 和预算。独立读写 `thinking.modes`           |
| 14   | 用户工作区 → 安全 → 邮箱 | DELETE `/user/email`，必要时 GET `/user/me`                                                                                             | 已有换绑和验证。补解绑，独立于发信能力                             |
| 15   | #68 用量与请求           | GET `/capabilities`、`/usage/records`、`/request-events`、`/usage/session-tree`                                                         | 两套记录页已有。补会话筛选、树、时间线和详情联动                   |

### CPA 和 CPAMC 如何复用

[CPA v8 路由注册](https://github.com/router-for-me/CLIProxyAPI/blob/c947477e3b3132ff987b680031c9fe93e4b4c6d5/internal/api/server_management_v8.go#L14-L86) 决定独立 CPA 暴露的能力。CPA 存在通用额度处理函数，但 [旧路径注册](https://github.com/router-for-me/CLIProxyAPI/blob/c947477e3b3132ff987b680031c9fe93e4b4c6d5/internal/api/server_management.go#L82-L87) 不等于 v8 可用。HMC 不跨节点拼接两个后端的行为，也不回退到 v0。CPA 的 [用量维度](https://github.com/router-for-me/CLIProxyAPI/blob/c947477e3b3132ff987b680031c9fe93e4b4c6d5/sdk/cliproxy/usage/manager.go#L105-L143)、[会话信息上报](https://github.com/router-for-me/CLIProxyAPI/blob/c947477e3b3132ff987b680031c9fe93e4b4c6d5/internal/redisqueue/plugin.go#L180-L199) 和 [模型工作模式](https://github.com/router-for-me/CLIProxyAPI/blob/c947477e3b3132ff987b680031c9fe93e4b4c6d5/internal/registry/model_registry.go#L154-L170) 是数据来源，最终展示依据 Home 响应。

| 场景             | CPAMC 可参考的 UI 和交互                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | HMC 落地差异                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 刷新凭证         | [单行入口](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/authFiles/components/AuthFileCard.tsx#L312-L330)、[互斥与切换连接保护](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/authFiles/refreshActions.ts)、[逐条结果弹窗](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/authFiles/components/AuthFileRefreshResults.tsx) | 保留 HMC 表格及 `RowActions`。引用交互和结果结构，不搬卡片、Provider 白名单或全局通知机制                                                                                                                          |
| 取消 OAuth       | [授权状态栏](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/oauth/components/OAuthFlowDialog.tsx#L337-L373)、[取消处理](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/oauth/hooks/useOAuthFlows.ts#L225-L264)、[轮询失效处理](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/oauth/oauthAttempts.ts)                        | CPAMC 该入口限定 Devin。Home 按实际待完成的 `state` 提供，取消未命中时仅复查一次                                                                                                                                   |
| 模型阻断、倒计时 | [冷却明细](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/authFiles/components/AuthFileCooldownSection.tsx)、[绝对时刻与剩余时间](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/quota/components/QuotaResetLabel.tsx)                                                                                                                                                                                    | CPA 的 [cooldowns](https://github.com/router-for-me/CLIProxyAPI/blob/c947477e3b3132ff987b680031c9fe93e4b4c6d5/internal/api/handlers/management/auth_files.go#L130-L174) 不能推断 Home 的 `blocked`，仅借鉴信息布局 |
| 插件额度         | [数据归一化](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/quota/providers/plugin/data.ts#L32-L148)、[套餐、摘要和窗口](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/quota/providers/plugin/PluginQuotaBody.tsx)                                                                                                                                                                                       | 可参考指定插件的 POST 和显示方式。Home 另有 202、快照与重置，不猜测唯一插件                                                                                                                                        |
| 模型编辑         | [高级字段](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/providers/sheets/forms/ModelAdvancedFields.tsx)、[只更新已改字段](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/features/providers/modelOptions.ts#L77-L105)                                                                                                                                                                                            | 参考分组与保值，另做独立 modes 编辑。未找到 CPAMC 独立 modes 控件                                                                                                                                                  |

计费、组绑定、用户邮箱和会话树直接沿用 HMC 的工作台与抽屉。CPAMC 未见与这些 Home 能力等价的完整工作流。

## 3. 兼容性、数据流和失败处理

### 能力判定

1. **有明确声明的能力**优先用 [`/capabilities`](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L2983-L3027)。在 [types.ts](../src/lib/api/management/types.ts)、[probe.ts](../src/lib/api/management/probe.ts)、[capability-store.ts](../src/stores/capability-store.ts) 同步新增前端 `usageSessionTree`，默认不可用，排除在主动探测集合之外，仅接受嵌套 `usage_session_tree === true`。沿用 `accessGroups`、`modelChannelBindings`、`requestEvents` 及各详情、快照、导出能力。现有 `readCapabilitiesPayload` 会将 HTTP 错误合并为 `null`，调用处也会捕获网络异常。保留布尔能力表供原页面消费，另存此次声明读取结果以供新入口区分缺路由、临时失败和明确关闭，重试仅刷新声明。
2. **可安全读取的能力**按页面加载。计费、用户、价格看原始响应是否含相应键，检查后再归一化。逐笔日志、额度提供方由本页 GET 判断。模型状态在打开诊断后读，避免启动时遍历全部凭证。`runtimeMode` 仅作为提示，尤其不能从 `topology` 推断有多个节点，也不能从 `logs` 推断支持逐笔开关。
3. **只有写入才能确定的行为**不发试写。刷新、取消、解绑、绑定编辑在目标和前置条件满足且用户主动操作后执行。只在明确缺少路由时将本次连接的相应操作标为不支持。插件额度的 GET 也会访问上游，不能用于探测。
4. **旧版本可能静默忽略新增字段。** 对有数据的读响应利用显式字段区分支持情况。对于空用户表、空价格表及未知构建，缺乏证据时标为未确认，不能只凭 schema v2 推定高级字段。已核实的构建可直接使用。未知构建允许提交用户明确填写的值并检查返回实体，必要时重读，忽略字段时提示“记录已保存，该设置未确认”，不自动重发创建请求。对已确认缺字段的旧版隐藏对应输入，保留基础表单。自定义目录必须验证服务端实际使用了本次输入。

### 代码分层

| 位置                      | 责任与约束                                                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/api/management/` | 用现有 [client.ts](../src/lib/api/management/client.ts) 发送请求，统一路径、参数、状态码、错误码、可空值和标识转换。新增操作可按领域拆小文件，组件只拿归一化结果                     |
| `src/features/`           | 领域 hook 持有查询、变更、并发锁、轮询与失效策略。沿用 `baseUrl + connectedAt` 隔离管理连接，查询键再加资源 ID、筛选和页码。切换连接取消定时器和可取消的读取，过期响应不得更新新界面 |
| `src/lib/api/user/`       | 解绑使用用户令牌和既有用户客户端。切换账号时丢弃旧响应，同步当前账号的查询与会话                                                                                                     |
| `src/routes/`             | 仅为可分享筛选与会话详情保留必要参数。凭证、额度和 Provider 实际位于 `/admin/upstream`，请求事件位于 `/admin/usage?view=requests`，原独立路由是重定向                                |

**所有写操作均按字段语义序列化。** `undefined` 省略，`false`、`0` 保留。`null`、`[]`、`{}`、`""` 只在契约允许且用户主动清除时发送。读响应缺字段表示没有证据，显式空值按各字段定义显示。格式畸形单独报错。处理 `cost_diagnostic` 要保留空串与缺键的差别。

**失败局限在对应区域。** 首次读取用骨架，空结果说明原因。对开关，读取失败或缺少能力时只展示原因和适用的重试动作。仅成功读到 `false` 才显示关闭。401/403 走身份或权限提示，400/422 定位字段，资源不存在时更新列表，裸路由 404/405 才考虑版本差异。网络、超时、5xx 与结构错误提供重试读操作，保留上次成功状态并注明时间。刷新令牌、重置、批量与配置写入不做盲重试。设置被其他管理员更改时保留当前草稿并提示重新比对，不能把读前检查描述为原子并发保护。

## 4. 优先交付

### 01 允许调用未定价模型

改动 [billing-types.ts](../src/lib/api/management/billing-types.ts)、[billing.ts](../src/lib/api/management/billing.ts)、[use-billing-workbench.ts](../src/features/billing/use-billing-workbench.ts) 和 [ModelPricesTab](../src/features/billing/billing-workbench-page.tsx)。复用现有全局计费弹窗，将开关放在模型匹配来源之后，和公开价格、服务层级来源分开。

| 读取结果                       | 显示与保存                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| 键缺失                         | 该设置不可用，其他设置可编辑，任何 PATCH 均不补此键                                                   |
| 有布尔值，已知未接通调度的版本 | 按原值回显，只读，提示升级。结合 `server_info.home_commit`、`home_version` 和现有响应头识别已核实构建 |
| 有布尔值，当前目标版本         | 按 GET 初始化独立草稿。保存前显示变更摘要，允许双向切换                                               |
| 有布尔值，构建未知             | 允许配置，明确提示仅能确认保存，不保证逐路由执行。禁止仅凭字段值显示“拦截已生效”                      |
| 键为 null、类型错误或读取失败  | 显示异常，禁用该项，不推断默认值。整个 settings 请求失败时保留现有重试路径                            |

在 `BillingSettings` 和 `BillingSettingsUpdate` 增加前端可选布尔字段 `allowUnpricedModels`。读适配器严格验证原始类型，单独标记格式错误，序列化用 `!== undefined`。不要复用会给缺失值补 `false` 的读取方式。

**关闭前文案建议**

> 关闭后，绑定用户的 API Key 会跳过未定价的候选路由，包括 ACP 插件。仍有已定价路由时可继续调度，全部未定价时返回 `model_not_found`。命中已启用的零价规则仍可调用。未绑定用户的 API Key 不受影响。

开关开启时说明未匹配价格的可计费用量按 $0 记录，标记为 `unpriced_model`。调度按候选 Provider、上游模型或请求别名匹配启用规则，支持通配规则，忽略思考后缀，任意服务层级或上下文档位均可使候选通过。被跳过的未定价候选不计入冷却和重试时间。结算时仍需匹配实际档位。前端不根据当前价格表估算被拦截数量，也不把先前的零额扣款当作拦截证据。

**保存顺序**

1. 进入弹窗保存一份原值，草稿只记录用户改动。现有 `saveTierSource` 会一起提交三项，改成逐项比较。`true → false` 与原有“按响应层级计费”风险提示合并为一次确认。取消确认只返回草稿。
2. 单独关闭发送 `{"allow_unpriced_models":false}`，恢复为 `true`。保留其他人更新的模型来源、层级来源、公开价格和报表时区。`unpriced_policy_set` 是服务端内部存储标记，前端不读写。
3. 以 PATCH 返回值更新 `['billing','settings',baseUrl,connectedAt]`，核对改动项，缺失或不一致时 GET 复核。仅当值确认后显示“已保存”。沿用原有报表刷新路径，单独切换调度策略不会重算历史费用。保存失败保留草稿和旧状态。

[策略契约](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L1888-L1904) · [逐候选、重试与 ACP 用例](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/home/model_channel_dispatch_test.go#L75-L319) · [升级与坏数据用例](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/billing_unpriced_test.go#L11-L94)

### 02 临时开启集群逐笔事务日志

在 [LogsHeader](../src/features/logs/logs-workbench-page.tsx) 刷新旁增加“事务明细”次要动作和紧凑状态。建议在 `management/transaction-details.ts` 实现读写，由 [logs.ts](../src/lib/api/management/logs.ts) 导出。在 `features/logs/use-transaction-details.ts` 维护独立查询和变更，避免与 [运行日志尾随和分页](../src/features/logs/use-logs-workbench.ts) 共用轮询、加载锁或错误状态。入口不受 `fileLoggingEnabled`、日志级别筛选或所选 Home IP 控制。

| enabled | effective | 呈现                                                             | 操作               |
| ------- | --------- | ---------------------------------------------------------------- | ------------------ |
| false   | false     | 已关闭，`expires_at=null`，清理计时                              | 临时开启           |
| true    | true      | 已开启，本次响应节点生效。显示绝对到期时间和剩余时长             | 提前关闭           |
| true    | false     | 已开启，本次响应节点未生效。提示检查全局 Debug，继续显示到期时间 | 提前关闭、重新检查 |
| false   | true      | 状态矛盾，标注数据异常                                           | 重新查询           |

启用时若 `expires_at` 缺失或非法，保留节点生效信息和提前关闭入口，标明到期时间未知，提供复查。无效布尔值、关闭但仍有到期时间均按异常处理。

- 点击开启，在对话框选择预设或自定义秒数，默认 600，限 1–86400 的整数。说明影响集群数据库事务明细、可能增加日志量，其他节点在下一次集群事件轮询同步。确认发送 `{"enabled":true,"duration":600}`。提前关闭只发送 `{"enabled":false}`，不包含 `duration`。不改全局 Debug、摘要或警告策略。
- 首次进入、手动刷新、页面恢复可见时 GET。PUT 前取消旧读，写入中禁止重复提交，以 PUT 的完整响应更新本次连接缓存。400 `invalid_duration` 回到时长输入。写入超时或结果无法解析时先 GET 核对，避免重复开启延长时限。响应不含节点 ID，不把请求所经节点解释成页面过滤的节点，也不宣称全节点都生效。
- 用 `max(0, ceil((expiresAtMs - nowMs) / 1000))` 本地刷新文本，每秒只更新该组件。可见且开启时建议每 30 秒复查一次，便于发现其他管理员关闭或 Debug 改变。到零时标为“正在核实”，对同一个到期时刻仅触发一次立即 GET。若时钟偏差导致服务器仍开启，显示服务器状态与到期时间并限频复查。不可自行 PUT、重新计时或宣告关闭。
- 关闭、断线、隐藏、卸载时停止计时。恢复时按服务器时间戳重算。失败显示上次读取和重试，单独禁用写入，日志列表仍可用。读屏仅播报状态改变。

[时长和请求校验](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/transaction_details.go) · [集群事件、数据库时间和 Debug 判定](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/transaction_details.go)

## 5. 计费与用户

### 03 零费用诊断

在 `ChargeRecordsTab` 增加“费用诊断”。使用扣款专属参数，在 `fetchChargeRecords` 将其合入请求并加入 charges 查询键。切换时重置扣款 offset，保留当前筛选和报表时区，避免污染共用 `toBillingQueryParams` 的总览与余额流水。用服务端总数和分页，不能仅过滤当前 50 条。

| 选项               | 参数             | 含义                                          |
| ------------------ | ---------------- | --------------------------------------------- |
| 全部扣款           | 省略             | 包含没有标记的记录                            |
| 未配置价格         | `unpriced_model` | 可计费用量未命中启用的价格规则                |
| 命中规则，实扣为零 | `zero_price`     | 不一定是免费规则。用户倍率为 0 也会产生此结果 |
| 所有诊断           | `any`            | 任意非空标记，包括表达式失败，金额可能大于 0  |

优先取顶层 `cost_diagnostic`，显式空串表示无标记。缺键才考虑快照和当前 `matched_price_rule === 'default:zero'` 兼容逻辑，给推断值加“旧记录”说明。未知标记以可复制的原始标识展示。`pricing_expr_error` 显示“表达式失败，已按价格列结算”，呈现安全的错误摘要，不增加契约未列出的精确筛选项。旧版缺字段时保留逐行旧判断并禁用未获支持的筛选。若服务器忽略筛选且返回不符合条件的行，明确提示筛选不可用，不把普通分页结果当成已过滤。

[扣款契约](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L1612-L1635) · [先应用用户倍率再生成诊断](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/billing.go#L825-L840) · [诊断优先级](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/billing.go#L1941-L1954)

### 04 扣款明细

扩展 `normalizeChargeRecord` 和 `ChargeDetailSheet`。首行显示标价 `base_amount`、扣款时的 `billing_multiplier`、实扣 `amount`。随后列出 `auth_index`、原始模型、计费模型、命中规则、请求 ID 和前后余额。直接采用账本值，金额可查看到 8 位小数。将明细金额及余额现有的 `?? 0` 改成可空读取，旧记录空值显示“未记录”，真实 0 按数值显示。

- 将 `billed_cache_read_tokens`、`billed_cache_write_tokens`、`billed_reasoning_tokens` 放入“计价用量”。与当前用于显示的 `cache_read_tokens`、`cache_write_tokens` 分组，不用后者填补旧记录，也不因全库 v2 回填未完而隐藏已经计价的快照。
- 从 [请求事件归一化](../src/lib/api/management/request-events.ts) 提取可空的分解读取函数，在 [请求事件详情](../src/features/request-events/request-events-page.tsx) 和扣款详情各自适配。现实现给缺字段补 0 或 1，且用真值判断倍率，会漏掉免费倍率。共享函数保留缺失、零值和未知分项，原页面用回归用例保护。
- `cost_breakdown` 按请求费、分项、推理倍率、附加费、标价与实扣展示。即使服务端复用了 `tokens` 和 `price_per_million` 字段，`web_search_calls`、`x_search_calls`、`code_execution_calls` 也要按次显示，`images` 按张显示。`expr:*` 是表达式所用计数，`expression` 是结果，不能把所有行再相加。`total` 与 `amount` 不一致时标注异常，保留原值。无分解时仍可查余额和其他快照。

[管理员字段投影](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/billing.go#L553-L591) · [分项单位与结算](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/billing.go#L1675-L1757)

### 05 用户计费倍率

在 [UserForm 和 UserDetailContent](../src/features/users/users-workbench-page.tsx) 的余额区域旁显示“默认 ×1 / 自定义”，自定义接受有限非负数。例值为 `0.8` 八折、`0` 免费、`1.2` 加价。明确“免费”只影响计价，余额准入、周期限制和未定价调度策略仍独立生效。

在 [users.ts](../src/lib/api/management/users.ts) 的资源和表单模型区分缺键、`null`、具体数值。新增时默认省略，编辑时未改省略、主动恢复默认发送 `null`、显式 1 与默认分开。自定义空白不得转 0。倍率单独修改时避免附带旧余额、密码或周期配置。POST/PATCH 读取返回的 `user` 做语义核对，将 `400 invalid_limit` 映射到倍率字段。成功复用 [invalidateUsers](../src/features/users/use-user-workbench.ts) 更新列表和详情，历史扣款仍使用原倍率。

[Home 写入与清空语义](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L1117-L1125) · [用户请求转换](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/users.go#L319-L355)

### 06 高级价格规则

沿用 `ModelPriceSheet` 的身份、档位、基础价格和启用状态。在下方增加可折叠的“高级价格”和“计价表达式”，存在非默认值时在折叠标题中提示。普通数字输入保留原草稿字符串，空白与数值零分开。沿用基础规则匹配，不在浏览器重写计费引擎。

| 编辑分组     | 字段与显示单位                                                                                                                                                      | 留空或清除                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 缓存写入时长 | `cache_write_30m_price_per_million`、`cache_write_1h_price_per_million`、`cache_write_12h_price_per_million`                                                        | 依次回退至较短时长。30 分钟回退基础缓存写价，基础为 0 时回退输入价 |
| 推理及多模态 | `reasoning_price_per_million`、`image_input_price_per_million`、`image_output_price_per_million`、`audio_input_price_per_million`、`audio_output_price_per_million` | 推理回退输出价，图片和音频回退对应输入或输出价                     |
| 按次数收费   | `web_search_price_per_call`、`image_price_per_image`                                                                                                                | 不加收。显示每次搜索、每张生成图片                                 |
| 推理强度     | `reasoning_effort_multipliers` 键值行                                                                                                                               | 未命中不乘倍数。去首尾空白、转小写、禁止重复和负数，清空传 `{}`    |
| 表达式       | `pricing_expr` 多行输入                                                                                                                                             | 清空传 `""`，重新启用普通价格列                                    |

前三行数字允许有限非负值，显式 `0` 表示该维度免费，编辑后清空传 `null`。输入表达式后标注“表达式替代所有价格列，包括请求费和附加费。运行失败时 Home 会回退到价格列。”保留价格列供回退。推理倍率和用户倍率仍按 Home 规则应用。语法、变量、时区和示例求值由保存接口校验，`400 invalid_body` 留在原表单修正。前端不执行任意表达式，不提供虚构的试算结果。

在 [billing.ts](../src/lib/api/management/billing.ts) 分离创建和局部更新序列化。创建允许默认值，编辑只传改动，变更倍率映射时合并未修改的键，列表启停只发 `enabled`。要覆盖手动编辑、批量创建、导入兼容路径和 ACP 价格跳转，避免对未读到的字段补默认。现有 `price_rule_schema_version >= 2` 只证明档位支持。编辑前后用原始价格规则及服务端返回值核对，刷新 `billing/modelPrices` 查询。

[价格与回退规则](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L1763-L1803) · [表达式和清空](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L1825-L1869) · [服务端额外字段解析](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/billing.go#L468-L495)

### 07 自定义价格目录

在 [ModelPriceImportSheet](../src/features/billing/model-price-import-sheet.tsx) 先选“在线目录 / 本地 JSON”，再选现有格式 `models.dev`、`openrouter`、`litellm`、`auto`。本地模式允许选择文件或粘贴，展示文件名、大小、格式及“将发送到当前 Home 解析”。保留现有目标、匹配策略、行倍率和覆盖确认。

1. [预览输入类型](../src/lib/billing/model-price-import-types.ts) 增加可选内联值。仅主动点击预览才发送解析后的 JSON 对象到 `catalog_json`，禁止双重字符串化。先检查空值、语法、顶层类型和**整个请求体**的 UTF-8 字节数。当前 [Home 限制为 16 MiB](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/billing_import.go#L23-L44)。目录只存本次编辑内存，避免写入偏好、URL、日志、长期变更缓存或重复拼入大型签名。
2. [预览适配器](../src/lib/api/management/billing-model-price-import.ts) 必须关联请求校验 `source` 与 `source_url`。本次用服务端真实响应经现有解析器验证，`inline://models.dev` 因主机名匹配而通过，`inline://openrouter`、`inline://litellm`、`inline://auto` 均被拒绝。内联只接受与所选格式完全相同的单个 `inline://<source>`。在线路径保留受信来源检查并排除内联，拒绝混合来源、额外路径和格式不符。旧版忽略内联参数而返回在线目录时必须阻止应用。
3. 来源标签用结构化字段。当前 [Home 生成的 note](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/billing_import.go#L719-L731) 对多种格式统一写 `synced from models.dev`，不能以此推断真实来源。保留现有行身份、档位、价格证据、摘要、过期与覆盖校验，展示即将写入的高级价格和表达式。旧规则高级字段不完整时说明缺少比较基线，不承诺覆盖后保留。
4. 文件、文本、格式、目标或策略变化立即使旧预览和选中行失效。用本地递增版本配合现有 `previewRequestId` 忽略迟到响应。仅对确认过的 `preview_id + preview_revision + selected_keys` 使用原 apply 与幂等键，确认覆盖后才执行。同步成功按 `operation_id` 和逐条结果确认，已知操作 ID 时可用 `GET /billing/model-prices/import/operations/:id` 复核。结果不明时复用原请求和幂等键，409、410、412 重新预览，422 按原因修正。旧兼容模式禁用本地目录，不能静默退回在线下载或逐行写入。

[内联解析和自动识别](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/billing_import.go#L145-L162) · [预览与应用约束](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L1910-L1930)

## 6. 凭证、模型和额度

### 08 手动刷新凭证

在 [AccountsPanel](../src/features/credentials/accounts-panel.tsx) 的 `RowActions` 增加“刷新凭证”，工具栏增加“刷新全部可用凭证”。与刷新列表、同步额度、清除冷却分开。全量确认说明操作范围跨筛选和分页，它不会按当前勾选项执行。接口无任选 ID 数组，首期不做勾选刷新。

- 单条优先传真实 `auth_index`，Home 也接受 `name`。独立 [CPA 单条需 name](https://github.com/router-for-me/CLIProxyAPI/blob/c947477e3b3132ff987b680031c9fe93e4b4c6d5/internal/api/handlers/management/auth_files_refresh.go#L38-L68)，有索引时一并传入。不要把 [HMC 拼装的行 ID](../src/lib/api/management/credentials.ts) 用作真实 ID。仅在 OAuth 或文件凭证入口提供，禁用已停用和已知不可刷对象。文件 API Key 通常不可刷，Codex `use_siwc:true` 有例外。列表不保证暴露完整鉴别信息，由服务端最终裁定，禁止为此批量下载凭证文件。
- 单条确认 `ok` 和返回实体，丢弃原始 `auth`，不将凭证内容保存在结果、日志或 toast 中。全量仅发 `{"all":true}`。HTTP 200 仍逐个读 `results[].success`，汇总已处理、成功、失败，空结果说明未处理任何条目，未返回的对象不计为成功或失败。
- [useCredentialWorkbench](../src/features/credentials/use-credential-workbench.ts) 对相同身份防重复，全量与单条互斥。全量使用请求级较长超时，建议先参考 [CPAMC 的 300 秒](https://github.com/router-for-me/Cli-Proxy-API-Management-Center/blob/dab02725b6e834b3a4a7235e40255c24fffc3550/src/services/api/authFiles.ts#L617-L632)，不改全局 12 秒。超时提示结果未知并重读列表。`refresh_outcome_unknown` 提示先核对或恢复凭证，绝不自动重试。结束后更新凭证、模型、运行快照及额度状态，避免触发额外上游查询。

[Home 处理逻辑](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/credentials_v8.go#L21-L90) · [刷新选择器及异常语义](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L2539-L2568)

### 09 取消 OAuth 授权

在 [OAuthClosurePanel](../src/features/credentials/credential-create-sheet.tsx) 的待完成会话旁增加“取消本次授权”，与关闭抽屉分开。仅使用已启动会话的非空 `state`，不用可编辑回调框的值。缺少 `state` 时不能复查，Home 的无参状态查询也会返回 `ok`。关闭抽屉、路由切换、轮询超时仅作本地清理，不触发服务端删除。

[AccountsPanel](../src/features/credentials/accounts-panel.tsx) 已经有会话映射和单个 `oauthPollTokenRef`。将有效性判断扩展为“连接、Provider、原始 state、本次尝试”四项，覆盖自动轮询、手动检查、开始授权和回调提交。取消时先让此前任务失效，清除待触发计时，阻止并发回调，再调用 DELETE。取消请求自身使用独立的取消信号，防止被旧任务清理逻辑中断。

| 返回                   | 本地处理                                                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `cancelled:true`       | 清除此会话及授权链接、设备码和回调草稿，显示已取消。既有凭证不动                                                                    |
| `cancelled:false`      | 表示没有待处理会话被改变。用原 state 单次复查，`ok` 走已有成功刷新，`error` 展示终态，`wait` 或复查失败保留手动检查，不自动恢复轮询 |
| 旧后端缺路由或请求失败 | 明确“已停止本地轮询，未确认服务端取消”，保留手动复查或重试。用户主动恢复才重新开始轮询                                              |

[Home 会话取消](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/oauth_v8.go#L47-L65) · [状态读取](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/oauth_login.go#L197-L241)

### 10 模型阻断诊断

单账号入口放在 [credential-detail-drawer.tsx](../src/features/credentials/credential-detail-drawer.tsx) 的模型页。跨账号入口从账号工具栏打开“按模型排查”，按模型或 Provider 提交筛选后查询列表。使用 `management/credential-model-states.ts` 独立归一化，按需加载，无需每行一个请求。

- 列表使用 `credential_id`、`provider`、`model`，即使按 ID 过滤仍取 `credentials[]`。单账号复用 [getCredentialCooldownId](../src/lib/api/management/credentials.ts) 的真实 ID 解析逻辑，优先 `selector.id`，缺少 ID 不发请求。路径参数只编码一次，响应取 `credential`。按快照整体替换，标明 `node.ip:port`、`observed_at` 与运行时来源。响应节点改变时提示已切换，不能把两个节点的结果合并为全局判断。
- 先区分 `registered:false` 的历史项，再按 `blocked` 判断当前阻断。`block_reason` 显示未阻断、额度冷却、已禁用、其他或未知原值。另列凭证级 `refresh_blocked`，分开展示可见模型、`upstream_model`、`state_key` 和最近错误。`status:error`、`unavailable:true` 及历史 499 都不足以判定正在阻断。`blocked:false` 仅表示此处未阻断。
- `remaining_cooldown` 在当前实现是 Go 时长字符串，不能当整数秒读取。按 `next_retry_after` 显示绝对时间，前者作为快照剩余时长。到点可重新获取快照，不能直接标为恢复。无期限显示“未提供重试时间”。空列表、无匹配模型、`404 credential_not_found`、`503 runtime_unavailable` 和缺少路由各有提示。
- 当前模型清单和排除设置继续使用原接口。诊断只读，现有清除冷却操作成功后应刷新受影响快照，不在诊断中增加未经支持的强制解封。

[快照语义](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L2295-L2373) · [时间字段与运行时判定](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/model_states.go#L30-L155)

### 11 插件额度

**复用原额度页，分开存储两种结果。** 保留 [quota.ts](../src/lib/api/management/quota.ts) 和 [useUpstreamQuota](../src/features/upstream/use-upstream-quota.ts) 的持久快照、后台采集和整批同步。新建 `management/plugin-quota.ts` 和独立 hook，凭证抽屉的额度页并列标识“持久快照”和“插件即时查询”。即使 `quotaSnapshots=false` 也能单独判断插件能力。

1. **发现。** 在 `normalizeCredentialResource` 保留 `supports_quota`、`quota_provider`、`quota_plugin_id`。按连接懒读提供方清单，匹配 `provider`、`supported_providers` 与插件 ID。优先信任凭证上由 Home 选定的插件。插件已安装不代表已在 Home 加载。空插件 ID 对应内建项，多插件未能唯一匹配时禁止猜测重置对象。
2. **查询。** 常规“查询额度”调用 `POST /credentials/quota/fetch`，发送 `auth_index`，按需发送 `plugin_id`、`provider`。即便指定插件也可能触发内建回退。明确选择“仅查此插件”时用 `POST /plugins/:id/quota`，同路径 GET 以 `auth_index` 作为查询参数，也是主动读取，二者只执行一次。指定路径不回退。不得在每行渲染、自动聚焦或重连时触发上游查询。
3. **分流。** 适配器必须保留 HTTP 状态码，用不同结果类型驱动界面。200 按插件数据展示套餐、`summary`、`groups[].buckets`，金额按货币单位、剩余比例按百分比显示，缺项局部留空。空对象表示未返回额度数据，不能解读为耗尽。202 读取服务端 `credential_id`、`accepted`、`running`。`running` 只反映本次 `accepted > 0`，不能据此推断全局状态。`accepted=0` 时仍可能有既有任务在运行。
4. **异步跟踪。** 复用已有快照基线和最多 30 次、间隔 1 秒的可取消轮询，抽出“只跟踪”函数，避免再次调用 `/quota/collect`。可读详情时在 POST 前先用 `GET /quota/credentials/:credential_id` 取得基线，202 后用响应中的真实 ID 复查。只有新结果或原采集从进行中转入终态才报告结果，并区分成功、部分成功和失败。`accepted=0` 时若详情仍为 `collecting` 则继续观察，否则无新结果就停止并说明未启动。无详情能力时仅按实际能力刷新列表或提示稍后检查。超时保留“尚未确认完成”和最后快照。
5. **重置。** 只有匹配插件明确 `supports_reset:true` 才开放。确认框列出目标、插件、将重置上游额度并清除该凭证的 Home 路由冷却。通用入口用 `POST /credentials/quota/reset` 指明插件，限定插件入口用 `DELETE /plugins/:id/quota?auth_index=…`，一次操作只走一条路径。不要使用清除本地冷却或消耗其他重置权益代替。成功后使即时结果失效，刷新凭证、快照和模型阻断，保留重新查询入口。
6. **错误。** 404 区分凭证、插件与路由，501 表示无可用提供方，502 显示插件失败。500 或断线时上游可能已重置但本地冷却清除失败，先重读两边状态再决定是否重试。独立 CPA v8 无通用提供方列表时，可以依据可信的 `quota_plugin_id` 做指定查询，缺少明确重置声明则不开放重置。

[凭证插件标识](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L2251-L2262) · [Home 额度分流与重置](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/management/quota_v8.go#L36-L233) · [指定插件语义](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L2795-L2805)

## 7. 访问管理与用户端

### 12 原地编辑绑定

[AccessGroupBindingsTable](../src/features/users/access-group-bindings-table.tsx) 在删除前加入编辑。[GroupDetailForm](../src/features/users/users-workbench-page.tsx) 继续服务批量新增，单行编辑另开预填模式，复用凭证候选和渠道选择。不跨组移动，也不同时改模型身份。

| 编辑对象   | 交互与请求                                                                                                                      | 风险处理                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 模型组明细 | 固定模型，选择“继承 API Key 范围”或“指定渠道组”。仅 `modelChannelBindings` 声明为真才启用。PATCH 只发 `channels` 正整数 ID 数组 | 继承必须显式发送 `[]`。指定模式至少选择一组且去重。显示前后差异，清空限制需确认 |
| 渠道组明细 | 固定所属组，单选目标凭证，PATCH 只发 `auth_id`                                                                                  | 排除已绑的其他目标，当前值即使从候选消失也应可见。确认替换对象及受影响的组      |

使用 [access-groups.ts](../src/lib/api/management/access-groups.ts) 的 `detail.numericId` 定位明细，缺少真实 ID 时不可保存。新增独立更新序列化，原 `toDetailPayload` 会省略空数组。返回的明细必须与目标 ID 和改动匹配。冲突、失效或结果不明时保留草稿并重新读取，不自动删除重建。成功沿用 `invalidateBinding`，检查组、已绑定凭证标识、候选和关联 Key 的展示同步。

范围提示遵从 [Home 的集合规则](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L4058-L4066)。同一模型多条非空限制取并集，再与 Key 自身允许的凭证取交集。交集为空时会拒绝调度。清掉一条限制不代表其他限制一并解除。

### 13 Provider 模型工作模式

在 [providers-panel.tsx](../src/features/providers/providers-panel.tsx) 思考能力区加入“工作模式”，与“推理强度”和预算并列。支持多值，建议项为 `ultra`、`persistent`，保留可输入的其他值。两组数组分别去首尾空白、转小写、去重并保持首见顺序。只有 levels 的 `none`、`auto` 承载预算语义。

[provider-form.ts](../src/lib/api/management/provider-form.ts) 读取草稿，[providers.ts](../src/lib/api/management/providers.ts) 同步扩展模型资源、表单类型、读取、`buildModelThinkingPayload` 及差异合并。在现有 family 读改写中保留其他模型、别名、顺序、未知字段及空覆盖。未改不写，清空 modes 仅移除该子项，关闭整个自定义 thinking 才按原规则恢复继承。保留 `mergeConfigEdits` 的并发冲突处理。重载后若后端裁掉 modes，提示该项未保存，不能用前端草稿伪造支持。

[字段契约](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L2168-L2186) · [Home 独立归一化](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/modelconfig/model_info.go#L12-L48) · [目录与调度一致性测试](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/respserver/get/models_test.go#L18-L63)

### 14 解绑用户邮箱

在 [SecurityPanel](../src/features/access/user-workspace-page.tsx) 把已绑定邮箱状态及解绑入口移出发信能力分支。依据当前用户 `email_status.configured` 展示已验证或未验证的脱敏地址，邮件关闭、能力加载中或查询失败都不影响解绑。绑定、换绑和重发仍沿用原能力判断。

在 `SecurityDeleteTarget` 增加邮箱分支。确认文案说明该地址将释放，未完成的验证和密码重置链接将失效，待发任务将被撤销，重新绑定验证前无法用该邮箱找回密码。解绑与换绑、发送验证互斥。扩展 [user/email.ts](../src/lib/api/user/email.ts) 的 `createUserClient` 调用，DELETE `/email` 不附带请求体。用返回的 `user` 经 `normalizeUserAccount` 和 [syncUser](../src/features/access/use-user-workspace.ts) 同步会话与 `user-info`，清空编辑草稿。成功响应缺少用户信息时重读 `/user/me`。重复解绑幂等，失败保留原状态。

[用户接口契约](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/user/api.md#L435-L471) · [禁用邮件与重复解绑测试](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/userapi/email_recovery_test.go#L244-L287)

## 8. 会话分析，继续跟踪 #68

**先让管理员从一次请求查到整棵会话树。** 参考 [#68 的三张设计图](https://github.com/router-for-me/Home-Management-Center/issues/68#issuecomment-5019759389)。采用 A 的会话筛选和 C 的“时间线 → 请求详情”交互。B 的全局会话列表、活跃度、当前粘性绑定与解除绑定缺少对应 Home 查询或操作，暂缓。没有可靠 `client_type`、`thread_id`、会话来源或置信度时不显示，不从 User-Agent 或原始请求推导。

### 15a 两套记录视图共同支持筛选

- [请求记录](../src/features/request-events/request-events-page.tsx)的标题旁常驻[会话查询](../src/features/usage-observability/session-controls.tsx)，由维度、ID 输入框和「打开会话树」组成。输入停顿 300 毫秒或按 Enter 后自动筛选，切换会话维度立即沿用当前 ID。清除会话保留 Request ID 等其他条件，会话条件独立于高级筛选的展开状态和计数。「完整请求 ID」仅用于打开树，与会话维度互切时清空输入。打开树读取当前输入并取消尚未触发的筛选。
- [请求事件查询](../src/features/request-events/use-request-events-workbench.ts) 通过[适配器](../src/lib/api/management/request-events.ts)传递筛选条件。无 `requestEvents` 时，[概览页的请求明细](../src/features/usage-observability/usage-observability-page.tsx) 在标题旁复用相同控件，通过 [usage-logs.ts](../src/lib/api/management/usage-logs.ts) 查询。
- 共用一个维度选择器和输入框，分别映射 `session_id`、`parent_session_id`、`root_session_id`。接受原始、带前缀和规范化 ID，保留大小写，交给服务端精确匹配。列表、选项、实时刷新、导出使用相同条件，切换时清零 offset 和待展示的旧批次。不能把这些条件传给未声明支持的汇总图表。选项筛选或导出不支持时不放宽条件导出全量。
- 扩展 [usage-route.ts](../src/features/usage-observability/usage-route.ts) 及 [admin.usage.tsx](../src/routes/admin.usage.tsx)，建议使用 `/admin/usage?view=requests&sessionId=…`，另支持 `parentSessionId`、`rootSessionId`，一次选一个。回退页使用 `view=overview`。正常请求 ID 搜索保持可用。记录行显示可复制的短会话标识，详情展示完整三层 ID，链接使用完整值。
- `usage_session_tree` 明确为真时开放树。只有筛选能力的构建可保留已验证的记录筛选，不根据记录列表可用就推断支持会话。历史字段为空显示“该记录未保存会话标识”。未经确认的旧版不把服务器忽略参数后的全量结果当作匹配。

### 15b 会话树、时间线与请求详情

新增前端详情路由 `/admin/sessions/$sessionId`，接入现有管理员鉴权和导航归属，无需新增全局会话列表。可从会话、根会话或完整请求 ID 发起查找，首次进入只发一个 `GET /usage/session-tree`，三者按所选类型只传一个参数。父会话用其 ID 作为 `session_id` 打开。按请求 ID 查找时可先在请求页解析树，再用返回的根 ID 和已缓存结果进入详情。URL 参数只编码一次，测试冒号、斜杠、百分号、中文和刷新直达。

```mermaid
flowchart LR
  A[用量记录或请求事件] --> B[会话树]
  B --> C[选中节点的时间线]
  C --> D{能否唯一确定记录}
  D -->|本页已知| E[打开对应请求详情]
  D -->|只有请求 ID| F[按完整请求 ID 和会话查找]
  F -->|唯一匹配| E
  F -->|多条或未匹配| G[候选选择或返回筛选]
  E -->|允许下载| H[原日志下载动作]
```

- 建议新增 `management/usage-session-tree.ts` 和 `features/usage-observability/use-session-tree.ts`。缓存键含连接、入口类型、完整标识。左侧为可折叠节点及失败计数，右侧为选中节点按 `turn` 排列的请求。展示模型、Provider、状态、时间、延迟、TTFT 和 token。用服务器的汇总，避免对父子节点重复求和。支持多根、孤立节点、缺少 children 或 timeline、fork 与 compaction，展开时防循环。
- [时间线只提供 request_id](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/usage_observability.go#L4395-L4444)。选中一条时先找已有唯一匹配，否则按完整 `request_id` 加选中 `session_id` 查询记录，时间范围覆盖该 turn，不能沿用可能排除它的当前列表过滤。优先使用当前可用的详情链路。请求事件用返回的事件 `id`，用量记录用真实 usage ID，再调用对应的 `fetchRequestEventDetail` 或 `fetchUsageRecordDetail`。不能拼接事件 ID 或把请求 ID 当路径 ID。8 位请求 ID 会按后缀命中，多条须让用户确认，不直接取第一条。
- 日志仅在 `related.request_log.available` 且标识齐全时复用 `downloadRequestLogById`，传入完整请求 ID 与 Home 定位信息。无日志、远程转发失败或没有详情能力时保留时间线。历史查询禁止使用会弹出记录的 `/observability/usage/queue`，也不挪用 CPA 的路由亲和性操作。
- 树按需加载，选中 turn 后才查详情，不为每个 turn 补请求。当前 [Home 有 5000 条记录和遍历深度限制](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/internal/cluster/usage.go#L20-L26)。若响应携带 `truncated:true`，标注部分结果并提供回到记录页筛选的入口，不能宣称汇总完整。时间线使用虚拟表格，窄屏按节点、时间线、详情依次进入，返回保留选中项和滚动位置。

[用量记录和会话树](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L3347-L3398) · [请求事件和过滤选项](https://github.com/router-for-me/CLIProxyAPIHome/blob/63e583bc1a28f5b897eb2d92b69587b22e1a05ae/docs/management/api.md#L3430-L3479) · [后端关联讨论 #53](https://github.com/router-for-me/CLIProxyAPIHome/issues/53)

## 9. 交付、验收与回退

### 建议的 PR 顺序

每一行交付适配器、功能、四语文案和回归测试。01、02 可独立合入，均先验证目标 Home 版本。其余按功能边界拆分，表中依赖仅指需要复用的前端改动。验收通过后在原 Issue 勾选对应项。

| 批次 | 范围与依赖                        | 合入前的关键用例                                                                                                                                                          |
| ---- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0   | 01 计费匹配                       | 缺键时其他项仍可保存。显式关闭、重载、单改时区、再开启均保值。用绑定用户的测试 Key 验证混合路由、全未定价、启用的零价规则和 ACP，再用无用户 Key 对照。v1.3.3 不显示已拦截 |
| P0   | 02 事务明细                       | 1、600、86400 可提交，0、小数、越界被拒。覆盖 Debug 关、不同节点、手动提前关闭、关页后返回、重启、时钟偏移及到期 GET 失败。用假时钟验证只有一次到期复查                   |
| P1   | 03 + 04 扣款                      | 三种筛选、跨页、旧记录、零倍率与表达式失败有非零扣款。切换记录不残留旧详情，按次费用与 token 费用单位正确                                                                 |
| P1   | 05 用户倍率                       | 创建 0.8 → 改 0 → 修改其他资料 → 恢复默认。检查请求体、重新打开及下一笔结算，历史扣款保持原值                                                                             |
| P1   | 06 高级价格，再做 07 目录         | 测试每一可选列的零值、清空及基础字段独立更新。四种格式的在线与内联来源、超限、多字节、切换文件后旧响应、过期重试、覆盖确认和幂等重放                                      |
| P1   | 08 刷新与 09 取消各自提交         | 全量部分失败、空结果、超时、重复点击和切换连接。取消与回调完成同时发生、取消未命中、关闭抽屉、新授权覆盖旧授权                                                            |
| P1   | 10 诊断，再做 11 额度             | 历史错误已恢复、无期限阻断、跨节点切换。覆盖即时空值、202 未新增任务、异步超时、插件歧义、无重置能力和重置部分失败。验证每次只触发一次上游操作                            |
| P2   | 12 绑定、13 模型、14 邮箱各自提交 | 编辑绑定时无 DELETE 和重建，覆盖空渠道及冲突。modes 与 levels 分别清空仍可保留另一项及未知字段。关闭邮件后未验证与已验证地址都能解绑，换账号不串状态                      |
| #68  | 15a 筛选，再做 15b 时间线         | 三种维度在两个列表均可恢复，导出条件一致。验证能力缺失、历史空值、孤立节点、截断、重复后缀、无日志和刷新直达。断言不访问队列，树的首次请求数不随 turn 数增加              |

### 跨模块验收

- **接口层。** 用 Bun 测试对请求方法、路径、查询串、请求体及归一化结果逐一断言。覆盖缺键、`false`、`0`、`null`、`[]`、`{}`、空串、未知枚举和无效响应。至少覆盖明确支持、已知不支持、权限不足、超时、业务资源不存在、服务错误和用户主动关闭。对连接切换、迟到响应和重复写入做隔离测试。
- **一致性。** 写入前显示实际目标及影响，破坏性操作用现有确认组件。成功后验证列表、详情、重载结果一致，失败保留可修正的草稿。不得将密钥、完整凭证、OAuth 回调、原始目录或敏感错误体写入日志、持久缓存或分享链接。
- **界面。** 同步 `zh-CN`、`zh-TW`、`en`、`ru`，保留协议值及标识原文。沿用 `form-layout`、`DrawerScaffoldForm`、`DrawerScaffoldBody`、`DrawerScaffoldFooter` 和控制尺寸档位。操作列由 `RowActions` 控制，常规宽度最多三个控件。低于 40rem 只留身份、核心字段和操作菜单，统一用 `useSecondaryColumns()` 控制列，移除最小宽度。长表使用固定列宽、`useVirtualTableRows` 和 `TableSpacerRow`。
- **浏览器。** 在隔离测试数据上至少实测 390、639、640、1280 像素宽度，包含俄文、短视口、软键盘、触摸和键盘导航。确认抽屉能滚动、底部按钮可见、弹窗关闭返回焦点、倒计时不会反复朗读。验证旧 Home 上基础页面仍可用，混合版本集群不宣称全局一致。
- **项目检查。** 变更路由后执行 `bun run routes:generate`。每个交付单元跑定向测试和 `bun run typecheck`。涉及共享适配器或最终合入时补齐 `bun run lint`、`bun run format:check`、`bun run build`、`bun run knip`。

### 上线与回退

1. **部署前**记录各 Home 节点构建、计费策略和事务明细到期时间。在隔离环境核对绑定用户的测试 Key 与一条明确免费的价格规则。混合部署期间不能把价格限制视为已覆盖全部流量。
2. **部署后**只读回显现状。管理员主动确认后才变更策略或开启日志。用已知定价、免费、未定价三组测试请求验证调度与扣款，事务日志按节点复核 Debug 和到期行为。日常诊断沿用已有日志和账本。
3. **回退时**可按 PR 独立撤回界面。回退 HMC 不会恢复已写入的 Home 配置。需恢复策略时先核实原值与当前值，由管理员明确执行并重读。仍在采集的事务明细可提前关闭或等待到期。降级调度节点至 v1.3.3 会失去逐候选限制，依赖该策略的环境必须先处理流量。额度重置、解绑和已完成的批量刷新没有通用撤销动作，禁止自动补写或重放。

## 10. 实施前的核查记录

本次范围为技术设计与可行性验证。对照 Issue、Home 两套契约、路由注册、实际处理函数、HMC 适配器、CPAMC 组件及 #68 设计图。以下为已有功能的定向测试及额外的隔离验证。

| 项目                    | 已完成的核查                                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| HMC                     | Bun 26 个文件共 219 项通过。覆盖计费、日志、凭证、额度、组绑定、Provider、用户邮箱、请求事件及兼容逻辑                                                 |
| CPAMC                   | Bun 9 个文件共 89 项通过。覆盖刷新、取消授权、冷却、插件额度和模型配置                                                                                 |
| Home                    | Go 48 个顶层测试通过。覆盖数据库、管理路由、调度、用户和模型。使用项目锁定的 CPA SDK 提交                                                              |
| CPA                     | Go 6 个顶层测试通过。覆盖刷新、OAuth 取消及插件额度                                                                                                    |
| Home v1.3.3 与 dev 对照 | 用临时测试文件和 SQLite 调用真实处理函数，核对策略默认值、双向切换、其他设置保留、倍率清空及四种内联目录。另用相同的拒绝定价回调检查实际调度是否调用它 |
| Home → HMC              | 将 dev 返回数据送入现有适配器。计费设置归一化未保留布尔开关。四种内联来源中有三种被现有来源检查拒绝，详见 07                                           |

临时验证使用隔离依赖和测试数据，未改动项目依赖。未部署新界面，未对远程实例执行写入，也未实测浏览器断点、真实插件权益、线上多节点传播或重启。这些项目留在对应 PR 的验收范围。

## 11. HMC 实施与复验

第 10 节保留实施前的对照结果。HMC 已接入 01–14 和 15a、15b，首次接入仅改动 HMC。

- **计费和日志**可从[计费工作台](../src/features/billing/billing-workbench-page.tsx)和[运行日志](../src/features/logs/transaction-control.tsx)进入。计费工作台提供全局匹配、[高级价格](../src/features/billing/advanced-prices.tsx)、[目录预览](../src/features/billing/model-price-import-sheet.tsx)和[扣款明细](../src/features/billing/charge-breakdown.tsx)。运行日志分别显示集群设置与当前节点生效情况。
- **凭证与访问管理**涉及四个入口。[凭证工作台](../src/features/credentials/use-credential-workbench.ts)接入刷新和取消授权，[模型诊断](../src/features/credentials/model-diagnostics.tsx)与[插件额度](../src/features/credentials/plugin-quota-panel.tsx)按需读取。[用户工作台](../src/features/users/users-workbench-page.tsx)支持倍率和原地编辑绑定，[提供商配置](../src/features/providers/providers-panel.tsx)支持模型工作模式，[用户端](../src/features/access/user-workspace-page.tsx)支持解绑邮箱。
- **会话分析**从请求记录或用量记录中的[会话查询](../src/features/usage-observability/session-controls.tsx)进入[会话树和时间线](../src/features/usage-observability/session-tree-page.tsx)。能力声明暂时不可用时可单独重试。外部链接中的纯数字 ID 按字符串保留。
- **写入保护**按连接和凭证协调额度查询、重置和采集。重置超时或返回 500 后，需要用原插件查询成功才能再次重置。Provider 提交后无法确认工作模式时，关闭已提交的表单并提供只读刷新。计费设置部分保存时，界面应用回读值，重试只提交仍有差异的字段。
- **会话隔离**使实时请求记录只在原查询条件下生效。切换连接或会话后，列表回到首页并关闭原详情。OAuth 按提供商和当次授权独立轮询，单项完成保留其他授权。
- **回归验证**覆盖[新增能力](../tests/management-extra-capabilities.test.ts)、[并发与恢复](../tests/management-operation-races.test.tsx)、[Provider 回读](../tests/providers-interactions.test.ts)、[会话筛选交互](../tests/session-filter-toolbar.test.tsx)和现有套件，共 93 个文件、1,057 项通过。类型、Lint、格式和生产构建通过。Knip 在基线报告 13 项未使用导出，本轮剩余 12 项，均来自基线。
- **浏览器验证**使用本地生产构建和隔离模拟服务，覆盖会话直达、筛选、时间线联查、旧版回退、能力读取重试、逐笔日志开关和未定价策略保存。复测了 375px 与桌面布局。修复后另用 Chrome 验证了额度页签切换与 500 后复查、跨会话延迟响应、Provider 回读失败后的只读刷新、计费部分写入后的重试及并行 OAuth。上线前仍需按第 9 节在目标 Home 环境复验真实调度、扣费、集群传播、上游授权和插件操作。

## 12. HMC 与 Home 联合修订

- **调度与计费**沿用 Home 的逐候选价格检查，CPA 和节点通信协议保持不变。策略开关独立保存，限制调用前确认影响范围，保存后重新读取设置。旧版仅能存储策略时只读，未知版本提示核对执行能力。启用限制前须逐一确认所有 Home 调度节点的支持情况。显式零价规则仍然有效。
- **诊断与价格**在筛选和分页前识别历史未定价记录，并区分推断值、未记录和真实零值。历史账本保持不变。缓存写入零价显示「无独立费率」，完整的 v2 记录中普通缓存写入按输入价计费。凭证诊断同时显示历史 HTTP 状态和错误码。
- **目录导入**仅重新校验本次预览范围内的选择。修改本地目录或倍率后，须刷新预览才能导出或应用。排除缓存价格须由 Home 明确声明支持，涉及表达式的行只供复核。若无法满足已保存的排除偏好，须先确认仅本次包含缓存价格。首次提交明确被拒时显示原因，已受理但无法查询结果或提交结果未知时保留原幂等键供安全重试。
- **版本核对**从「系统信息」查看 HMC 提交号，末尾的 `+` 表示本地构建包含未提交改动。正式发布应先合入 HMC，再发布支持相应能力的 Home。二进制和 Docker 镜像共用同一份面板产物。发布校验仅汇总 `release-archive-*` 归档。发布说明、镜像标签与面板清单可相互核对。
- **验证边界**使用隔离 SQLite 测试库和 Home 管理处理器验证策略双向写入、逐笔日志到期与提前关闭、内联目录确认导入。目录源、模型及旧扣款为测试数据。真实跨节点传播和外部服务仍按第 9 节验证。
