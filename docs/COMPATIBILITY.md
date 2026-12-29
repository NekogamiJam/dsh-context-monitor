# DSH compatibility / DSH 版本兼容性

## v0.4.8：DSH 0.3.x 和 0.4.x

- **安装围栏**：`engines.dsh` 为 `>=0.3.0-0 <0.5.0-0`。DSH 用 `includePrerelease: true`，因此涵盖区间内的 alpha、RC 和正式版，排除 0.2.x 与 0.5.x；未发布版本尚不能运行验证。npm 的 peer 匹配不同，需分别给已发布的 `0.3.0`、`0.4.0`、`0.4.1` 预发布元组提供下界。Schemastery 覆盖对应的 3.20.x／3.21.x。
- **预设**：移除 0.2.x 专用分支；保留 0.3.x 的 Workflow、0.4.x 的进度更新等实际差异。`0.4.1-alpha.1` 保持默认 `ptc`、传统/极简模式可见性，以及随宿主提供的 CUA 和 PTC 插件市场入口。宿主按[会话模式升级指南](https://unpkg.com/@deepseek-ai/dsh@0.4.1-alpha.1/docs/upgrade-guide/v0.4.1-alpha.1/session-modes/guide.zh.md)跳过已移除 `preset-cordis` 的覆盖，并自行解析旧 `cordis` 别名。聊天模式在有原生白名单的宿主上只增加 ACP 工具许可，不取消其 Web 工具限制。
- **仍保留**：范围内有两种请求结束事件，继续共享一套溢出恢复；会话投影、原生检查点和账本校验保持不变。旧 DSH 不用迁移数据，可按需安装支持它的旧插件版本。实测范围见[验证记录](VERIFICATION.md)，以下旧版本段落是发布时的记录。

## v0.4.4：支持 DSH 0.4.0-rc.1

- **版本围栏**：`engines.dsh` 与各 DSH peer 新增 `>=0.4.0-rc.1 <0.4.1-0`。接受后续 `0.4.0` RC 及正式 `0.4.0`，不接受 `0.4.1`（含预发布）；保留原有三条版本线及已审查的两个精确 alpha，不额外放行其他 alpha。后续 RC 和正式版可安装，不代表已实测。Schemastery 新增稳定 `3.21.x`，匹配 rc.1 宿主的 `~3.21.0`。
- **预设与运行时**：发布的五份 Web 预设与 alpha.2 字节一致。插件按 `0.4.0` 版本三元组选择该版布局，具体能否安装仍由围栏决定。RC 的 Cordis 4.3 保留关联服务点号别名，Host/Client 可沿用旧版也能识别的写法。没有迁移插件投影或会话数据。
- **验证范围**：见[验证记录](VERIFICATION.md)。宿主的团队、会话搜索、PTC 执行与工作区等迁移不属于插件调用面；此版不改桌面安装。

## v0.4.3：DSH 0.4.0-alpha.2 源码适配

- **版本范围**：`engines.dsh` 和各 DSH peer 新增精确的 `0.4.0-alpha.2`，保留 alpha.1 和此前三条版本线，不放行后续 alpha、RC 或正式版。alpha.2 使用的 Schemastery `~3.20.2-alpha.4` 落在既有范围内。两版 alpha 的五套 Web 预设文件相同，现有预设和 `chat` 门控扩展到 alpha.2。
- **客户端**：标准 Web 组合已挂载拆分后的 [`client-commands`](https://unpkg.com/@deepseek-ai/dsh@0.4.0-alpha.2/docs/upgrade-guide/v0.4.0-alpha.2/client-commands/guide.zh.md) 和 [`input-trigger`](https://unpkg.com/@deepseek-ai/dsh@0.4.0-alpha.2/docs/upgrade-guide/v0.4.0-alpha.2/input-trigger/guide.zh.md)。插件继续使用宿主提供的 `commandUi` 和 `inputTriggers`；快捷项所依赖的原生命令源形状仍保留。不在旧宿主额外声明新版服务包。监控视图未使用此次移除或迁移的滚动标记。
- **原生压缩**：alpha.2 [改变了压力阈值和摘要预算](https://unpkg.com/@deepseek-ai/dsh@0.4.0-alpha.2/docs/upgrade-guide/v0.4.0-alpha.1/compaction-pressure-trigger/guide.zh.md)。关闭 ACP 后由该宿主的原生引擎决定，不用插件固定旧默认值；内置 ACP 仍沿用已适配的请求结束事件。没有更改日志或投影格式。
- **验证边界**：仅静态审查 alpha.2 的发布源码与迁移说明，未安装或启动 alpha.2。`0.3.0-rc.5` 的隔离 Web／假 provider 回归另见[验证记录](VERIFICATION.md)。

## v0.4.2：DSH 0.4.0-alpha.1 源码适配

- **安装围栏**：保留原有三条宿主版本线，`engines.dsh` 和各 DSH peer 仅新增精确的 `0.4.0-alpha.1`。Schemastery 补充 alpha.1 宿主使用的 `~3.20.2-alpha.3` 依赖线。未发布的 `0.4.0-rc.*` 不预先放行。
- **ACP**：按官方[请求结束事件迁移指南](https://unpkg.com/@deepseek-ai/dsh@0.4.0-alpha.1/docs/upgrade-guide/v0.3.0-rc.4/agent-request-finish-event/guide.zh.md)，两代事件共用原有溢出恢复逻辑。`agent/request-finish` 只对 provider 确认的上下文溢出申请恢复，成功、取消和其他错误继续交给宿主；仍需表层确实缩减后才重试。Stock 适配把可选的摘要暂停参数原样交还宿主。
- **预设**：alpha.1 的 `chat` 也纳入 ACP；`standard`、`ptc` 和 `cordis` 仅在宿主随附 `progress-updates` 时挂载它，不在 alpha.1 装回已移除的 Workflow 工具。原有四条现代预设门控也承认这个精确版本，保留 legacy 分支及既有插件的聊天模式行为。
- **客户端与数据**：复核了会话投影、命令、设置与 Remote 契约；alpha.1 保留[关联服务旧键名的兼容层](https://unpkg.com/@deepseek-ai/dsh@0.4.0-alpha.1/docs/upgrade-guide/v0.4.0-alpha.1/cordis-associate-colon/guide.zh.md)，故客户端继续使用 rc.5 可识别的历史拼法；后续 RC 若移除兼容层，再单独迁移。未改投影格式或会话日志。工作区、调度、辅助模型等迁移不在本插件调用面内。
- **验证边界**：`0.4.0-alpha.1` 仅核对已发布 npm 源码、清单与定向回归测试，未安装、启动或做 UI 实测；不推断后续 RC 已兼容。`0.3.0-rc.5` 的隔离宿主回归见[验证记录](VERIFICATION.md)。

## v0.4.0：围栏不变，增加 Desktop 趋势图试用记录

宿主版本围栏及 peer 依赖沿用 v0.3.4。DSH `0.3.0-rc.4` Desktop 上安装了本版候选并试用了趋势图界面；这不是对该宿主所有预设或所有 provider 的完整验收。完整 usage 历史重放及模型切换后的校准隔离覆盖在自动化测试中，详见[验证记录](VERIFICATION.md)。下列段落保留各历史版本发布时的验证范围。

## v0.3.4：围栏加入 0.3.0-* 线，`chat` 预设纳入覆盖

官方 npm 的 dist-tags：`latest` 仍是 `0.2.2-rc.5`，`next` 为 `0.3.0-rc.1`，`alpha` 为 `0.3.0-alpha.1`。本版把围栏扩展为三段（semver 的预发布匹配规则要求逐线分段）：

```text
>=0.2.2-0 <0.2.3-0 || >=0.2.3-0 <0.2.4-0 || >=0.3.0-0 <0.3.1-0
```

| 线路 | 版本 | schemastery | 宿主 Node | 状态 |
|---|---|---|---|---|
| 0.3.0 | alpha.1 | `~3.20.0-alpha.4` | `^24.22.3 \|\| >=26.13.1` | 静态审查，未实测 |
| 0.3.0 | **rc.1** | `~3.20.0`（解析为 3.20.0） | `^24.22.3 \|\| >=26.13.1` | **隔离宿主冒烟通过**；未在任何 DSH 0.3.0-* Desktop 实测，桌面实机验收仍只在 0.2.2-rc.5 |

**静态对比（0.2.3-alpha.4 → 0.3.0-rc.1，逐包源码 diff）**：`dsh-compaction`、`dsh-compaction-basic`、`dsh-commands`、`dsh-command-compact`、`dsh-token-meter`、`dsh-api-remotes`、`dsh-base`、`dsh-client-ui-input-trigger`、`dsh-client-ui-commands`、`dsh-client-ui-slots` 的 src 零差异。`dsh-session` 只新增 `rewind` 起源分类（monitor 不读该字段）。`dsh-session-projection` 内部驱动重构（检查点缓存行换为状态 meta），但 `ProjectionDefinition` 注册契约逐字段一致，`register` 用法不变。`dsh-agent-preset-registry` 新增 `chat` 预设文案、`agentPresetSelectable` 投影键和 `agent-preset/selected` 事件（monitor 的 fold 对未知事件保持原状态，vendored 引擎按保守 barrier 处理）。`dsh-web-app` 的四个预设内 compaction 组不变，根补丁只有新增行。

**新增 `chat` 预设的适配**：0.3.0 线的 Web 补丁插入第五个内置预设。本插件现在自带同 id `preset-chat` 覆盖行（内容镜像 rc.1 原生预设，compaction 组换为本插件参与者；整行带 `disabled` 门控，只在 `0.3.0-*` 宿主生效，rc.5 组合仍恰好四个预设）。协调器同时把「挂载完整性」的判定对象从静态白名单改为宿主实际报告的预设集合（cohort）：某个预设本版不存在就不再阻塞启用；存在但未托管仍按既有安全设计阻塞并显示原因。

**四处 alpha 适配门控扩展**：`tool-cordis`（standard）、PTC `customSkillDirs`、PTC 插件管理工具、cordis `tool-skill` 的 `excludedSkills` 原先只按 `0.2.3-` 前缀条件化；rc.1 的预设文件与 alpha.4 形状一致，这些行在 rc.1 上应为启用分支。门控谓词统一扩展为 `0.2.3-*` 或 `0.3.0-*`。预设 `order` 在 rc.1 因 chat 插入整体后移一位，覆盖行不再声明 `order`，继承宿主原生值（测试曾发现 `order` 上的 `!!js` 表达式在该 schema 校验环节不按数值求值，故弃用该写法）。

**0.3.0-rc.1 隔离冒烟**：使用与本仓库 rc.5 fixture 相同的隔离 home/假 provider 环境跑全部三阶段——五个预设（含 chat）热切换与 stock 命令禁用/恢复、双 peer 设置持久化与会话级后端差异、严格 Settings RPC 与修订冲突拒绝、模型 compress 工具落块并隐藏工具对、普通 fork 首个出站请求已含摘要、模型生成 T2/T3 父链与原文、provider 确认溢出前缩减、非法 ledger 出站前拒绝、JSONL 冷重启恢复与重启后读工具。**边界不变**：桌面实机的视觉与浏览器验收仍只在 0.2.2-rc.5 完成；把 rc.1 的围栏纳入只是允许安装尝试，不是完整运行时支持背书。

**Node 说明**：rc.1 声明 `engines.node ^24.22.3 || >=26.13.1`。实测该 CLI 在 Node 24.19（PATH）与 Electron-as-Node 24.21.0 下均可启动（engines 只是元数据，未强制自检）；但正式 0.3.0 Desktop 发行版自身的运行时要求以宿主发布说明为准，本插件不为此背书。本插件 Node 引擎仍为 `>=24.9`。

## v0.3.1：围栏覆盖全部已发布 0.2.2-* / 0.2.3-*，实机基线仍为 rc.5

v0.3.1 同时包含「来源与层级」返回按钮修复和版本围栏放宽。

**运行时保证没有变化**：桌面实机验证并保证可用的宿主**仍然只有 DSH 0.2.2-rc.5** 的 Desktop/Web 四个内置预设。放宽的是*可安装并尝试*的范围，不是实测范围。

官方 npm 当前 `latest` 与 `next` 都是 `0.2.2-rc.5`，`alpha` 是 `0.2.3-alpha.4`。已发布且落在新围栏内的版本如下（依赖线均逐版本从 registry 清单核对）：

| 线路 | 版本 | schemastery | 宿主 Node | 状态 |
|---|---|---|---|---|
| 0.2.2 | alpha.2、alpha.3 | `~3.18.6-alpha.x` | `>=24.9.0` | 仅安装尝试，未实测 |
| 0.2.2 | rc.1、rc.2、rc.3、rc.4 | `~3.19.0` | `>=24.9.0` | 仅安装尝试，未实测 |
| 0.2.2 | **rc.5** | `~3.19.0` | `>=24.9.0` | **实机验证，唯一保证基线** |
| 0.2.3 | alpha.1 | `~3.19.0` | `>=24.9.0` | 静态审查，未实测 |
| 0.2.3 | alpha.2、alpha.3 | `~3.20.0-alpha.1/2` | `^24.22.3 \|\| >=26.13.1` | 静态审查，未实测 |
| 0.2.3 | alpha.4 | `~3.20.0-alpha.3` | `^24.22.3 \|\| >=26.13.1` | 静态审查，未实测 |

没有稳定的 `0.2.2` 或 `0.2.3` 发布，因此围栏上界停在 `<0.2.4-0`，任何 0.2.4 及以上版本都在范围外。

**「静态审查」的确切含义**：本版只核对了已发布包里的 `package.json` 依赖清单、公开导出与宿主源码契约（`CompactionEngine` 方法族、`surfaceOp.replace` 的 `startSeq`/`endSeq`、`SettingsForms`、`conversation.view` 槽位、原生斜杠 `command` 来源、schemastery 的 `.volatile()` 语义）。**没有为任何非 rc.5 版本安装或启动宿主**，也没有在这些版本上跑过隔离冒烟。把它们列进围栏是为了让用户能装上去试用并回报问题，而不是兼容性背书。

清单中的范围必须**按补丁元组分段**书写，这是 semver 的预发布匹配规则决定的——单个 `>=0.2.2-0 <0.2.4-0` 不会匹配 `0.2.3-alpha.1`，因为比较器没有同主次补丁元组：

```text
>=0.2.2-0 <0.2.3-0 || >=0.2.3-0 <0.2.4-0
```

`@deepseek-ai/schemastery` 同步覆盖三条依赖线（分别对应 0.2.2 的 alpha、rc 与 0.2.3-alpha.4）：

```text
>=3.18.6-0 <3.18.7-0 || >=3.19.0-0 <3.20.0-0 || >=3.20.0-0 <3.21.0-0
```

- 宿主契约沿用已有接口：`sessionProjections.register`、`conversation.view`、`SettingsForms`、`conversation.input` 与原生斜杠 `command` 来源。本版没有新增宿主依赖。
- 0.2.3 的工具改名与技能目录差异已在 `cordis.patch.yml` 中按 `0.2.3-` 前缀条件化；0.2.2 各 rc 不具备这些差异，一律走原分支，与 rc.5 行为一致。
- Node 引擎仍为 `>=24.9`（rc.5 的要求）。0.2.3-alpha.4 宿主自身要求 `^24.22.3 || >=26.13.1`，使用该宿主时需自行满足。
- 「来源与层级」返回逻辑改为恢复被弹出的祖先锚点；空栈时保持浮窗不关闭。

## v0.3.0：rc.5 运行验证，围栏不变

v0.3.0 是界面与生命周期修复版本，**没有放宽 DSH 版本围栏**：唯一运行时保证基线仍是 **DSH 0.2.2-rc.5** 的 Desktop/Web 四个内置预设，版本范围和 peer 依赖与 v0.2.3 完全相同。（此段描述 v0.3.0 当时的状态，围栏已在 v0.3.1 放宽。）

- 宿主契约没有新增依赖。本版用到的仍是已有的 `sessionProjections.register`、`conversation.view`、`SettingsForms`、`conversation.input` 与原生斜杠来源。
- 投影 `stateVersion` 由 1 升到 2（新增 `summaryText`）。这是插件自身的缓存键，不是宿主 ABI；旧检查点会被宿主丢弃并按会话日志重放一次，不需要迁移或人工干预。
- 卸载卡死修复只改变协调器的关闭路径，不改变任何 DSH 接口语义。
- alpha 结论沿用 v0.2.3 的静态审查记录，**未在任何 DSH 0.2.3-* Host 实测**，不承诺 alpha 兼容。

## v0.2.3：rc.5 运行验证与 alpha.4 静态适配

官方 npm 的 `latest` 为 **0.2.2-rc.5**，`alpha` 为 **0.2.3-alpha.4**。rc.5 通过隔离 Web 宿主回归。alpha.4 的结论来自公开发布包的源码和清单，运行兼容性待验证。版本范围和依赖围栏沿用 v0.2.2。alpha.4 的宿主要求 Node `^24.22.3 || >=26.13.1`。参见 [npm 发布清单](https://www.npmjs.com/package/@deepseek-ai/dsh/v/0.2.3-alpha.4)。

- 从 alpha.3 起，标准与 PTC 预设使用 `dsh-tool-document`，PTC 使用 `dsh-tool-registry-ptc`。插件按 Web 宿主清单选择这两对新旧工具模块。rc.5 仍使用 `dsh-tool-office` 和 `dsh-tool-executor-ptc`。
- rc.5 与 alpha.4 都通过原生 `command` 来源产生菜单候选。快捷项跟随该来源筛选后的 `/acp-prune` 行。若未来版本更改内部来源结构，三个扩展快捷项会保持隐藏。

## v0.2.2：已验证基线与预发布试用范围

v0.2.2 is a UI-only fix release on top of v0.2.1: it resets the shared conversation scrollport when the context tab mounts, so the tab no longer opens at the chat tab's leftover offset. The host-version fence, peers and runtime guarantees are unchanged from v0.2.1.

内置 ACP 在 v0.2.2 保持 **DSH 0.2.2-rc.5** 为唯一运行时测试且保证兼容的宿主。版本围栏也允许安装并尝试 DSH `0.2.3-*` 预发布版，但**没有任何 0.2.3 预发布版经过安装或运行时测试，兼容性不作保证**。 This includes future 0.2.3 alphas beyond the source-reviewed tags. DSH 0.2.2 stable and 0.2.3 stable are intentionally outside the declared range pending separate review.

The manifest range is:

```text
0.2.2-rc.5 || >=0.2.3-0 <0.2.3
```

Each direct DSH peer uses that same range. `@deepseek-ai/schemastery` accepts `3.19.0` (rc.5) or the `3.20.0` prerelease line (the reviewed alpha.2 tag uses `3.20.0-alpha.1`). The plugin's Node engine remains `>=24.9` to preserve rc.5. **The DSH 0.2.3-alpha.2 Host itself** requires Node `24.22.3+` within 24.x, or `26.13.1+`.

### Alpha source review only / alpha 仅静态审查

The official [0.2.3-alpha.1 notes](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.1) describe Cordis Core 4 / Loader / Include changes, new plugin configuration visibility and live volatile sync, module export cleanup, CSS module output changes, and the session-status package move. The [alpha.2 notes](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.2) raise the Host Node requirement. Source-reviewed rc.5-to-alpha.2 contracts retain the `CompactionEngine` method family, `surfaceOp.replace` with `startSeq`/`endSeq`, SettingsForms `mutate`, agent-preset inspection, the Typert `remote-info` public export, and the `conversation.view` slot used here. Schemastery 3.20.0-alpha.1 retains the `.volatile()` and transform semantics used by this plugin. These are source/manifest findings, **not a runtime test or support guarantee**.

The copied rc.5 Web preset configuration differs from alpha.2 in a few rows: `standard` adds `tool-cordis`; `ptc` adds the bundled skill path and conditional plugin-manager access; `cordis` excludes two built-in skills from the `/skill` tool. These preview-only rows/config values are gated on the Host's `0.2.3-*` package version so rc.5 keeps its prior preset behavior. Custom compositions and later alpha changes remain outside the guarantee. The plugin uses its own inline CSS, not Host CSS Modules, and does not consume the moved session-status UI package.

No alpha Host is launched for this project. Before relying on ACP on any `0.2.3-*` build, assume it may fail or behave differently; use a disposable profile and report any failure rather than treating this preview range as proof. The verified baseline remains rc.5.

## v0.2.0: rc.5 exact-host release

The built-in ACP changes host preset composition and adds a settings and command adapter. v0.2.0 declared **DSH 0.2.2-rc.5 only**, for the four shipped Desktop/Web presets, with **Node ≥24.9**. It was exercised on rc.5 in isolated fake-provider tests and in Desktop use. This historical verification does not extend to alpha builds. See [built-in ACP](BUILT-IN-ACP.md) for setup and boundaries.

The remainder of this document describes the historical **read-only v0.1.x** monitor and does not widen the built-in engine's tested compatibility.

## v0.1.x: declared range / 旧版声明范围

Since plugin **0.1.5**:

```text
>=0.2.2-rc.1 <0.2.3-0
```

- **DSH 0.2.2-rc.3: exercised locally.** The monitor's installed-host projection integration and ordinary UI use were checked, including recognition of a committed T1 block produced by the separate `billion-context-dsh` backend. This is not a comprehensive browser, platform, fork-first-request, restart, or proxy-migration test.
- **DSH 0.2.2-rc.5: the monitor was exercised locally in the live Desktop environment and its read-only monitoring path operated normally.** This confirms the monitor on rc.5 only; it does not mean the monitor performed a compaction or validate the optional backend's general compatibility.
- **Separate backend check:** on rc.5, `billion-context-dsh v0.2.272` (after a temporary version exemption) performed one live T1 compaction, reporting about 19.8K tokens reclaimed. That behavior belongs to `billion-context-dsh`, not `dsh-context-monitor`; it was a smoke test, not restart or fork-first-provider-request E2E.
- **DSH 0.2.2-rc.1 and 0.2.2-rc.2: source-reviewed candidates, NOT runtime-tested.** Their published sources expose the required projection, session hooks and conversation tab contract. No old host was installed or launched for this investigation.
- **DSH 0.2.2-rc.4 and the eventual 0.2.2 stable: NOT runtime-tested.** Their inclusion in the declared range is based on the same-patch-line contract assumption; they were not individually reviewed here.
- **0.2.2 alpha/beta builds, versions below 0.2.2-rc.1, and 0.2.3 or newer (including its prereleases): outside the declared range.** No claim of support is made. Future release lines should be reviewed before widening again.

中文摘要：监控插件在 **0.2.2-rc.3 和 rc.5** 均有本机实测；rc.5 的只读监控路径运行正常。rc.1 / rc.2 仅静态核对，rc.4 和 0.2.2 正式版未经实测。另一次约 19.8K token 的 T1 压缩由 `billion-context-dsh v0.2.272` 在临时豁免后执行，**不是监控插件的压缩能力**。

## Why not declare every older version? / 为什么不无限向下兼容？

The projection API already existed in the older tags inspected (`0.1.7-rc.2`, `0.2.0-rc.2`, `0.2.1-rc.5`). However, their `ProjectionDefinition.wire` and registration code retain only `viewSchema` and `view`: they do **not** support `summary: false`.

This monitor uses `summary: false` to keep its usage-sample history and up-to-400-block payload out of session-list summary snapshots. Older registries silently ignore the extra field and include the payload in summaries. A panel might still render, but that is not equivalent to satisfying the current performance contract. Supporting those releases would need a separate bounded/summary-safe compatibility design and testing; a broad engine range alone is not a fix.

旧版并非已证实“完全不能运行”；问题是缺少本插件依赖的摘要流量隔离能力。因此本次选择有证据的 rc.1 下限，不为扩大覆盖面而静默牺牲性能或声称旧版已支持。

## Reviewed contracts / 已核对契约

The following upstream sources were read at **both** `dsh-v0.2.2-rc.1` and `dsh-v0.2.2-rc.2` and compared against the installed rc.3 contract:

- [`session-projection/src/index.ts` (rc.1)](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.1/packages/session/session-projection/src/index.ts#L83-L132): `register`, JSON fold state, Zod state/wire schemas, `stateVersion`, and `wire.summary`. Between rc.1 and rc.2 the fetched file differed only in the explanatory `stateVersion` comment, not implementation.
- [`token-meter/src/usage-projection.ts` (rc.1)](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.1/packages/llm/token-meter/src/usage-projection.ts): `tokenUsage` disjoint buckets and `contextPressure` fields. The rc.1 and rc.2 source files were byte-identical in this comparison.
- [`ui-session/src/client/index.ts` (rc.1)](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.1/packages/client/ui-session/src/client/index.ts#L166-L185): session-scoped `useProjection` standard prop.
- [`ui-conversation` slot contract (rc.1)](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.1/packages/client/ui-conversation/src/client/contract/slots.ts): session-list `conversation.view` slot. Its [registration code](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.1/packages/client/ui-conversation/src/client/apply.ts) also uses the same locale registration and view-tab enumeration pattern.
- [`api/remotes/src/client/index.ts` (rc.1)](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.1/packages/api/remotes/src/client/index.ts): application assembly imports and mounts `pluginInventoryRemote`. It remains optional to this plugin; errors produce an explicit unknown reason.
- Published conversation browser artifacts for rc.1 / rc.2 / rc.3 contain `useProjection` calls. The inspected rc.2 and rc.3 conversation browser artifacts were identical; rc.1's artifact was different, so this is not a claim that the entire clients are identical.

Earlier comparison references: [0.2.1-rc.5 registry](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.1-rc.5/packages/session/session-projection/src/index.ts#L49-L92), [0.2.0-rc.2 registry](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.0-rc.2/packages/session/session-projection/src/index.ts#L49-L92), [0.1.7-rc.2 registry](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.7-rc.2/packages/session/session-projection/src/index.ts#L49-L92).

The installed upgrade-guide index for the rc.1-to-current interval was also reviewed. Its listed account, Forge, CUA, terminal, request-mutation and provider-authentication changes are not APIs this read-only plugin consumes. It does not replace `Session.append`, mutate requests or draw shell overlays; no migration was applied on the basis of unrelated guides.

## Semver and fallback / 版本匹配与降级

The lower comparator explicitly names the **0.2.2 prerelease tuple**. Tests use normal `semver.satisfies()` without `includePrerelease`: rc.1 / rc.2 / rc.3 / rc.4 and stable 0.2.2 match; the unchanged declared range also admits rc.5, which has now been exercised locally for the monitor's read-only path. 0.2.1-rc.5, 0.2.2-alpha.3 and 0.2.3-alpha.1 do not match. A broad-looking range starting on an unrelated prerelease tuple is not equivalent.

The range is for this **monitor**, not a promise about billion-context-dsh's own engine constraints. ACP metadata support was reviewed with `billion-context-dsh v0.2.272` ledger version 1. Other backend releases are not runtime-verified here; unsupported metadata is shown as generic summary records.

Missing token-meter views show unavailable values; missing inventory shows unknown status; absent ACP backend retains generic metrics. A missing **required** projection service leaves the host plugin waiting/inactive. A custom preset lacking the expected session hook or conversation slot is not guaranteed by the version range alone. Do not use force-install/version exemptions as evidence of compatibility.

## Reproduction / 复查方式

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run check
```

`test/compatibility.test.mjs` verifies positive/negative engine matches and lockfile consistency. `semver` is a development-only dependency, not a production dependency. Optional host integration is described in [VERIFICATION.md](VERIFICATION.md). Downloaded upstream research artifacts remain local and ignored by Git; public documentation links to the original version-pinned sources instead.
