# 内置 Active Context Pruning（v0.3.1）

上下文监控页的投影仍然只读。可选内置 ACP 是另一部分：它在启用时提供 `compress`、`decompress`、`search_context`、`acp_status`，使用 DSH 的原生表层替换与持久检查点。它不经 bili HTTP 代理，也不安装或调用独立 `billion-context-dsh` 包。

## 兼容范围与升级

v0.3.1 的**实机运行验证基线仍是 DSH 0.2.2-rc.5**、Node ≥24.9，覆盖该版 Desktop/Web 的 `standard`、`ptc`、`minimal` 和 `cordis` 预设。版本围栏已放宽到覆盖 `0.2.2-*` 与 `0.2.3-*` 两条已发布预发布线的全部版本；这是**允许安装尝试**的范围，不是实测范围。除 rc.5 外的版本（0.2.2 的 alpha.2/alpha.3/rc.1–rc.4，以及 0.2.3-alpha.1–alpha.4）只做过源码与包清单审查。版本范围和测试限制见[兼容性说明](COMPATIBILITY.md)。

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

## 命令

内置 ACP 生效时，受管理预设不注册 `/compact`，斜杠菜单不显示它。此时手输 `/compact` 可按普通文本发送。关闭内置 ACP 后，恢复原生 `/compact`。

在「上下文监控」设置中勾选 **显示 ACP 命令快捷项**，再按 **应用**。这个开关默认关闭。开启后，只有当前菜单结果包含 `/acp-prune` 时，才在其后显示 `status`、`compress` 和 `decompress`。选取快捷项只替换当前斜杠输入范围，保留其余草稿和附件，提交仍由你确认。压缩需明确范围与摘要，解压需块引用。手输语法仍为 `/acp-prune [status|compress|decompress|config]`。

停用、移除或覆盖安装本插件不再等待进行中的回合：协调器会立即中断空闲等待，让宿主的插件卸载流程继续，进行中的压缩操作仍按既有事务收尾。这一点与「切换生效后端」不同，后者仍会等待当前写入结束。

## 归属

本插件使用 [acp-kernel](https://github.com/ranxianglei/acp-kernel) 和 [billion-context](https://github.com/ranxianglei/billion-context)。DSH 适配基于 [Kiva v0.2.272](https://github.com/Kiva007/billion-context-dsh/tree/v0.2.272)，内核固定为 `0.0.198`；随包提供源版本、版权、许可证与修改说明。预设基线基于 MIT 许可的 [DeepSeek Harness 0.2.2-rc.5](https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.2.2-rc.5)；alpha-only 预设差异仅按公开配置做条件适配，未经 alpha Host 验证。
