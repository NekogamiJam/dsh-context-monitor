# 内置 Active Context Pruning（v0.3.4）

上下文监控页的投影仍然只读。内置 ACP（默认开启）是另一部分：它提供 `compress`、`decompress`、`search_context`、`acp_status`，使用 DSH 的原生表层替换与持久检查点。它不经 bili HTTP 代理，也不安装或调用独立 `billion-context-dsh` 包。

## 兼容范围与升级

v0.3.4 的**实机运行验证基线仍是 DSH 0.2.2-rc.5**、Node ≥24.9，覆盖该版 Desktop/Web 的 `standard`、`ptc`、`minimal` 和 `cordis` 预设。版本围栏覆盖 `0.2.2-*`、`0.2.3-*` 与 `0.3.0-*` 三条已发布预发布线；这是**允许安装尝试**的范围，不是实测范围。除 rc.5 外的版本只做过源码与包清单审查；`0.3.0-rc.1` 另通过隔离假 provider 宿主冒烟（含其新增的 `chat` 预设），但未在任何 DSH 0.3.0-* Desktop 实测。版本范围和测试限制见[兼容性说明](COMPATIBILITY.md)。

**不要与独立 `billion-context-dsh`、旧 bili 或其他压缩插件并装启用。** 如果已经安装独立后端，先按宿主界面停用或移除，再单独验证本候选。检测到在用的其他后端、无法接管的预设或旧预设修订时，显示原因而不是强行覆盖用户配置。监控独立工作；关闭内置引擎后，受管理预设恢复 DSH 原生压缩和 `/compact`。

启停不会解压或改写已提交的历史。现有原生账本只在精确映射时可用，不支持导入旧 HTTP 代理数据库，也不把代理 ledger 的序号视为 DSH seq。遇到恢复异常应停止并核查，不用生产长会话冒险验证。

## 设置

打开 **更多 → 设置 → 上下文监控**。内置 ACP 首装默认开启；界面分别显示全局请求与实际状态。设置属于当前 DSH profile，所有受管会话与窗口共用。编辑只改变草稿；按 **应用** 才提交。进行中的操作会先收尾，成功后出现提示；并发修改或配置阻断不会被当成应用成功。

会话的「上下文」页只显示一行「压缩后端」：实际检测到内置 ACP、DSH 原生压缩或外部后端时显示绿色；会话未挂载、切换中或状态未知时显示灰色。全局开关与历史压缩块都不作为当前后端的证据。已打开的会话可能保留旧预设修订；刷新页面不等于更换宿主预设。

| 预设 | `nudgeMinContextLimitPct` | `nudgeMaxContextLimitPct` | `nudgeEmergencyThresholdPct` | 定位 |
|---|---:|---:|---:|---|
| preserve | 0.55 | 0.78 | 0.93 | 尽量保留历史，接近上限才提醒 |
| relaxed | 0.50 | 0.75 | 0.90 | 轻度压缩，比 preserve 稍早 |
| balanced | 0.45 | 0.70 | 0.85 | 默认平衡 |
| efficient | 0.40 | 0.60 | 0.78 | 更勤修剪，减少 token 占用 |
| aggressive | 0.30 | 0.50 | 0.70 | 更早、更频繁修剪 |

可自定义，范围 `0 ≤ min ≤ max ≤ emergency ≤ 1`。阈值用于 nudge，不保证每次必然压缩。高级选项默认折叠，若不了解其影响请保留默认：`modelContextLimit`（留空为自动/回退）、`autoModelContextLimit`、`autoNudge`、`maxOverflowRetries`、`autoTools`、`autoCommand`、`coreOverrides` 与 `prompts`。两个对象使用 JSON，不执行代码，三个主阈值不允许被 JSON 覆盖。`countTokens` 属于宿主注入，`settingsEnabled` 属于旧装配机制，不是用户可调项。

### 提醒节奏与占用反馈（开发版）

「高级设置」的 **普通提醒增长间隔** 是自参考水位起的预计输入增长量（token）。留空沿用内核默认；显式设置只改变普通增长门，不改 T1/T2/T3 的候选体量门槛。高压、紧急和刚进入会话时已有大量积压的分支仍按原条件运行。普通、紧急提醒的建议正文可以分别改写，留空恢复默认；程序生成的占用、范围和调用格式不随自定义文案改变。若此前已在高级 JSON 中配置同一项目，先移除旧 JSON 中的对应覆盖，再用专用控件设置。

默认建议是**少步大块**：优先选较大且已消耗的旧范围，合并在同一次调用中；以预计占用显著下降、留出工作余量为目标。仍需全文的内容继续保留，不硬性追求固定绝对 token 数。

内置 ACP 用最近同一 Agent、同一模型与请求配置的成功主请求校准表层增量；输入使用已结算的未缓存输入、缓存读和缓存写之和。对同口径的两次请求用变化量估计比例，后续平滑更新。切换 provider 或模型时会立即作废旧拟合和尚未结算的样本；即使切回原模型也重新学习，迟到的旧请求不会用于拟合新模型。新路由积累足够样本之前，或存在不能稳定计价的媒体输入时，使用适合当前路由的宿主投影或本地估算。校准只存在内存中，不写入日志或压缩块，不继承给 fork 或冷重启后的会话。

三个提醒水位以模型的**总上下文窗口**为基准，不扣最大输出预留。例如平衡预设在 1,050,000-token 窗口上对应 472,500／735,000／892,500。手动填写 `modelContextLimit` 时沿用手动值；无法探测时沿用原回退。增长节奏、最小压缩收益、截断和用量估算仍走原有预算逻辑；提醒不是强制压缩。

注入给模型的 ACP 提醒以**总上下文窗口**为主占用行的分母（手动设置时标为配置值）。已知输出预留时，另列扣除预留后的输入预算，不把它当作主占用行的分母。例如：`Estimated context occupancy: 146,693 / 1,048,576 tokens (14%)`，下一行显示预留 131,072 个输出 token 后的输入预算是 917,504。

模型工具 `acp_status`、`compress`、`decompress` 的**输入占用**仍以扣除已知输出预留的可用输入预算为分母。只有回退窗口时只说明窗口或预算未知，不把假定值当作真实百分比。`compress` 报告调用前后，`decompress` 报告本页原文返回前。任何读数都不是对下一次 provider 账单的保证；趋势图保留原有宿主口径。

## 命令

内置 ACP 生效时，受管理预设不注册 `/compact`，斜杠菜单不显示它。此时手输 `/compact` 可按普通文本发送。关闭内置 ACP 后，恢复原生 `/compact`。

在「上下文监控」设置中勾选 **显示 ACP 命令快捷项**，再按 **应用**。这个开关默认关闭。开启后，只有当前菜单结果包含 `/acp-prune` 时，才在其后显示 `status`、`compress` 和 `decompress`。选取快捷项只替换当前斜杠输入范围，保留其余草稿和附件，提交仍由你确认。压缩需明确范围与摘要，解压需块引用。手输语法仍为 `/acp-prune [status|compress|decompress|config]`。

停用、移除或覆盖安装本插件不会卡住宿主：协调器对「等待进行中回合」只做有上限的让路（默认 2 秒），超时后照常完成切换并作废旧后端；卸载路径则直接跳过该等待。切换生效后端同样受这个上限保护：它仍会尽量等当前写入收尾，但不会无限期挂起。

## 不要手写 composition 行

插件包自带 `cordis.patch.yml`，并由 `package.json` 的 `dsh.bundle.patch` 声明。安装时宿主会自动把它叠进 profile 的 composition，其中已经 `insert` 了 `local-context-monitor` 和 `context-monitor-acp` 两行，同时按预设提供 `preset-standard`、`preset-ptc`、`preset-minimal`、`preset-cordis` 的覆盖。

因此**不要在 profile 自己的 `cordis.patch.yml` 里再写这两行**。写上去是同 id 的重复声明，功能上不会让插件多工作一次，只会让「插件到底由谁挂载」变得含糊，排查卸载问题时多一层干扰。判断是否已启用，看实时插件清单里这两行的 `fiberPhase` 是否为 `active`，而不是看 profile 补丁里有没有对应文本。

只有一种例外：你需要覆盖插件自带的默认配置。此时写同 id 的行并带上你的 `config`，宿主会用你的行覆盖 bundle 行。

## 归属

本插件使用 [acp-kernel](https://github.com/ranxianglei/acp-kernel) 和 [billion-context](https://github.com/ranxianglei/billion-context)。DSH 适配基于 [Kiva v0.2.272](https://github.com/Kiva007/billion-context-dsh/tree/v0.2.272)，内核固定为 `0.0.198`；随包提供源版本、版权、许可证与修改说明。预设基线基于 MIT 许可的 [DeepSeek Harness 0.2.2-rc.5](https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.2.2-rc.5)；alpha-only 预设差异仅按公开配置做条件适配，未经 alpha Host 验证。
