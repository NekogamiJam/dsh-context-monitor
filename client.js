window.__ModuleLoader__.load({
  id: 'dsh-context-monitor',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'local.contextMonitor';
    const ACP_FORM = 'context-monitor-acp';
    const PRESETS = {
      preserve: [0.55,0.78,0.93], relaxed: [0.50,0.75,0.90], balanced: [0.45,0.70,0.85], efficient: [0.40,0.60,0.78], aggressive: [0.30,0.50,0.70]
    };
    const ACP_DEFAULTS = { enabled:true, nudgeMinContextLimitPct:.45, nudgeMaxContextLimitPct:.70, nudgeEmergencyThresholdPct:.85, autoNudge:true, autoTools:true, autoCommand:true, autoModelContextLimit:true, maxOverflowRetries:1, coreOverrides:{}, prompts:{} };
    const stableJson = value => Array.isArray(value) ? value.map(stableJson) : value && typeof value==='object' ? Object.fromEntries(Object.keys(value).sort().map(key=>[key,stableJson(value[key])])) : value;
    const zh = {
      tab: '上下文', title: '上下文', subtitle: '上下文监控 · 内置 ACP 默认接管压缩',
      loading: '正在读取宿主投影…', noProjection: '监控投影暂不可用。请确认插件宿主已启用并刷新页面；对话仍可正常使用。',
      current: '当前上下文估算', last: '最近请求输入', requests: '已记录 usage 样本', totalInput: '累计输入（宿主记录）', cacheRead: '累计缓存读取', output: '累计输出', hit: '窗口内缓存读取比例',
      window: '上下文窗口', unavailable: '暂无数据', unknownValue: '未知', estimate: '宿主估算，非出站实测', actual: 'Provider usage · 不含输出',
      pressureNote: '水位估算来自 DSH contextPressure；最近请求输入来自 provider usage。分子与窗口可能来自不同时间点，换模型后尤其需要留意。此页不捕获 HTTP 出站消息，也不能证明 fork 首请求正确。',
      trend: '上下文水位变化', cacheTrend: '缓存读取比例变化', sampleNote: '按请求结算样本排列；只包含有显式 usage 的 assistant/message，不包含仅失败 attempt 的 usage。红色虚线为已替换的原生压缩检查点。',
      inputLegend: '总输入', cacheLegend: '其中缓存读取', capLegend: '当前窗口（仅参考）', foldLegend: '压缩检查点',
      noSamples: '尚无已完成请求的 usage 样本。开始对话后自动更新，不需要为监控额外调用模型。',
      viewportHint: '滚轮或双指捏合缩放（以指针位置为中心），按住拖动平移；拖到最右侧恢复跟随最新样本。键盘：方向键平移，＋/− 缩放。默认显示近 600 条样本。',
      resetView: '重置视图', windowCount: '当前窗口：', samplesUnit: '条样本',
      ratioNote: '窗口内比例 = 缓存读取总量 / 全部样本的输入总量（未缓存输入 + 缓存读取 + 缓存写入）。缓存字段缺失按 0 计；这是 token 比例，不是请求命中率、费用节省或 KV 缓存驻留率。',
      structure: '压缩结构', records: '摘要记录', resident: '当前保留', folded: '已被替换', uncommitted: '未见检查点', unknownStatus: '表层状态未知',
      noBlocks: '本会话没有原生压缩摘要记录。旧 bili 的代理数据库不会自动导入。', search: '筛选主题或块引用', all: '所有层级', generic: '通用 / 未知层级',
      block: '块 / 主题', tier: '层级', span: '源范围', size: '替换规模 → 摘要估算', parents: '来源块', showParents:'展开全部来源', hideParents:'收起', openLineage:'查看蒸馏来源', lineageTitle:'来源与层级', lineageNote:'此块蒸馏吸收了下列块。保留中的排在前面，其次按块序号排序；被替换的块仍可从会话日志恢复。', closeDialog:'关闭', backDialog:'返回', summaryTitle:'摘要正文', noSummaryBody:'此块没有可显示的摘要正文。', summaryTruncated:'摘要较长，仅显示开头部分；完整内容仍在会话日志中。', footResident:'已在表层生效', footFolded:'已并入更上层的摘要', footUncommitted:'未观察到检查点', footUnknown:'表层状态未知', state: '状态', time: '时间', noTopic:'无主题',
      sizeNote: '原文规模为日志 shadowedTokenCount（宿主/插件计价）；摘要按文本字符 ÷ 4 粗估，非 provider 实测。分层折叠会重复涉及旧块，禁止把各行相加当“累计节省”。摘要正文只在本页按需展开，每块最多保留 4000 字符，完整内容仍在会话日志；主题与摘要都可能包含会话信息，分享截图前请先脱敏。',
      unknownLedger: '检测到不支持的 ACP 元数据版本，已退回通用摘要记录。', partial: '摘要记录展示有上限：最多保留 400 个，更早的记录不再展示；usage 样本完整保留。计数与表层状态可能仅覆盖保留记录。',
      more: '显示更多记录', emptyFilter: '没有匹配的压缩记录。', genericBlock: '原生摘要', transactionOpen: '事务未闭合', transactionError: '事务记录有错误',
      method: '指标口径与安全边界', methodText:'回放会话投影并检测当前会话后端；监控页本身不发起模型请求、不读取旧代理数据库。压缩由内置 ACP 后端执行（默认开启，可在设置中停用）。无法确认后端时仍保留通用指标。',
      trendData: '查看近期请求数据', seq: '日志 seq', input: '总输入', cache: '缓存读', sampleHit: '缓存读比例', route: '路线',
      readonly: '内置 ACP', pending: '请求进行中时显示上一结算样本', historical: '包含继承的历史事件，不是当前子会话的独立账单',
      settingsTitle:'上下文监控',acpWarning:'不建议同时启用其他上下文压缩插件，以免发生冲突。',acpConflict:'检测到其他压缩后端。请先在插件管理器中停用冲突插件。',acpUnmanaged:'有未接入内置 ACP 的预设或旧会话修订；未切换后端。',acpActivationFailed:'后端切换失败，请检查有效的 profile 与预设配置。',acpInvalidAdvanced:'高级 ACP 配置无效，保留上一套有效设置。',acpAdvancedWarning:'不理解这些选项时请保留默认值。',acpApplied:'设置已应用。',acpSuperseded:'此设置已被另一次修改取代。',acpSavedBlocked:'设置已保存，但内置 ACP 未能按请求启用。', settingsDescription:'配置本机 DSH 的 ACP 行为；保存的是 Host 设置草稿，不会执行 JavaScript。', acpLoading:'正在读取 ACP 设置…', acpUnavailable:'Host 尚未提供 context-monitor-acp 设置或当前连接不可写。', acpEnabled:'启用 ACP', acpAutoNudge:'自动提醒', acpAutoTools:'自动工具', acpAutoCommand:'自动命令', acpAutoModel:'自动模型上下文上限', acpLimit:'模型上下文上限（留空表示不提交字段）', acpRetries:'溢出重试次数', acpThresholds:'Nudge 阈值（最小 / 最大 / 紧急）', acpPreset:'预设', acpCustom:'自定义',preserveHelp:'尽量保留上下文，接近上限才提醒。',relaxedHelp:'轻度压缩，比 preserve 稍早提醒。',balancedHelp:'默认平衡，与原插件的开箱阈值一致。',efficientHelp:'更勤修剪，减少 token 占用。',aggressiveHelp:'更早、更频繁地压缩。', acpApply:'应用', acpDiscard:'撤销草稿', acpDirty:'有未应用草稿', acpSaved:'设置已写入；正在等待 Host 生效状态。', acpSaveFailed:'应用失败或版本冲突；草稿已保留，请核对后重试。', acpStatusUnavailable:'运行状态不可用；不代表应用成功。', acpEffective:'有效', acpBlocked:'被阻止', acpPending:'切换中 / 等待 Host', acpPhase:'Host 阶段', acpReason:'原因', acpAdvanced:'高级选项',acpResetAdvanced:'恢复高级默认值', acpCoreOverrides:'coreOverrides JSON', acpPrompts:'prompts JSON', acpInvalidJson:'JSON 格式无效。', acpInvalidNumber:'数值无效。', acpGrowthInterval:'普通提醒增长间隔（tokens，留空用内核默认）',acpGrowthIntervalHelp:'两次普通提醒之间要求的最小上下文增长量；留空表示沿用内核的自适应间隔。',acpNudgeMessagesNormal:'普通提醒文案（留空用内置默认）',acpNudgeMessagesEmergency:'紧急提醒文案（留空用内置默认）',acpNudgeMessagesHelp:'纯文本正文，不解析 {pct} 等模板占位符；每条上限 2000 字符，空白等同恢复默认。',acpNudgeMessagesTooLong:'提醒文案超过 2000 字符上限。',acpGrowthConflict:'与 coreOverrides.nudge 的 minGrowthFloor/minGrowthRatio 冲突，请只保留一处。',acpMessagesConflict:'与 prompts.nudge 的同名模板冲突，请只保留一处。', acpStatus:'状态',acpStatusUsage:'查看压缩块和当前占用，无需参数',acpCompressUsage:'压缩范围：起始 seq、结束 seq、摘要',acpDecompressUsage:'读取压缩块：块 ID [偏移] [条数]', acpCompress:'压缩', acpDecompress:'解压', acpHint:'通过 Host 的 /acp-prune 命令提交；选取菜单项会进入命令模式。', builtInAcp:'内置 ACP', thirdParty:'第三方供应方', acpRebase:'保留草稿并基于最新版本重试', acpRequested:'请求启用', upstream:'上游项目',
       acpShortcuts:'显示 ACP 命令快捷项',
       acpShortcutsHelp:'一起显示 status、compress 和 decompress，仅在斜杠菜单显示 /acp-prune 时出现。',
       sessionBackend:'压缩后端', sessionBuiltin:'内置 ACP（billion-context-dsh）', sessionStock:'DSH 原生压缩', sessionExternal:'外部压缩后端', sessionSwitching:'切换中', sessionNone:'当前会话未加载', sessionUnknown:'当前会话未确认', acpProfileScope:'此处显示全局设置。当前会话实际使用的后端请查看「上下文」。', checkBackend:'重新检测'
    };
    const en = {
      tab:'Context',title:'Context',subtitle:'Context monitoring · built-in ACP takes over compaction by default',loading:'Reading host projection…',noProjection:'Monitor projection unavailable. Check the host plugin and refresh. Conversation remains available.',current:'Projected context',last:'Latest request input',requests:'Recorded usage samples',totalInput:'Cumulative input (host)',cacheRead:'Cache reads (host)',output:'Output (host)',hit:'Cache-read share in range',window:'Context window',unavailable:'No data',unknownValue:'Unknown',estimate:'Host estimate, not outgoing measurement',actual:'Provider usage · excludes output',pressureNote:'Projection uses DSH contextPressure. Latest input uses provider usage. Numerator and capacity may be sampled at different times, especially after route changes. This view does not capture HTTP requests or verify a fork’s first request.',trend:'Context history',cacheTrend:'Cache-read share history',sampleNote:'Settled requests with explicit assistant/message usage only; failed-attempt-only usage is excluded. Red dashed markers show committed native summary replacements.',inputLegend:'Total input',cacheLegend:'Cache reads',capLegend:'Current capacity (reference)',foldLegend:'Compaction',noSamples:'No settled usage samples yet. Updates during normal conversation with no additional model calls.',viewportHint:'Wheel or two-finger pinch zooms around the pointer; drag pans without changing the sample scale. Drag to the right edge to resume following the newest sample. Keyboard: arrow keys pan, +/− zoom. The newest 600 samples are shown by default.',resetView:'Reset view',windowCount:'Current window: ',samplesUnit:'samples',ratioNote:'Window share = total cache reads / total input across all samples (uncached input + cache reads + cache writes). Missing cache fields count as zero. This is a token share, not request hit rate, monetary savings or KV residency.',structure:'Compaction structure',records:'Summary records',resident:'Retained',folded:'Replaced',uncommitted:'No checkpoint observed',unknownStatus:'Surface state unknown',noBlocks:'No native summary records. Old bili proxy state is not automatically imported.',search:'Filter topics or block references',all:'All tiers',generic:'Generic / unknown tier',block:'Block / topic',tier:'Tier',span:'Source range',size:'Replaced → summary estimate',parents:'Source blocks',showParents:'Show all sources',hideParents:'Collapse',openLineage:'View distilled sources',lineageTitle:'Sources and tiers',lineageNote:'The blocks this one was distilled from. Retained blocks come first, then block order; replaced blocks remain recoverable from the session log.',closeDialog:'Close',backDialog:'Back',summaryTitle:'Summary body',noSummaryBody:'This block has no summary body to show.',summaryTruncated:'The summary is long; only its beginning is shown. The full text stays in the session log.',footResident:'Live on the surface',footFolded:'Folded into a higher summary',footUncommitted:'No checkpoint observed',footUnknown:'Surface state unknown',state:'Status',time:'Time',noTopic:'No topic',sizeNote:'Source size is logged shadowedTokenCount; summary size is text characters / 4, not provider measured. Nested folds overlap: row sizes must not be summed as cumulative savings. Summary bodies are shown on demand in this page only, capped at 4000 characters per block; the full text stays in the session log. Topics and summaries can both carry private conversation content, so scrub before sharing a screenshot.',unknownLedger:'Unsupported ACP metadata version; generic summary records remain available.',partial:'Summary records are bounded: only the latest 400 are kept, older ones are not shown. Usage samples are kept in full. Counts and surface state may cover only retained records.',more:'Show more records',emptyFilter:'No matching compaction records.',genericBlock:'Native summary',transactionOpen:'Transaction not closed',transactionError:'Transaction recorded an error',method:'Measurement and safety',methodText:'Read-only session projections and a live backend check. The monitor does not send model requests, change prompts, or read a legacy proxy database. Generic telemetry remains available when the backend cannot be confirmed.',trendData:'Recent request data',seq:'Log seq',input:'Total input',cache:'Cache read',sampleHit:'Cache-read share',route:'Route',readonly:'Built-in ACP',pending:'While streaming, shows the previous settled sample',historical:'Includes inherited history; not a separate bill for the current child session',
      settingsTitle:'Context monitor',acpWarning:'Do not enable other context compaction plugins alongside this engine.',acpConflict:'Another compaction backend was detected. Disable the conflicting plugin first.',acpUnmanaged:'A preset or an older session revision is not managed by the built-in engine.',acpActivationFailed:'Backend switch failed. Check the effective profile and presets.',acpInvalidAdvanced:'Invalid advanced ACP settings. The last effective configuration was retained.',acpAdvancedWarning:'Keep the defaults unless you understand these options.',acpApplied:'Settings applied.',acpSuperseded:'Another edit superseded these settings.',acpSavedBlocked:'Settings saved, but the ACP engine could not activate as requested.',settingsDescription:'Configure DSH built-in ACP behavior. Advanced values are validated JSON, never executed.',acpLoading:'Loading ACP settings…',acpUnavailable:'Host does not serve context-monitor-acp settings or this connection is not writable.',acpEnabled:'Enable ACP',acpAutoNudge:'Automatic nudges',acpAutoTools:'Automatic tools',acpAutoCommand:'Automatic commands',acpAutoModel:'Automatic model context limit',acpLimit:'Model context limit (blank leaves field unset)',acpRetries:'Overflow retries',acpThresholds:'Nudge thresholds (min / max / emergency)',acpPreset:'Preset',acpCustom:'Custom',preserveHelp:'Keep more context; nudge near the limit.',relaxedHelp:'Nudge slightly earlier than preserve.',balancedHelp:'Default balance, using the original engine thresholds.',efficientHelp:'Prune more often to reduce token pressure.',aggressiveHelp:'Prune earlier and more often.',acpApply:'Apply',acpDiscard:'Discard draft',acpDirty:'Unapplied draft',acpSaved:'Settings written; waiting for Host effective status.',acpSaveFailed:'Apply failed or revision conflicted; draft preserved for review.',acpStatusUnavailable:'Runtime status unavailable; this does not mean Apply succeeded.',acpEffective:'Effective',acpBlocked:'Blocked',acpPending:'Switching / waiting for Host',acpPhase:'Host phase',acpReason:'Reason',acpAdvanced:'Advanced options',acpResetAdvanced:'Restore advanced defaults',acpCoreOverrides:'coreOverrides JSON',acpPrompts:'prompts JSON',acpInvalidJson:'Invalid JSON.',acpInvalidNumber:'Invalid number.',acpGrowthInterval:'Normal nudge growth interval (tokens; blank = kernel default)',acpGrowthIntervalHelp:'Minimum context growth required between normal nudges; blank keeps the kernel adaptive interval.',acpNudgeMessagesNormal:'Normal nudge message (blank = built-in default)',acpNudgeMessagesEmergency:'Emergency nudge message (blank = built-in default)',acpNudgeMessagesHelp:'Plain text; {pct}-style placeholders are not expanded. Each entry is capped at 2000 characters; blank restores the default.',acpNudgeMessagesTooLong:'A nudge message exceeds the 2000-character limit.',acpGrowthConflict:'Conflicts with coreOverrides.nudge minGrowthFloor/minGrowthRatio; keep only one.',acpMessagesConflict:'Conflicts with the prompts.nudge template of the same key; keep only one.',acpStatus:'Status',acpStatusUsage:'Show blocks and context usage; no arguments',acpCompressUsage:'Compress a range: start seq, end seq, summary',acpDecompressUsage:'Read a block: block ID [offset] [limit]',acpCompress:'Compress',acpDecompress:'Decompress',acpHint:'Submits through the Host /acp-prune command; selecting a menu item enters command mode.',builtInAcp:'Built-in ACP',thirdParty:'Third-party provider',acpRebase:'Keep draft and retry on latest revision',acpRequested:'Requested enabled',upstream:'Upstream projects',
       acpShortcuts:'Show ACP command shortcuts',
       acpShortcutsHelp:'Show status, compress and decompress together whenever /acp-prune appears in the slash menu.',
       sessionBackend:'Compression backend', sessionBuiltin:'Built-in ACP (billion-context-dsh)', sessionStock:'DSH native compaction', sessionExternal:'External compaction backend', sessionSwitching:'Switching', sessionNone:'Not loaded for this session', sessionUnknown:'Not confirmed for this session', acpProfileScope:'These are profile-wide settings. See Context for the current session’s actual backend.', checkBackend:'Check again'
    };
    const css = `
.dcm{height:100%;min-height:0;overflow:auto;box-sizing:border-box;padding:24px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);font-size:13px;line-height:1.6;container-type:inline-size}
.dcm *{box-sizing:border-box}.dcm-inner{max-width:1160px;margin:0 auto;display:flex;flex-direction:column;gap:18px}.dcm h2{font-size:23px;line-height:1.3;letter-spacing:-.4px;margin:0}.dcm h3{font-size:15px;line-height:1.4;margin:0;font-weight:600}.dcm p{margin:0}.dcm-muted{color:var(--dsw-alias-label-tertiary);font-size:12px}.dcm-header,.dcm-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.dcm-title{display:flex;gap:10px;align-items:center}.dcm-tag{border:1px solid var(--dsw-alias-border-l4);border-radius:20px;padding:2px 9px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dcm-card{padding:18px;border:1px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l4));background:var(--dsw-alias-settings-card-fill,var(--dsw-alias-bg-layer-2));border-radius:16px;min-width:0}.dcm-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.dcm-stat{border:1px solid var(--dsw-alias-border-l4);border-radius:12px;padding:14px;min-width:0;background:var(--dsw-alias-bg-layer-1)}.dcm-value{font-size:24px;font-weight:650;letter-spacing:-.5px;font-variant-numeric:tabular-nums;margin-top:6px;overflow-wrap:anywhere}.dcm-value small{font-size:12px;font-weight:400;letter-spacing:0;color:var(--dsw-alias-label-tertiary)}
.dcm button,.dcm select,.dcm input,.dcm textarea{font:inherit;border:1px solid var(--dsw-alias-border-l3);border-radius:8px;padding:6px 10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);min-height:34px}.dcm fieldset{border:0;padding:0;margin:0;min-width:0}.dcm legend{font-weight:600;margin:10px 0}.dcm-control{display:flex;align-items:center;gap:9px;min-height:36px}.dcm-control input[type=checkbox]{min-width:18px;flex:none;accent-color:var(--dsw-alias-state-business-primary)}.dcm-control-stack{align-items:stretch;flex-direction:column;gap:4px;min-width:min(100%,220px)}.dcm-control-stack input,.dcm-control-stack textarea,.dcm-control-stack select{width:100%;min-width:0;max-width:100%}.dcm-control-stack textarea{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;resize:vertical}.dcm-control-row{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}.dcm-status-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.dcm-status-grid>div{overflow-wrap:anywhere;padding:10px;border:1px solid var(--dsw-alias-border-l4);border-radius:10px;min-width:0}.dcm-status-grid p{overflow-wrap:anywhere}.dcm-settings{height:auto;min-height:100%;overflow:auto}.dcm-settings .dcm-inner{max-width:960px}.dcm-settings fieldset{display:flex;flex-direction:column;gap:10px}.dcm-settings .dcm-bar{justify-content:flex-start}.dcm-settings .dcm-bar>div{margin-left:auto}@container(max-width:540px){.dcm-settings{padding:14px}.dcm-control-row>.dcm-control-stack{flex:1 1 100%}.dcm-settings .dcm-bar>span{flex:1 1 100%}.dcm-settings .dcm-bar>div{margin-left:0}}\n.dcm button,.dcm select,.dcm input{font:inherit;border:1px solid var(--dsw-alias-border-l3);border-radius:8px;padding:6px 10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);min-height:34px}.dcm button{cursor:pointer}.dcm button:disabled{opacity:.55;cursor:default}.dcm button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.dcm :is(button,select,input,summary):focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.dcm input{min-width:140px;max-width:100%;flex:1}.dcm-filter{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.dcm-chart-block{margin:12px 0 6px}.dcm-chart-cap{text-align:right;margin-bottom:8px!important;overflow-wrap:anywhere}.dcm-chart-layout{display:grid;grid-template-columns:max-content minmax(0,1fr);column-gap:10px;row-gap:6px;min-width:0}.dcm-yaxis{height:190px;min-width:5ch;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end;font-size:11px;line-height:12px;white-space:nowrap;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}.dcm-chart{display:block;width:100%;height:190px;min-width:0;overflow:visible}.dcm-chart path,.dcm-chart line{vector-effect:non-scaling-stroke}.dcm-chart-times{grid-column:2;display:flex;justify-content:space-between;gap:12px;font-size:11px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;min-width:0}.dcm-chart-times time{min-width:0;overflow-wrap:anywhere}.dcm-chart-times time:last-child{text-align:right}
/* Hover tooltip: mouse-only info card. The wrapper is the bounded coordinate
   space, max-inline-size keeps the card inside the plot, and pointer-events
   stays off so the card can never intercept pan, pinch or wheel gestures. */
.dcm .dcm-chart-plot{position:relative;min-inline-size:0}
.dcm .dcm-cursor{stroke:var(--dsw-alias-label-tertiary)}
.dcm .dcm-tip{position:absolute;top:4px;z-index:5;display:flex;flex-direction:column;gap:2px;padding:7px 9px;border:1px solid var(--dsw-alias-border-l4);border-radius:10px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 10px 28px rgb(0 0 0 / .28);font-size:11px;line-height:1.5;max-inline-size:50%;pointer-events:none}
.dcm .dcm-tip-row{display:flex;justify-content:space-between;gap:12px}
.dcm .dcm-tip-row>span{min-inline-size:0;overflow-wrap:anywhere}
.dcm .dcm-tip-label{color:var(--dsw-alias-label-tertiary)}
.dcm .dcm-tip-value{font-variant-numeric:tabular-nums;text-align:right}.dcm-input{stroke:var(--dsw-alias-state-business-primary);fill:none;stroke-width:2}.dcm-cached{stroke:none;fill:var(--dsw-alias-state-business-primary);fill-opacity:.22}.dcm-fold{stroke:var(--dsw-alias-state-error-primary);stroke-dasharray:4 4;opacity:.7}.dcm-axis{stroke:var(--dsw-alias-border-l4)}.dcm-legend{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--dsw-alias-label-secondary)}.dcm-dot{display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--dsw-alias-state-business-primary);margin-right:6px}.dcm-dot.cache{background:var(--dsw-alias-state-business-primary);opacity:.22}.dcm-dot.fold{background:var(--dsw-alias-state-error-primary)}.dcm-meter{height:8px;border-radius:8px;overflow:hidden;background:var(--dsw-alias-border-l4);margin:12px 0 7px}.dcm-meter>span{height:100%;display:block;background:var(--dsw-alias-state-business-primary)}.dcm-meter[data-level=high]>span{background:var(--dsw-alias-state-error-primary)}.dcm-note{border-left:3px solid var(--dsw-alias-state-business-primary);padding:8px 12px;background:var(--dsw-alias-bg-layer-1);border-radius:0 8px 8px 0}.dcm-tablewrap{max-width:100%;overflow:auto}.dcm table{border-collapse:collapse;width:100%;white-space:nowrap;font-size:12px;font-variant-numeric:tabular-nums}.dcm th{color:var(--dsw-alias-label-tertiary);font-weight:500;text-align:left}.dcm th,.dcm td{padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-l4);vertical-align:top}.dcm th:first-child,.dcm td:first-child{padding-left:0}.dcm-topic{white-space:normal;min-width:160px;max-width:260px;overflow-wrap:anywhere}.dcm code{font:11px ui-monospace,monospace;overflow-wrap:anywhere}.dcm-state{font-size:11px;color:var(--dsw-alias-label-secondary)}.dcm-state.active{color:var(--dsw-alias-state-success-primary)}.dcm-empty{padding:26px 0;text-align:center;color:var(--dsw-alias-label-tertiary)}.dcm details>summary{cursor:pointer;font-size:12px;color:var(--dsw-alias-label-secondary)}.dcm details>p{margin-top:10px}.dcm-spaced{margin-top:12px!important}.dcm-route{overflow-wrap:anywhere;word-break:break-word}.dcm-tiers{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0}.dcm-latest{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
/* Charts and tables must never size the shared column from their contents. */
.dcm{inline-size:100%;min-inline-size:0;max-inline-size:100%}
.dcm .dcm-inner{inline-size:100%;min-inline-size:0;display:grid;grid-template-columns:minmax(0,1fr)}
.dcm .dcm-inner>*{min-inline-size:0}
.dcm .dcm-inner>.dcm-card{inline-size:100%;max-inline-size:100%;justify-self:stretch}
/* One block per card: the desktop layout reads across, narrow ones stack, and
   nothing depends on horizontal scrolling to reach the state badge. */
.dcm .dcm-blocklist{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,18rem),1fr));gap:10px;min-inline-size:0;align-items:stretch}
@container(min-width:60rem){.dcm .dcm-blocklist{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container(min-width:40rem) and (max-width:59.99rem){.dcm .dcm-blocklist{grid-template-columns:repeat(2,minmax(0,1fr))}}
.dcm .dcm-block{border:1px solid var(--dsw-alias-border-l4);border-radius:12px;padding:10px 12px;min-inline-size:0;background:var(--dsw-alias-bg-layer-1)}
.dcm .dcm-block-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-inline-size:0}
.dcm .dcm-block-ref{font-size:13px}
.dcm .dcm-block-id{font:11px ui-monospace,monospace;color:var(--dsw-alias-label-tertiary);min-inline-size:0;overflow-wrap:anywhere;flex:1 1 auto}
.dcm .dcm-block-head .dcm-state{margin-inline-start:auto;flex:none}
.dcm .dcm-block-topic{margin-top:4px;overflow-wrap:anywhere}
.dcm .dcm-block-open{cursor:pointer;min-inline-size:0}
.dcm .dcm-block-facts{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:4px;font-size:12px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary)}
.dcm .dcm-block-facts>span{min-inline-size:0;overflow-wrap:anywhere}
.dcm .dcm-block-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px;min-inline-size:0}
.dcm .dcm-foot-note{flex:1 1 auto;min-inline-size:0}
.dcm .dcm-foot-time{margin-inline-start:auto;flex:none;font-variant-numeric:tabular-nums}
.dcm .dcm-block-actions{display:flex;gap:8px;margin-top:8px}
.dcm .dcm-lineage{font-size:11px;min-height:24px;padding:2px 9px;border-radius:6px;color:var(--dsw-alias-label-secondary)}
.dcm .dcm-dialog{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 70%,transparent);backdrop-filter:blur(2px)}
.dcm .dcm-dialog-card{inline-size:min(100%,28rem);max-block-size:min(80vh,34rem);overflow:auto;border:1px solid var(--dsw-alias-border-l4);border-radius:14px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 18px 48px rgb(0 0 0 / .35);padding:16px;min-inline-size:0}
/* The summary dialog is ONE scroll surface: the card itself never scrolls, and
   only the body does. Nested scrollers made the inner one stop at its own
   max-block-size, so the last lines were unreachable by ordinary scrolling. */
.dcm .dcm-dialog-card.dcm-summary-card{inline-size:min(100%,40rem);display:flex;flex-direction:column;overflow:hidden}
.dcm .dcm-summary-card>*{flex:none}
.dcm .dcm-summary-card>.dcm-summary-body{flex:1 1 auto;min-block-size:0;max-block-size:none}
.dcm .dcm-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px}
.dcm .dcm-dialog-head h3{margin:0}
.dcm .dcm-dialog-actions{display:flex;align-items:center;gap:8px;flex:none}
.dcm .dcm-dialog-rows{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.dcm .dcm-dialog-row{display:flex;flex-direction:column;gap:6px;position:relative;isolation:isolate;padding:8px 10px;border:1px solid var(--dsw-alias-border-l4);border-radius:8px;min-inline-size:0}
/* The summary button spans the row; the separate drill-down stays above it. */
.dcm .dcm-dialog-row>button.dcm-dialog-summary{position:absolute;inset:-1px;z-index:1;inline-size:calc(100% + 2px);block-size:calc(100% + 2px);min-height:0;padding:0;border:1px solid transparent;border-radius:inherit;background:transparent}
.dcm .dcm-dialog-row>button.dcm-dialog-summary:hover{background:transparent;border-color:var(--dsw-alias-border-l3)}
.dcm .dcm-dialog-line{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-inline-size:0}
.dcm .dcm-dialog-line>strong{font-size:12px}
/* The state badge always sits at the right edge of its line, with or without
   the drill-down button on the left. */
.dcm .dcm-dialog-line>.dcm-state{margin-inline-start:auto;flex:none}
.dcm .dcm-dialog-spacer{flex:1 1 auto}
.dcm .dcm-dialog-line-end .dcm-foot-note{flex:1 1 auto;min-inline-size:0}
/* The button/state line never wraps: a wrapped badge would lose its right edge. */
.dcm .dcm-dialog-line-end{flex-wrap:nowrap}
.dcm .dcm-dialog-line-end .dcm-lineage{position:relative;z-index:2;flex:0 1 auto;min-inline-size:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dcm .dcm-summary-body{margin:10px 0 0;padding:10px 12px;border:1px solid var(--dsw-alias-border-l4);border-radius:8px;background:var(--dsw-alias-bg-layer-1);font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto}
.dcm .dcm-dialog-row[data-status="folded"]{opacity:.75}
.dcm .dcm-block-parents{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;min-inline-size:0}
.dcm .dcm-block-parents>.dcm-muted{flex:none}
.dcm-parents{display:flex;flex-wrap:wrap;gap:4px;min-inline-size:0}
.dcm-parents>code{display:inline-flex;align-items:center;height:22px;border:1px solid var(--dsw-alias-border-l4);border-radius:6px;padding:0 6px;font:11px/1 ui-monospace,monospace;color:var(--dsw-alias-label-secondary);min-inline-size:0;overflow-wrap:anywhere}
.dcm .dcm-parents>button.dcm-parents-more{display:inline-flex;align-items:center;height:22px;min-height:22px;padding:0 7px;font-size:11px;line-height:1;border-radius:6px}
.dcm .dcm-block[data-status="folded"]{background:transparent}
.dcm .dcm-block[data-status="folded"] .dcm-block-topic,.dcm .dcm-block[data-status="folded"] .dcm-block-facts,.dcm .dcm-block[data-status="folded"] .dcm-parents>code{color:var(--dsw-alias-label-tertiary)}
.dcm-state{display:inline-block;border:1px solid var(--dsw-alias-border-l4);border-radius:10px;padding:1px 8px;font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.dcm-state[data-status="resident"]{border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}
.dcm-state[data-status="folded"]{color:var(--dsw-alias-label-tertiary)}
.dcm .dcm-chart-layout{max-inline-size:100%;min-inline-size:0}
.dcm .dcm-header,.dcm .dcm-bar,.dcm .dcm-note{min-inline-size:0;overflow-wrap:anywhere}
.dcm .dcm-header>div,.dcm .dcm-bar>p{min-inline-size:0}
.dcm-backendbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}
.dcm .dcm-backend[data-present="true"]{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-label-tertiary))}
@container(max-width:760px){.dcm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dcm-value{font-size:21px}}@container(max-width:440px){.dcm-grid{grid-template-columns:1fr 1fr}.dcm-card{padding:12px}.dcm-latest{grid-template-columns:1fr}.dcm-value{font-size:19px}.dcm-filter>*{width:100%}.dcm-chart-layout{column-gap:8px}}
/* The chat tab's width-drag handles are siblings of the shared scrollport and
   stay mounted on every view tab; while this view is mounted, they must not
   intercept gestures meant for context content. */
[data-conversation-content]:has(.dcm) [data-width-handle]{display:none!important;pointer-events:none!important}
/* Trend viewport gestures: both charts share one zoom/pan window. The plot
   itself opts out of browser touch handling entirely (touch-action:none):
   with pan-y, a two-finger pinch that drifts vertically can be claimed by
   page scrolling, which fires pointercancel and kills the gesture. Scrolling
   stays available everywhere around the narrow plot strip. The wheel handler
   is a real non-passive listener attached in JS, so it can preventDefault. */
.dcm .dcm-chart{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.dcm .dcm-chart:active{cursor:grabbing}
.dcm .dcm-chart:focus{outline:none;box-shadow:none}
/* Outline the whole chart for keyboard focus, never for a pointer gesture. */
.dcm .dcm-chart-layout:has(.dcm-chart:focus-visible:not([data-dcm-pointer-mode])){outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:3px}
@media (forced-colors:active){.dcm .dcm-chart-layout:has(.dcm-chart:focus-visible:not([data-dcm-pointer-mode])){outline-color:Highlight}}
`;
    const fmt = n => typeof n !== 'number' || !Number.isFinite(n) ? '—' : n >= 1e6 ? `${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `${(n/1e3).toFixed(1)}K` : String(Math.round(n));
    const pct = n => typeof n === 'number' && Number.isFinite(n) ? `${(n*100).toFixed(1)}%` : '—';
    const time = n => typeof n === 'number' ? new Date(n).toLocaleString('sv-SE') : '—';
    // Full precision for per-sample inspection (the hover tooltip): grouped
    // digits instead of the compact axis scale, '—' when the field is absent.
    const exact = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n.toLocaleString('sv-SE') : '—';
    const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
    // Match DSH tokenUsage's zero default without altering historical projections.
    const cacheReadOf = sample => sample.read ?? 0;
    const cacheShareOf = sample => sample.hit ?? 0;
    function windowCacheShare(samples) {
      if (!samples.length) return null;
      let totalInput = 0, totalRead = 0;
      for (const sample of samples) {
        totalInput += sample.input;
        totalRead += cacheReadOf(sample);
      }
      return totalInput > 0 ? totalRead / totalInput : 0;
    }
    /* dcm-trend-view:start (pure viewport math; tests extract and run this block) */
    // The displayed window is an index span over state.samples. `null` follows
    // the latest samples with the default width; a {start,end,follow} view is a
    // concrete window whose `follow` flag pins the right edge to the newest
    // sample, so live updates slide it instead of being cut off.
    const TREND_DEFAULT_SAMPLES=600, TREND_MIN_SAMPLES=5, TREND_WHEEL_K=0.002;
    const trendClamp=(value,lo,hi)=>Math.min(hi,Math.max(lo,value));
    function trendEffectiveView(view,total){
      if(!(Number.isInteger(total)&&total>0))return {start:0,end:-1,follow:true};
      if(!view)return {start:Math.max(0,total-TREND_DEFAULT_SAMPLES),end:total-1,follow:true};
      if(view.follow){
        // Re-apply the minimum span: a follow window created while the history
        // was tiny (span = whole history) must widen back to the zoom floor as
        // samples arrive, instead of staying stuck below it forever.
        const width=Math.max(Math.min(TREND_MIN_SAMPLES,total-1),Math.round(view.end)-Math.round(view.start));
        return {start:Math.max(0,total-1-width),end:total-1,follow:true};
      }
      return trendClampView(view,total);
    }
    // Manual windows are clamped into [0,total-1], keep at least the minimum
    // span (or the whole history when it is shorter), and never exceed it.
    function trendClampView(view,total){
      let start=Math.round(Number(view&&view.start)),end=Math.round(Number(view&&view.end));
      if(!Number.isFinite(start)||!Number.isFinite(end))return trendEffectiveView(null,total);
      const maxSpan=total-1,span=trendClamp(end-start,Math.min(TREND_MIN_SAMPLES,maxSpan),maxSpan);
      start=Math.round((start+end)/2-span/2);end=start+span;
      if(start<0){start=0;end=span}
      if(end>maxSpan){end=maxSpan;start=Math.max(0,end-span)}
      return {start,end,follow:false};
    }
    // factor<1 zooms in, factor>1 zooms out. The factor itself is not clamped
    // here: the wheel path gets its per-event [.5,2] clamp from
    // trendWheelFactor, and the pinch path passes an unbounded ratio measured
    // against the pinch start, so reversing direction mid-gesture stays exact
    // instead of sticking on rounded increments. Either way the resulting span
    // is clamped to the history bounds and the zoom floor below. Zooms are
    // pointer-centric: a manual view zooms around the anchor fraction so the
    // sample under the pointer stays put. A following view zooms out while
    // staying pinned to the newest sample (up to the whole history); zooming
    // in detaches into that anchored manual window, unless the pointer sits at
    // the right edge, where the newest sample is the anchor and follow
    // survives.
    function trendZoomView(view,factor,anchorFraction,total){
      const base=trendEffectiveView(view,total);
      if(base.end<base.start)return base;
      const maxSpan=total-1,span=base.end-base.start;
      const zoom=Number.isFinite(factor)?factor:1;
      const nextSpan=Math.round(trendClamp(span*zoom,Math.min(TREND_MIN_SAMPLES,maxSpan),maxSpan));
      const anchor=trendClamp(Number.isFinite(anchorFraction)?anchorFraction:.5,0,1);
      if(base.follow&&(nextSpan>=span||anchor>=1))return {start:Math.max(0,maxSpan-nextSpan),end:maxSpan,follow:true};
      let start=Math.round((base.start+anchor*span)-anchor*nextSpan),end=start+nextSpan;
      if(start<0){start=0;end=nextSpan}
      if(end>maxSpan){end=maxSpan;start=Math.max(0,end-nextSpan)}
      return {start,end,follow:base.follow&&end===maxSpan};
    }
    // deltaSamples>0 moves the window toward newer samples. Dragging into the
    // right edge resumes following with the current width.
    function trendPanView(view,deltaSamples,total){
      const base=trendEffectiveView(view,total);
      if(base.end<base.start)return base;
      const maxSpan=total-1,span=base.end-base.start;
      const shift=Number.isFinite(deltaSamples)?Math.round(deltaSamples):0;
      if(shift===0)return base;
      let start=base.start+shift,end=base.end+shift,follow=false;
      if(start<0){end-=start;start=0}
      if(end>=maxSpan){end=maxSpan;start=Math.max(0,end-span);follow=true}
      return {start,end,follow};
    }
    // One wheel notch (~100 px, or its line/page equivalents) zooms by e^0.2;
    // per-event factors stay in [.5,2] so a huge delta cannot jump the view.
    function trendWheelFactor(deltaY,deltaMode){
      const delta=deltaMode===1?deltaY*16:deltaMode===2?deltaY*100:Number(deltaY);
      if(!Number.isFinite(delta)||delta===0)return 1;
      return trendClamp(Math.exp(delta*TREND_WHEEL_K),.5,2);
    }
    // Spreading fingers (current distance grows) zoom in: ratio<1. The ratio is
    // unbounded — one continuous pinch may cross any zoom level; the resulting
    // span is clamped by trendZoomView instead.
    function trendPinchFactor(startDistance,currentDistance){
      if(!Number.isFinite(startDistance)||!Number.isFinite(currentDistance)||startDistance<=0||currentDistance<=0)return 1;
      return startDistance/currentDistance;
    }
    // Hover resolves the nearest visible sample from a pointer fraction in
    // O(1): one round, no window scan, no geometry rebuild per move.
    function trendHoverIndex(fraction,length){
      if(!(Number.isInteger(length)&&length>0))return null;
      const anchor=Number.isFinite(fraction)?trendClamp(fraction,0,1):.5;
      return Math.round(anchor*(length-1));
    }
    /* dcm-trend-view:end */
    // Both charts share one viewport, so every gesture instance only writes the
    // same setView. Wheel must be a real non-passive listener: React registers
    // wheel handlers passively, and a passive handler cannot stop page scroll.
    // The wheel listener binds through a callback ref (attachSvg), so it also
    // reconnects when the plot element is replaced while `total` is unchanged —
    // e.g. the ratio chart toggles between "no cache data" and a real plot as
    // the shared viewport pans across samples without hit values.
    function useTrendGestures(total,view,setView){
      // Both plots move together. Hide the ring on whichever one has keyboard
      // focus without blurring it, even when the pointer acts on the other plot.
      const hideFocusedRing=svg=>{
        const focused=svg.ownerDocument.activeElement;
        if(focused?.matches('.dcm .dcm-chart'))focused.setAttribute('data-dcm-pointer-mode','');
      };
      const clearPointerMode=event=>event.currentTarget.removeAttribute('data-dcm-pointer-mode');
      const pointers=React.useRef(new Map()),pinch=React.useRef(null),viewRef=React.useRef(view),panOrigin=React.useRef(null);
      viewRef.current=view;
      const [svgNode,setSvgNode]=React.useState(null);
      const attachSvg=React.useCallback(node=>setSvgNode(node),[]);
      React.useEffect(()=>{
        if(!svgNode)return;
        const onWheel=event=>{
          if(event.defaultPrevented)return;
          event.preventDefault();
          const rect=svgNode.getBoundingClientRect();
          if(!(rect.width>0))return;
          hideFocusedRing(svgNode);
          const fraction=(event.clientX-rect.left)/rect.width;
          setView(current=>trendZoomView(current,trendWheelFactor(event.deltaY,event.deltaMode),fraction,total));
        };
        svgNode.addEventListener('wheel',onWheel,{passive:false});
        return()=>{svgNode.removeEventListener('wheel',onWheel);pointers.current.clear();pinch.current=null;panOrigin.current=null;};
      },[svgNode,total,setView]);
      const onPointerDown=event=>{
        if(event.pointerType==='mouse'&&event.button!==0)return;
        const svg=event.currentTarget;
        hideFocusedRing(svg);
        svg.setAttribute('data-dcm-pointer-mode','');
        try{svg.setPointerCapture(event.pointerId)}catch(_error){}
        pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
        if(pointers.current.size===1){
          // Pan scales the cumulative displacement since this origin against
          // the view frozen here. Rounding per move against the origin lets
          // sub-sample deltas accumulate; rounding each small dx separately
          // would drop them forever when zoomed in.
          panOrigin.current={x:event.clientX,view:viewRef.current};
        }else{
          panOrigin.current=null;
          if(pointers.current.size===2){
            const [a,b]=[...pointers.current.values()];
            // The pinch scales the view frozen at pinch start by the unbounded
            // ratio start/current, so direction reversals stay exact instead
            // of sticking on rounded rolling increments.
            pinch.current={distance:Math.hypot(a.x-b.x,a.y-b.y)||1,view:viewRef.current};
          }
        }
      };
      const onPointerMove=event=>{
        if(!pointers.current.has(event.pointerId))return;
        const svg=event.currentTarget;
        const current={x:event.clientX,y:event.clientY};
        pointers.current.set(event.pointerId,current);
        if(pointers.current.size>=2){
          if(pointers.current.size===2&&pinch.current){
            const [a,b]=[...pointers.current.values()];
            const distance=Math.hypot(a.x-b.x,a.y-b.y),rect=svg.getBoundingClientRect();
            if(rect.width>0&&distance>0){
              const baseline=pinch.current,fraction=((a.x+b.x)/2-rect.left)/rect.width;
              setView(()=>trendZoomView(baseline.view,trendPinchFactor(baseline.distance,distance),fraction,total));
            }
          }
          return;
        }
        if(pointers.current.size===1&&panOrigin.current){
          // Snapshot everything the updater needs: React may run it after the
          // pointer ends or the origin was reset, and an updater must not read
          // mutable refs.
          const origin=panOrigin.current,rect=svg.getBoundingClientRect();
          if(rect.width>0){
            const base=trendEffectiveView(origin.view,total);
            const span=Math.max(1,base.end-base.start);
            const delta=-((current.x-origin.x)*span)/rect.width;
            setView(()=>trendPanView(origin.view,delta,total));
          }
        }
      };
      const onPointerEnd=event=>{
        pointers.current.delete(event.pointerId);
        if(pointers.current.size<2)pinch.current=null;
        if(pointers.current.size===1){
          // Re-baseline pan for the surviving pointer so it does not jump.
          const [rest]=[...pointers.current.values()];
          panOrigin.current={x:rest.x,view:viewRef.current};
        }else if(pointers.current.size===0){
          panOrigin.current=null;
        }
        const svg=event.currentTarget;
        if(pointers.current.size===0&&svg.ownerDocument.activeElement!==svg)clearPointerMode(event);
        try{if(svg.hasPointerCapture(event.pointerId))svg.releasePointerCapture(event.pointerId)}catch(_error){}
      };
      const onKeyDown=event=>{
        if(pointers.current.size===0)clearPointerMode(event);
        const panByKey=direction=>setView(current=>{
          const base=trendEffectiveView(current,total),span=Math.max(1,base.end-base.start);
          return trendPanView(current,direction*Math.max(1,Math.round(span/10)),total);
        });
        switch(event.key){
          case 'ArrowLeft':event.preventDefault();panByKey(-1);break;
          case 'ArrowRight':event.preventDefault();panByKey(1);break;
          case '+':case '=':event.preventDefault();setView(current=>trendZoomView(current,.8,.5,total));break;
          case '-':case '_':event.preventDefault();setView(current=>trendZoomView(current,1.25,.5,total));break;
        }
      };
      // onLostPointerCapture also covers capture loss without up/cancel (element
      // swap, UA reclaim); the cleanup is idempotent for the common paths.
      return {attachSvg,onPointerDown,onPointerMove,onPointerUp:onPointerEnd,onPointerCancel:onPointerEnd,onLostPointerCapture:onPointerEnd,onKeyDown,onBlur:clearPointerMode};
    }
    function Chart({samples,blocks,capacity,ratio,t,gestures}) {
      // Hover holds the pointer FRACTION, not a resolved sample index:
      // zooming or panning the shared viewport re-derives the nearest sample
      // on the next render, so the crosshair re-anchors instead of going
      // stale, and updates can never rebuild the memoized geometry below.
      const [hoverFraction,setHoverFraction]=React.useState(null);
      // Plot geometry (scales, paths, grid, marks) is pure data derived from
      // the visible window. Memoizing it means hovering, or a parent
      // re-render that only swaps gesture handler identities, never
      // recalculates the paths — only a real change of window, blocks,
      // capacity or mode does.
      const geometry=React.useMemo(()=>{
        if(!samples.length)return null;
        // Axis text lives in HTML at its actual CSS font size. SVG text would
        // scale on phones while its fixed left gutter stays too narrow.
        const W=1000,H=190,L=0,R=0,T=6,B=6;
        // Peak input without a Math.max spread: a full-history window must
        // neither build a huge argument list per rebuild nor risk the stack.
        // The ratio axis stays exactly 1 (100%), never 1.04.
        let peak=1;
        if(!ratio){
          for(const s of samples)if(valid(s.input)&&s.input>peak)peak=s.input;
          if(valid(capacity)&&capacity>peak)peak=capacity;
        }
        const max=ratio?1:peak*1.04;
        const x=i=>L+(W-L-R)*i/Math.max(1,samples.length-1), y=v=>H-B-(H-T-B)*Math.min(max,Math.max(0,v))/max;
        const valueOf=ratio?cacheShareOf:s=>s.input;
        const sameRoute=(a,b)=>a&&b&&a.provider===b.provider&&a.model===b.model;
        const path=()=>{let open=false;return samples.map((s,i)=>{const v=valueOf(s);if(!valid(v)){open=false;return ''}if(!sameRoute(s,samples[i-1]))open=false;const cmd=open?'L':'M';open=true;return `${cmd}${x(i).toFixed(2)},${y(v).toFixed(2)}`}).join(' ')};
        const cachedArea = () => {
          const polygons = [];
          let segment = [];
          const close = () => {
            if (segment.length) {
              const first = segment[0], last = segment.at(-1);
              polygons.push(`M${x(first.index)},${y(0)} ${segment.map(p=>`L${x(p.index)},${y(p.value)}`).join(' ')} L${x(last.index)},${y(0)} Z`);
              segment = [];
            }
          };
          samples.forEach((sample,index) => {
            if (index > 0 && (sample.provider !== samples[index-1].provider || sample.model !== samples[index-1].model)) close();
            const value=cacheReadOf(sample);
            if (!valid(value)) { close(); return; }
            segment.push({index,value});
          });
          close();
          return polygons.join(' ');
        };
        const marks=blocks.filter(b=>b.checkpointSeq!==null&&b.checkpointSeq>=samples[0].seq&&b.checkpointSeq<=samples.at(-1).seq);
        const ticks=[1,.75,.5,.25,0].map(fraction=>max*fraction);
        const children=ticks.map((value,i)=>h('line',{key:`g${i}`,className:'dcm-axis',x1:L,x2:W-R,y1:y(value),y2:y(value)}));
        if(!ratio&&valid(capacity)&&capacity>0)children.push(h('line',{key:'cap',className:'dcm-fold',x1:L,x2:W-R,y1:y(capacity),y2:y(capacity)},h('title',null,`${t('capLegend')} ${fmt(capacity)}`)));
        marks.forEach(b=>{const next=samples.findIndex(s=>s.seq>=b.checkpointSeq);const px=x(Math.max(0,next));children.push(h('line',{key:`m${b.id}`,className:'dcm-fold',x1:px,x2:px,y1:T,y2:H-B},h('title',null,`${t('foldLegend')} ${b.ref||b.id} · ${time(b.time)}`)))});
        if(!ratio)children.push(h('path',{key:'cache',className:'dcm-cached',d:cachedArea()}));
        children.push(h('path',{key:'input',className:'dcm-input',d:path()}));
        // A one-sample route segment has no SVG line to stroke. Show its point,
        // including a zero reading between two samples from another route.
        const addPoint=(sample,i)=>{const v=valueOf(sample);if(valid(v))children.push(h('circle',{key:`dot${i}`,cx:x(i),cy:y(v),r:3,fill:'var(--dsw-alias-state-business-primary)'}))};
        if(samples.length===1)addPoint(samples[0],0);
        else if(ratio)samples.forEach((s,i)=>{if(!sameRoute(s,samples[i-1])&&!sameRoute(s,samples[i+1]))addPoint(s,i)});
        return {H,T,B,x,ticks,children};
      },[samples,blocks,capacity,ratio,t]);
      if(!geometry)return h('p',{className:'dcm-empty'},t('noSamples'));
      // Hover is mouse-only and only while no button is held: the pan/pinch
      // handlers own the pointer while buttons are down, so hover can never
      // fight them. It reads one rect and does O(1) arithmetic per move.
      const onHoverMove=event=>{
        if(event.pointerType!=='mouse'||event.buttons!==0)return;
        const rect=event.currentTarget.getBoundingClientRect();
        if(!(rect.width>0))return;
        setHoverFraction(trendClamp((event.clientX-rect.left)/rect.width,0,1));
      };
      const clearHover=()=>setHoverFraction(null);
      // Composed handlers: gestures first (they own the pointer), hover after.
      // A pointer down clears the hover so a pre-drag tooltip cannot linger
      // over a drag or pinch.
      const onChartPointerDown=event=>{gestures.onPointerDown(event);clearHover()};
      const onChartPointerMove=event=>{gestures.onPointerMove(event);onHoverMove(event)};
      const onChartPointerCancel=event=>{gestures.onPointerCancel(event);clearHover()};
      const onChartPointerLost=event=>{gestures.onLostPointerCapture(event);clearHover()};
      const svgProps=gestures?{
        ref:gestures.attachSvg,tabIndex:0,onPointerDown:onChartPointerDown,
        onPointerMove:onChartPointerMove,
        onPointerUp:gestures.onPointerUp,
        onPointerCancel:onChartPointerCancel,
        onLostPointerCapture:onChartPointerLost,
        onKeyDown:gestures.onKeyDown,onBlur:gestures.onBlur,
        onPointerLeave:clearHover,
      }:{onPointerMove:onHoverMove,onPointerLeave:clearHover};
      // Bounded tooltip: the left half anchors at the left edge, the right
      // half at the right edge, and max-inline-size:50% keeps it inside the
      // plot. pointer-events:none means it can never intercept a gesture.
      const hover=hoverFraction===null?null:trendHoverIndex(hoverFraction,samples.length);
      const hovered=hover===null?null:samples[hover];
      const cursor=hovered?h('line',{key:'cursor',className:'dcm-cursor',x1:geometry.x(hover),x2:geometry.x(hover),y1:geometry.T,y2:geometry.H-geometry.B}):null;
      const tip=hovered?(()=>{
        const xf=hoverFraction;
        const anchor=xf<=.5?{left:`${(xf*100).toFixed(2)}%`}:{right:`${((1-xf)*100).toFixed(2)}%`};
        const row=(label,value)=>h('div',{className:'dcm-tip-row'},h('span',{className:'dcm-tip-label'},label),h('span',{className:'dcm-tip-value'},value));
        return h('div',{className:'dcm-tip',...anchor},
          row(t('seq'),hovered.seq==null?'—':`#${hovered.seq}`),
          row(t('time'),time(hovered.time)),
          row(t('input'),exact(hovered.input)),
          row(t('cache'),exact(cacheReadOf(hovered))),
          row(t('sampleHit'),pct(cacheShareOf(hovered))),
          row(t('route'),`${hovered.provider??'—'}/${hovered.model??'—'}`));
      })():null;
      return h('div',{className:'dcm-chart-block'},
        !ratio&&valid(capacity)&&capacity>0?h('p',{className:'dcm-chart-cap dcm-muted'},`${t('capLegend')} ${fmt(capacity)}`):null,
        h('div',{className:'dcm-chart-layout'},
          h('div',{className:'dcm-yaxis','aria-hidden':true},geometry.ticks.map((value,i)=>h('span',{key:i},ratio?pct(value):fmt(value)))),
          // The plot wrapper is the tooltip's bounded coordinate space.
          h('div',{className:'dcm-chart-plot'},
            h('svg',{className:'dcm-chart',viewBox:'0 0 1000 190',preserveAspectRatio:'none',role:'img','aria-label':t(ratio?'cacheTrend':'trend'),...svgProps},h('title',null,t(ratio?'cacheTrend':'trend')),cursor?[...geometry.children,cursor]:geometry.children),
            tip),
          h('div',{className:'dcm-chart-times'},h('time',null,time(samples[0].time)),h('time',null,time(samples.at(-1).time)))
        )
      );
    }
    class Boundary extends React.Component {
      constructor(p){super(p);this.state={failed:false}}
      static getDerivedStateFromError(){return {failed:true}}
      render(){return this.state.failed?h('div',{className:'dcm',role:'status'},h('style',null,css),this.props.fallback):this.props.children}
    }
    return {
      inject:['slots','locale','configForms','commandUi','inputTriggers','sessions','conversation','remote','remote.commands'],
      apply(ctx) {
        ctx.effect(()=>ctx.locale.register(NS,{zh,en}));
        const t=ctx.locale.bind(NS);
        async function readAcpStatus(signal=AbortSignal.timeout(5000)){
          try {
            const service=ctx.get('remote.contextMonitorAcp');
            if(service&&typeof service.status==='function')return Promise.resolve(service.status()).then(result=>result?.ok&&result.value?{kind:'ready',value:result.value}:{kind:'unavailable'}).catch(()=>({kind:'unavailable'}));
            const connection=ctx.get('connection');
            if(connection?.rpc?.call){const result=await connection.rpc.call('/api','contextMonitorAcp/status',{args:{}},signal);return result?.ok&&result.value?{kind:'ready',value:result.value}:{kind:'unavailable'}}
            return {kind:'unavailable'};
          } catch(_error) { return {kind:'unavailable'}; }
        }
        async function readSessionAcpStatus(sessionId,signal=AbortSignal.timeout(5000)){
           try {
             const connection=ctx.get('connection');
             if(!connection?.rpc?.call || typeof sessionId!=='string')return null;
             const result=await connection.rpc.call('/api','contextMonitorAcp/sessionStatus',{args:{sessionId}},signal);
             return result?.ok ? result.value : null;
           } catch { return null; }
         }
         const backendLabels=Object.freeze({builtin:'sessionBuiltin',stock:'sessionStock',external:'sessionExternal',switching:'sessionSwitching',none:'sessionNone',unknown:'sessionUnknown'});
          function backendPresentation(backend){
            return {
              label:typeof backend==='string'&&Object.hasOwn(backendLabels,backend)?backendLabels[backend]:backendLabels.unknown,
              detected:backend==='builtin'||backend==='stock'||backend==='external'
            };
          }
         function useFormSnapshot(form){
          return React.useSyncExternalStore(listener=>form.subscribe(listener),()=>form.getSnapshot(),()=>form.getSnapshot());
        }
        function AcpSettings(){
          const form=ctx.configForms.get('context-monitor-acp');
          const snapshot=useFormSnapshot(form);
          const accepted=snapshot.value?.acp&&typeof snapshot.value.acp==='object'&&!Array.isArray(snapshot.value.acp)?snapshot.value.acp:{};
          const [draft,setDraft]=React.useState(null),[draftRevision,setDraftRevision]=React.useState(null),[message,setMessage]=React.useState(''),[saving,setSaving]=React.useState(false),[runtime,setRuntime]=React.useState({kind:'loading'}),[pendingRevision,setPendingRevision]=React.useState(null);
          const statusEpoch=React.useRef(0);
           const shortcutHelpId=React.useId();
           React.useEffect(()=>{let live=true;const refresh=()=>{const read=++statusEpoch.current;void readAcpStatus().then(value=>{if(live&&read===statusEpoch.current)setRuntime(value)})};refresh();const off=ctx.remote?.$on?.('commands/change',refresh);const off2=ctx.on('connection/reset',refresh);return()=>{live=false;off?.();off2?.()}},[snapshot.revision]);
          const current={...ACP_DEFAULTS,...accepted};
           const showShortcuts=snapshot.value?.showAcpCommandShortcuts===true;
          const draftBase=()=>({...current,showAcpCommandShortcuts:showShortcuts,coreOverridesText:JSON.stringify(current.coreOverrides??{},null,2),promptsText:JSON.stringify(current.prompts??{},null,2),nudgeGrowthIntervalTokens:current.nudgeGrowthIntervalTokens==null?'':String(current.nudgeGrowthIntervalTokens),nudgeMessagesNormalText:typeof current.nudgeMessages?.normal==='string'?current.nudgeMessages.normal:'',nudgeMessagesEmergencyText:typeof current.nudgeMessages?.emergency==='string'?current.nudgeMessages.emergency:''});
          const local=draft??draftBase();
          const preset=Object.entries(PRESETS).find(([,values])=>values.every((value,i)=>value===[local.nudgeMinContextLimitPct,local.nudgeMaxContextLimitPct,local.nudgeEmergencyThresholdPct][i]))?.[0]??'custom'; const dirty=draft!==null;

          const stage=update=>{if(draft===null)setDraftRevision(snapshot.revision);setDraft(old=>typeof update==='function'?update(old??draftBase()):update)};
          const setField=(key,value)=>{stage(old=>({...old,[key]:value}))};
          const usePreset=name=>{const values=PRESETS[name];stage(old=>({...old,nudgeMinContextLimitPct:values[0],nudgeMaxContextLimitPct:values[1],nudgeEmergencyThresholdPct:values[2]}))};
          const apply=async()=>{
            const min=Number(local.nudgeMinContextLimitPct),max=Number(local.nudgeMaxContextLimitPct),emergency=Number(local.nudgeEmergencyThresholdPct),retries=Number(local.maxOverflowRetries);
            if([local.nudgeMinContextLimitPct,local.nudgeMaxContextLimitPct,local.nudgeEmergencyThresholdPct,local.maxOverflowRetries].some(value=>value==='')||![min,max,emergency].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||min>max||max>emergency||!Number.isInteger(retries)||retries<0){setMessage(t('acpInvalidNumber'));return}
            let coreOverrides,prompts;
            try{coreOverrides=JSON.parse(local.coreOverridesText||'{}');prompts=JSON.parse(local.promptsText||'{}');if(!coreOverrides||typeof coreOverrides!=='object'||Array.isArray(coreOverrides)||!prompts||typeof prompts!=='object'||Array.isArray(prompts))throw Error()}catch(_error){setMessage(t('acpInvalidJson'));return}
            // Advanced nudge fields mirror acp/config.js: positive safe integer
            // growth interval, plain-text messages (2000-char cap, blank equals
            // deletion), and one source of truth per concern against the
            // coreOverrides/prompts escape hatches.
            const growthText=String(local.nudgeGrowthIntervalTokens??'').trim();let growth;
            if(growthText!==''){growth=Number(growthText);if(!Number.isSafeInteger(growth)||growth<=0){setMessage(t('acpInvalidNumber'));return}}
            const messagesNormal=String(local.nudgeMessagesNormalText??'').trim(),messagesEmergency=String(local.nudgeMessagesEmergencyText??'').trim();
            if(messagesNormal.length>2000||messagesEmergency.length>2000){setMessage(t('acpNudgeMessagesTooLong'));return}
            const nudgeMessages={...(messagesNormal?{normal:messagesNormal}:{}),...(messagesEmergency?{emergency:messagesEmergency}:{})};
            const nudgeOverride=coreOverrides?.nudge;
            if(growth!==undefined&&nudgeOverride&&typeof nudgeOverride==='object'&&!Array.isArray(nudgeOverride)&&['minGrowthFloor','minGrowthRatio'].some(key=>Object.hasOwn(nudgeOverride,key))){setMessage(t('acpGrowthConflict'));return}
            const promptsNudge=prompts?.nudge;
            for(const key of ['normal','emergency']){
              if(nudgeMessages[key]&&promptsNudge&&typeof promptsNudge==='object'&&!Array.isArray(promptsNudge)&&Object.hasOwn(promptsNudge,key)){setMessage(t('acpMessagesConflict'));return}
            }
            const value={...accepted,enabled:Boolean(local.enabled),nudgeMinContextLimitPct:min,nudgeMaxContextLimitPct:max,nudgeEmergencyThresholdPct:emergency,autoNudge:Boolean(local.autoNudge),autoTools:Boolean(local.autoTools),autoCommand:Boolean(local.autoCommand),autoModelContextLimit:Boolean(local.autoModelContextLimit),maxOverflowRetries:retries,coreOverrides,prompts};
            const limit=String(local.modelContextLimit??'').trim();if(limit!==''){const parsed=Number(limit);if(!Number.isSafeInteger(parsed)||parsed<=0){setMessage(t('acpInvalidNumber'));return}value.modelContextLimit=parsed}else delete value.modelContextLimit;
            if(growth!==undefined)value.nudgeGrowthIntervalTokens=growth;else delete value.nudgeGrowthIntervalTokens;
            if(Object.keys(nudgeMessages).length)value.nudgeMessages=nudgeMessages;else delete value.nudgeMessages;
            if(typeof draftRevision!=='number'){setMessage(t('acpUnavailable'));return}
            const shortcutValue=local.showAcpCommandShortcuts===true;
            const configured={...current,coreOverrides:current.coreOverrides??{},prompts:current.prompts??{}};
            const sameJson=(a,b)=>JSON.stringify(stableJson(a))===JSON.stringify(stableJson(b));
            const acpChanged=!sameJson(value,configured);
            const shortcutsChanged=shortcutValue!==showShortcuts;
            const ops=[];
            if(acpChanged)ops.push({op:'set',path:['acp'],value});
            if(shortcutsChanged)ops.push({op:'set',path:['showAcpCommandShortcuts'],value:shortcutValue});
            if(ops.length===0){setDraft(null);setDraftRevision(null);setMessage('');return;}
            setSaving(true);setMessage('');setPendingRevision(null);
            try{
              const ok=await form.mutate(ops,draftRevision);
              if(!ok){setMessage(t('acpSaveFailed'));return}
              const latest=form.getSnapshot();
              if((acpChanged&&!sameJson(latest.value?.acp,value)) || (shortcutsChanged&&latest.value?.showAcpCommandShortcuts!==shortcutValue)){setMessage(t('acpSaveFailed'));return}
              setDraft(null);setDraftRevision(null);
              if(!acpChanged){setMessage(t('acpApplied'));return;}
              setPendingRevision(latest.revision);setRuntime({kind:'loading'});setMessage(t('acpPending'));
              let finalStatus={kind:'unavailable'};
              for(let i=0;i<8;i++){
                const read=++statusEpoch.current;
                 finalStatus=await readAcpStatus();
                 if(read!==statusEpoch.current)continue;
                 setRuntime(finalStatus);
                if(finalStatus.kind==='ready'&&(finalStatus.value.phase==='blocked'||finalStatus.value.configApplied===true))break;
                if(finalStatus.kind!=='ready')break;
                await new Promise(resolve=>setTimeout(resolve,400));
              }
              if(form.getSnapshot().revision!==latest.revision){setPendingRevision(null);setMessage(t('acpSuperseded'));return;}
               if(finalStatus.kind!=='ready')setMessage(t('acpStatusUnavailable'));
            }catch(_error){setPendingRevision(null);setMessage(t('acpSaveFailed'))}finally{setSaving(false)}
          };
          const status=runtime.kind==='ready'?runtime.value:null;
           React.useEffect(()=>{
             if(saving||pendingRevision===null)return;
             if(snapshot.revision!==pendingRevision){setPendingRevision(null);setMessage(t('acpSuperseded'));return;}
             if(status?.phase==='blocked'){setPendingRevision(null);setMessage(t('acpSavedBlocked'));return;}
             if(status?.configApplied===true){setPendingRevision(null);setMessage(t('acpApplied'));}
           },[pendingRevision,saving,snapshot.revision,status,t]);
           const reasonKeys={'external-compaction':'acpConflict','unmanaged-preset':'acpUnmanaged','loader-unavailable':'acpUnavailable','activation-failed':'acpActivationFailed','invalid-advanced-config':'acpInvalidAdvanced'};
           const reason=status?.reason?(reasonKeys[status.reason]?t(reasonKeys[status.reason]):t('acpBlocked')):'—';
          const bool=(key,label,descriptionId)=>h('label',{className:'dcm-control'},h('input',{type:'checkbox',checked:Boolean(local[key]),onChange:e=>setField(key,e.target.checked),'aria-describedby':descriptionId}),h('span',null,label));
          const number=(key,label,step='1',minValue='0',maxValue)=>h('label',{className:'dcm-control dcm-control-stack'},h('span',null,label),h('input',{type:'number',step,min:minValue,...(maxValue?{max:maxValue}:{}),value:local[key]??'',onChange:e=>setField(key,e.target.value===''?'':Number(e.target.value))}));
          return h('div',{className:'dcm dcm-settings'},h('style',null,css),h('div',{className:'dcm-inner'},
            h('header',null,h('h2',null,t('settingsTitle')),h('p',{className:'dcm-muted'},t('settingsDescription')),h('p',{className:'dcm-muted'},t('acpProfileScope')),h('p',{role:'note',className:'dcm-note'},t('acpWarning')),h('p',{className:'dcm-muted'},t('upstream'),': ',h('a',{href:'https://github.com/ranxianglei/acp-kernel',target:'_blank',rel:'noreferrer'},'acp-kernel'),' · ',h('a',{href:'https://github.com/ranxianglei/billion-context',target:'_blank',rel:'noreferrer'},'billion-context'))),
            h('section',{className:'dcm-card'},
              h('div',{className:'dcm-status-grid'},
                h('div',null,h('strong',null,t('acpPhase')),h('p',null,status?.phase??t('acpStatusUnavailable'))),
                h('div',null,h('strong',null,t('acpRequested')),h('p',null,status?String(status.requestedEnabled):t('unknownValue'))),
                h('div',null,h('strong',null,t('acpEffective')),h('p',null,status?String(status.effectiveEnabled):t('unknownValue'))),
                h('div',null,h('strong',null,t('acpBlocked')),h('p',null,status?.phase==='switching'?t('acpPending'):reason))
              ),
              h('p',{className:'dcm-muted'},status?`${t('acpReason')}: ${reason} · r${status.revision}`:''),
            ),
            snapshot.status!=='ready'?h('p',{role:'status'},t(snapshot.status==='loading'?'acpLoading':'acpUnavailable')):null,
            h('fieldset',{disabled:saving||snapshot.status!=='ready'||!snapshot.writable},h('legend',null,t('settingsTitle')),
              bool('enabled',t('acpEnabled')),
              bool('showAcpCommandShortcuts',t('acpShortcuts'),shortcutHelpId),
              h('p',{id:shortcutHelpId,className:'dcm-muted'},t('acpShortcutsHelp')),

              h('label',{className:'dcm-control dcm-control-stack'},h('span',null,t('acpPreset')),h('select',{value:preset,onChange:e=>e.target.value==='custom'?null:usePreset(e.target.value)},h('option',{value:'custom'},t('acpCustom')),...Object.keys(PRESETS).map(name=>h('option',{key:name,value:name},name)))),
              h('p',{className:'dcm-muted'},preset==='custom'?t('acpThresholds'):t(preset+'Help')),
              h('div',{className:'dcm-control-row'},number('nudgeMinContextLimitPct','Min','0.01','0','1'),number('nudgeMaxContextLimitPct','Max','0.01','0','1'),number('nudgeEmergencyThresholdPct','Emergency','0.01','0','1')),

              h('details',null,h('summary',null,t('acpAdvanced')),h('p',{className:'dcm-note'},t('acpAdvancedWarning')),h('button',{type:'button',onClick:()=>stage(old=>({...old,autoNudge:true,autoTools:true,autoCommand:true,autoModelContextLimit:true,modelContextLimit:'',maxOverflowRetries:1,coreOverridesText:'{}',promptsText:'{}',nudgeGrowthIntervalTokens:'',nudgeMessagesNormalText:'',nudgeMessagesEmergencyText:''}))},t('acpResetAdvanced')),h('div',{className:'dcm-control-row'},bool('autoNudge',t('acpAutoNudge')),bool('autoTools',t('acpAutoTools')),bool('autoCommand',t('acpAutoCommand')),bool('autoModelContextLimit',t('acpAutoModel'))),number('modelContextLimit',t('acpLimit'),'1','1'),number('maxOverflowRetries',t('acpRetries'),'1','0'),number('nudgeGrowthIntervalTokens',t('acpGrowthInterval'),'1','1'),h('p',{className:'dcm-muted'},t('acpGrowthIntervalHelp')),h('label',{className:'dcm-control dcm-control-stack'},h('span',null,t('acpNudgeMessagesNormal')),h('textarea',{value:local.nudgeMessagesNormalText,onChange:e=>setField('nudgeMessagesNormalText',e.target.value),rows:2,spellCheck:false,maxLength:2000})),h('label',{className:'dcm-control dcm-control-stack'},h('span',null,t('acpNudgeMessagesEmergency')),h('textarea',{value:local.nudgeMessagesEmergencyText,onChange:e=>setField('nudgeMessagesEmergencyText',e.target.value),rows:2,spellCheck:false,maxLength:2000})),h('p',{className:'dcm-muted'},t('acpNudgeMessagesHelp')), h('label',{className:'dcm-control dcm-control-stack'},h('span',null,t('acpCoreOverrides')),h('textarea',{value:local.coreOverridesText,onChange:e=>setField('coreOverridesText',e.target.value),rows:5,spellCheck:false})),h('label',{className:'dcm-control dcm-control-stack'},h('span',null,t('acpPrompts')),h('textarea',{value:local.promptsText,onChange:e=>setField('promptsText',e.target.value),rows:5,spellCheck:false})))
            ),
            h('div',{className:'dcm-bar'},h('span',{role:'status',className:message.includes('失败')||message.includes('failed')?'dcm-note':'dcm-muted'},message|| (dirty?t('acpDirty'):'')),h('div',null,h('button',{type:'button',disabled:!dirty||saving,onClick:()=>{setDraft(null);setDraftRevision(null);setMessage('')}},t('acpDiscard')),message===t('acpSaveFailed')&&typeof snapshot.revision==='number'?h('button',{type:'button',disabled:saving,onClick:()=>{setDraftRevision(snapshot.revision);setMessage('')}},t('acpRebase')):null,' ',h('button',{type:'button',disabled:!dirty||saving||!snapshot.writable,onClick:apply},saving?t('acpPending'):t('acpApply'))))
          ));
        }
        function attachAcpShortcuts() {
          // rc.5 has no public hook to extend the already-filtered command rows.
          // Use the registered native source for both the launcher and typed '/'.
          // If the host's internal source shape changes, leave that source alone.
          const registry=ctx.get('inputTriggers')?.live;
          const sources=Array.isArray(registry?.sources)
            ? registry.sources.filter(source=>source.trigger==='/'&&source.name==='command') : [];
          const [source]=sources;
          if(sources.length!==1 || typeof source.matchSpace!=='function')return;
          const candidates=Object.getOwnPropertyDescriptor(source,'candidates');
          const onPick=Object.getOwnPropertyDescriptor(source,'onPick');
          if(!candidates?.writable || typeof candidates.value!=='function' ||
             !onPick?.writable || typeof onPick.value!=='function')return;

          const form=ctx.configForms.get(ACP_FORM);
          const offered=new WeakMap();
          const shortcuts=[['status','acpStatusUsage'],['compress','acpCompressUsage'],['decompress','acpDecompressUsage']];
          let active=true;
          const enabled=()=>{
            const snapshot=form.getSnapshot();
            return active&&snapshot.status==='ready'&&snapshot.value?.showAcpCommandShortcuts===true;
          };
          async function withShortcuts(session,request) {
            const rows=await candidates.value.call(this,session,request);
            if(!enabled() || request.signal.aborted || !Array.isArray(rows))return rows;
            const parentIndex=rows.findIndex(row=>row.name==='acp-prune'&&typeof row.hint==='string');
            if(parentIndex<0)return rows;
            const names=new Set(rows.map(row=>row.name));
            const parent=rows[parentIndex];
            const extra=shortcuts.map(([verb,usage])=>({name:`acp-prune ${verb}`,description:t(usage),...(parent.section===undefined?{}:{section:parent.section})}));
            if(extra.some(row=>names.has(row.name)))return rows;
            for(const row of extra)offered.set(row,session.sessionId);
            return [...rows.slice(0,parentIndex+1),...extra,...rows.slice(parentIndex+1)];
          }
          function pickShortcut(pick) {
            if(!offered.has(pick.candidate))return onPick.value.call(this,pick);
            if(!enabled() || pick.position!=='leading' || pick.via!=='menu' || pick.action!=='pick' ||
               offered.get(pick.candidate)!==pick.session.sessionId ||
               source.matchSpace(pick.session,'/acp-prune')?.claim?.name!=='acp-prune')return;
            // Stage only text. The native controller applies its draft-revision
            // guard, and native command admission handles an eventual Submit.
            return {text:`/${pick.candidate.name} `};
          }
          source.candidates=withShortcuts;
          source.onPick=pickShortcut;

          const refresh=()=>{
            const controllers=registry.controllers?.values;
            if(typeof controllers?.[Symbol.iterator]==='function'){
              for(const controller of controllers)controller.refreshOpenMenu?.();
            }
          };
          let wasEnabled=enabled();
          const stop=form.subscribe(()=>{
            const now=enabled();
            if(now===wasEnabled)return;
            wasEnabled=now;
            refresh();
          });
          refresh();
          return()=>{
            active=false;
            stop();
            if(source.candidates===withShortcuts)source.candidates=candidates.value;
            if(source.onPick===pickShortcut)source.onPick=onPick.value;
            refresh();
          };
        }
        ctx.effect(attachAcpShortcuts);
         ctx.slots.inject('settings.section',()=>ctx.slots.register({name:'settings.section',id:'context-monitor-acp',order:35,label:()=>t('settingsTitle'),locale:NS},AcpSettings));
        function Monitor(props){
          const t = props.t;
          const state=props.useProjection('localContextMonitor');
          const pressure=props.useProjection('contextPressure');
          const totals=props.useProjection('tokenUsage');
          const [view,setView]=React.useState(null),[query,setQuery]=React.useState(''),[tier,setTier]=React.useState('all'),[limit,setLimit]=React.useState(50);
            const [dialogBlock,setDialogBlock]=React.useState(null);
            const [dialogStack,setDialogStack]=React.useState([]);
            const [summaryBlock,setSummaryBlock]=React.useState(null);
            const lineageSummaryTrigger=React.useRef(null);
            const focusLineage=React.useCallback(node=>{
              if(!node||summaryBlock)return;
              const trigger=lineageSummaryTrigger.current;
              lineageSummaryTrigger.current=null;
              (trigger?.isConnected?trigger:node).focus({preventScroll:true});
            },[dialogBlock,summaryBlock]);
            const [backend,setBackend]=React.useState('unknown');
           const backendRequest=React.useRef(0);
           // The conversation scrollport ([data-conversation-scroll]) is shared across
           // view tabs and keeps the chat tab's offset when this view mounts, so the
           // context tab used to open mid-page. Reset it once per mount; re-renders
           // and the user's own scrolling inside this tab are left alone.
           const rootRef=React.useRef(null);
           React.useLayoutEffect(()=>{
             const el=rootRef.current;if(!el)return;
             el.scrollTop=0;
             const marked=el.closest('[data-conversation-scroll]');
             let scroller=marked;
             if(!scroller){let node=el.parentElement;while(node){const overflow=getComputedStyle(node).overflowY;if(node.scrollHeight>node.clientHeight+1&&(overflow==='auto'||overflow==='scroll')){scroller=node;break}node=node.parentElement}}
             if(scroller&&scroller.scrollTop>0)scroller.scrollTop=0;
           },[]);
           const refreshBackend=React.useCallback(async()=>{
             const id=++backendRequest.current;
             const result=await readSessionAcpStatus(props.sessionId);
             if(id===backendRequest.current)setBackend(result?.backend??'unknown');
           },[props.sessionId]);
           React.useEffect(()=>{
             const run=()=>void refreshBackend();
             const reload=()=>{setBackend('unknown');run();};
             const updateSession=id=>{if(id===props.sessionId)run();};
             const offs=[ctx.remote.$on('commands/change',run),ctx.remote.$on('api-session/added',summary=>updateSession(summary.sessionId)),ctx.remote.$on('api-session/removed',updateSession),ctx.remote.$on('agent-preset/selected',updateSession),ctx.on('connection/reset',reload)];
             run();
             return()=>{backendRequest.current++;for(const off of offs)off?.();};
           },[refreshBackend,props.sessionId]);
           const shownBackend=backendPresentation(backend);
           // One shared viewport for both trend charts; the hooks only write it.
           // `null` follows the newest 600 samples until the user zooms or pans.
           const total=state?state.samples.length:0;
           const trendGestures=useTrendGestures(total,view,setView);
           const cacheGestures=useTrendGestures(total,view,setView);
          if(!state)return h('div',{className:'dcm',ref:rootRef,role:'status'},h('style',null,css),h('div',{className:'dcm-inner'},h('h2',null,t('title')),h('p',null,t('noProjection'))));
          const viewport=trendEffectiveView(view,total),samples=total>0?state.samples.slice(Math.max(0,viewport.start),Math.min(total-1,viewport.end)+1):[],blocks=state.blocks,last=state.samples.at(-1);
          const capacity=pressure?.contextWindow??state.contextWindow;
          const projected=pressure?.projectedTokens;
          const occupancy=valid(projected)&&valid(capacity)&&capacity>0?projected/capacity:null;
          const hit=windowCacheShare(samples);
          const sum=totals?totals.uncachedInputTokens+totals.cacheReadTokens+totals.cacheWriteTokens:null;
          const normalized=query.trim().toLocaleLowerCase();
          const filtered=blocks.filter(b=>(tier==='all'||(tier==='generic'?!b.tier:String(b.tier)===tier))&&(!normalized||`${b.id} ${b.ref??''} ${b.topic??''}`.toLocaleLowerCase().includes(normalized))).slice().reverse();
          const stats=[['requests',state.sampleCount],['totalInput',sum],['cacheRead',totals?.cacheReadTokens],['output',totals?.outputTokens]];
          const statusKey={resident:'resident',folded:'folded',unknown:'unknownStatus',uncommitted:'uncommitted'};
          const byId=new Map(blocks.map(b=>[b.id,b]));
          const refOrder=b=>{const match=String(b.ref??'').match(/\d+/);return match?Number(match[0]):Number.MAX_SAFE_INTEGER};
          // A block's `parents` are the blocks folded INTO it, so the descendants are
          // exactly the replaced history this card absorbed (T3 chains included).
          const absorbedBy=block=>{
            const seen=new Set(),out=[];
            const walk=id=>{for(const parentId of byId.get(id)?.parents??[]){if(seen.has(parentId))continue;seen.add(parentId);const parent=byId.get(parentId);if(parent)out.push(parent);walk(parentId);}};
            walk(block.id);
            return out;
          };
          // Retained blocks come first, then replaced ones; inside each group the
          // block number counts DOWN (newest block first).
          const orderForDialog=(anchor,list)=>[anchor,...list].sort((a,b)=>{
            const rank=x=>x.status==='resident'?0:1;
            return rank(a)-rank(b)||refOrder(b)-refOrder(a);
          });
          // Every block stays listed; retained ones come first, then replaced
          // ones, each group newest-first by block number.
          const statusRank=b=>b.status==='resident'?0:1;
          const visible=filtered.slice().sort((a,b)=>statusRank(a)-statusRank(b)||refOrder(b)-refOrder(a)||b.seq-a.seq);
          // A card drills into the sources it absorbed. Replaced blocks keep their
          // own entry too, so a T2 inside a T3 dialog can still be inspected.
          const hasSources=b=>absorbedBy(b).length>0;
          // One reader for both surfaces: a card body and a dialog row open the
          // same summary view, so the two can never drift apart.
          const openSummary=block=>setSummaryBlock(block.id);
          // A leaf block has no drill-down, so its footer carries a short status
          // line instead of an empty left side.
          const footNote=b=>{const rank={resident:t('footResident'),folded:t('footFolded'),uncommitted:t('footUncommitted'),unknown:t('footUnknown')};return rank[b.status]??t('footUnknown')};
          const blockRows = visible.slice(0,limit).map(b => {
            const absorbed=absorbedBy(b);
            const facts=[
              b.tier?`T${b.tier}`:null,
              b.start!==null&&b.end!==null?`${b.start} … ${b.end}`:null,
              b.messages!==null&&b.messages!==undefined?`${b.messages} nodes`:null,
              b.originalTokens!==null?`${fmt(b.originalTokens)} → ≈${fmt(b.summaryTokensEstimate)}`:null,
            ].filter(Boolean);
            // Source chips live in the dialog, so every card keeps the same height.
            return h('article',{key:b.id,className:'dcm-block','data-status':b.status,onClick:event=>{if(event.target===event.currentTarget||event.target.closest('.dcm-block-open'))openSummary(b)}},
              h('div',{className:'dcm-block-head'},
                h('strong',{className:'dcm-block-ref'},b.ref||t('genericBlock')),
                h('span',{className:'dcm-state','data-status':b.status},t(statusKey[b.status])),
                h('code',{className:'dcm-block-id'},b.id)),
              h('div',{className:'dcm-block-open',onClick:()=>openSummary(b)},
                h('p',{className:'dcm-block-topic'},b.topic||t('noTopic')),
                facts.length?h('p',{className:'dcm-block-facts'},facts.map((fact, i) => h('span',{key:i},fact))):null),
              h('div',{className:'dcm-block-foot'},
                hasSources(b)
                  ? h('button',{type:'button',className:'dcm-lineage','aria-haspopup':'dialog',onClick:()=>{setDialogStack([]);setDialogBlock(b.id)}},`${t('openLineage')} · ${absorbed.length}`)
                  // Without a drill-down the row still needs a left anchor, so the
                  // timestamp does not float alone and the card keeps its balance.
                  : h('span',{className:'dcm-muted dcm-foot-note'},footNote(b)),
                h('span',{className:'dcm-muted dcm-foot-time'},time(b.time))),
              !b.closed?h('p',{className:'dcm-muted'},t('transactionOpen')):null,
              b.error?h('p',{className:'dcm-note'},t('transactionError')):null);
          });
          const dialogAnchor=dialogBlock?byId.get(dialogBlock):null;
          const dialogList=dialogAnchor?orderForDialog(dialogAnchor,absorbedBy(dialogAnchor)):[];
          // Drilling into a row pushes the previous anchor, so "返回" walks the
          // same chain back instead of dropping the reader out of the dialog.
          // The stack holds the ANCESTORS: back must restore the anchor it pops,
          // never the one exposed AFTER popping (which is what closed the dialog).
          const drillInto=id=>{setDialogStack(stack=>[...stack,dialogBlock]);setDialogBlock(id);};
          const drillBack=()=>{setDialogStack(stack=>{if(!stack.length)return stack;setDialogBlock(stack[stack.length-1]);return stack.slice(0,-1);});};
          const closeDialog=()=>{setDialogStack([]);setDialogBlock(null);};
          const canGoBack=dialogStack.length>0;
          const lineageDialog=dialogAnchor?h('div',{className:'dcm-dialog',role:'presentation',onClick:event=>{if(event.target===event.currentTarget)closeDialog()},onKeyDown:event=>{if(event.key==='Escape')closeDialog()}},
            h('div',{className:'dcm-dialog-card',role:'dialog','aria-modal':'true','aria-label':t('lineageTitle'),tabIndex:-1,ref:focusLineage},
              h('div',{className:'dcm-dialog-head'},
                h('h3',null,t('lineageTitle')),
                h('div',{className:'dcm-dialog-actions'},
                  canGoBack?h('button',{type:'button',onClick:drillBack},t('backDialog')):null,
                  h('button',{type:'button',onClick:closeDialog},t('closeDialog')))),
              h('p',{className:'dcm-muted'},t('lineageNote')),
              h('div',{className:'dcm-dialog-rows'},dialogList.map(block=>h('div',{key:block.id,className:'dcm-dialog-row','data-status':block.status},
                h('button',{type:'button',className:'dcm-dialog-summary','aria-label':`${t('summaryTitle')} · ${block.ref||block.id}`,'aria-haspopup':'dialog',onClick:event=>{lineageSummaryTrigger.current=event.currentTarget;openSummary(block)}}),
                h('div',{className:'dcm-dialog-line'},
                  h('strong',{className:'dcm-block-ref'},block.ref||t('genericBlock')),
                  h('span',{className:'dcm-muted'},block.tier?`T${block.tier}`:'—'),
                  h('span',{className:'dcm-muted'},`${fmt(block.originalTokens)} → ≈${fmt(block.summaryTokensEstimate)}`),
                  h('span',{className:'dcm-muted'},time(block.time))),
                h('div',{className:'dcm-dialog-line dcm-dialog-line-end'},
                  // A distilled block inside the chain keeps its own drill-down, so a
                  // T2 listed under a T3 can be opened without going back to the list.
                  hasSources(block)&&block.id!==dialogAnchor.id?h('button',{type:'button',className:'dcm-lineage','aria-haspopup':'dialog',onClick:()=>drillInto(block.id)},`${t('openLineage')} · ${absorbedBy(block).length}`):h('span',{className:'dcm-muted dcm-foot-note'},footNote(block)),
                  h('span',{className:'dcm-state','data-status':block.status},t(statusKey[block.status])))))))):null;
          const summaryAnchor=summaryBlock?byId.get(summaryBlock):null;
          const summaryDialog=summaryAnchor?h('div',{className:'dcm-dialog',role:'presentation',onClick:event=>{if(event.target===event.currentTarget)setSummaryBlock(null)},onKeyDown:event=>{if(event.key==='Escape')setSummaryBlock(null)}},
            h('div',{className:'dcm-dialog-card dcm-summary-card',role:'dialog','aria-modal':'true','aria-label':t('summaryTitle'),tabIndex:-1,ref:node=>node?.focus()},
              h('div',{className:'dcm-dialog-head'},
                h('h3',null,summaryAnchor.ref||t('genericBlock')),
                h('div',{className:'dcm-dialog-actions'},
                  h('button',{type:'button',onClick:()=>setSummaryBlock(null)},t('closeDialog')))),
              h('p',{className:'dcm-muted'},`${summaryAnchor.tier?`T${summaryAnchor.tier}`:'—'} · ${fmt(summaryAnchor.originalTokens)} → ≈${fmt(summaryAnchor.summaryTokensEstimate)} · ${time(summaryAnchor.time)}`),
              h('p',{className:'dcm-block-topic'},summaryAnchor.topic||t('noTopic')),
              summaryAnchor.summaryText?h('pre',{className:'dcm-summary-body'},summaryAnchor.summaryText):h('p',{className:'dcm-empty'},t('noSummaryBody')),
              summaryAnchor.summaryText&&summaryAnchor.summaryText.length>=4000?h('p',{className:'dcm-muted'},t('summaryTruncated')):null)):null;
          const blockTable = visible.length ? h('div',{className:'dcm-blocklist'},blockRows)
            : h('p',{className:'dcm-empty'},t('emptyFilter'));
          const blockFilters = h('div',{className:'dcm-filter'},
            h('input',{type:'search',value:query,'aria-label':t('search'),placeholder:t('search'),onChange:e=>{setQuery(e.target.value);setLimit(50)}}),
            h('select',{value:tier,'aria-label':t('tier'),onChange:e=>{setTier(e.target.value);setLimit(50)}},
              h('option',{value:'all'},t('all')),[1,2,3].map(n=>h('option',{key:n,value:String(n)},`T${n}`)),h('option',{value:'generic'},t('generic'))
            )
          );
          const blockBody = blocks.length ? h(React.Fragment,null,blockFilters,blockTable,
            visible.length>limit?h('button',{className:'dcm-spaced',type:'button',onClick:()=>setLimit(n=>n+50)},t('more')):null
          ) : h('p',{className:'dcm-empty'},t('noBlocks'));
          return h('div',{className:'dcm',ref:rootRef},h('style',null,css),h('div',{className:'dcm-inner'},
             h('header',{className:'dcm-header'},
               h('div',null,h('div',{className:'dcm-title'},h('h2',null,t('title')),h('span',{className:'dcm-tag'},t('readonly'))),h('p',{className:'dcm-muted'},t('subtitle'))),
               h('div',{className:'dcm-backendbar'},
                 h('p',{role:'status',className:'dcm-muted dcm-backend','data-present':shownBackend.detected},t('sessionBackend'),': ',t(shownBackend.label)),
                 h('button',{type:'button',onClick:refreshBackend},t('checkBackend')))),
            h('section',{className:'dcm-card'},h('div',{className:'dcm-grid'},stats.map(([key,value])=>h('div',{className:'dcm-stat',key},h('p',{className:'dcm-muted'},t(key)),h('div',{className:'dcm-value'},fmt(value))))),
              h('div',{className:'dcm-latest'},h('div',null,h('p',{className:'dcm-muted'},t('current')),h('div',{className:'dcm-value'},fmt(projected),' ',h('small',null,`/ ${fmt(capacity)}${occupancy!==null?` · ${pct(occupancy)}`:''}`)),h('div',{className:'dcm-meter','data-level':occupancy>=.85?'high':'normal',role:'meter','aria-label':t('current'),'aria-valuemin':0,'aria-valuemax':100,...(occupancy!==null?{'aria-valuenow':Math.min(100,occupancy*100)}:{})},h('span',{style:{width:occupancy===null?'0%':`${Math.min(100,occupancy*100)}%`}})),h('p',{className:'dcm-muted'},t('estimate'))),h('div',null,h('p',{className:'dcm-muted'},t('last')),h('div',{className:'dcm-value'},fmt(last?.input)),h('p',{className:'dcm-muted'},t('actual')),h('p',{className:'dcm-muted'},time(last?.time)))),h('p',{className:'dcm-muted dcm-spaced'},t('pressureNote')),h('p',{className:'dcm-muted'},t('historical'))),
            h('section',{className:'dcm-card'},h('div',{className:'dcm-bar'},h('h3',null,t('trend')),h('span',{className:'dcm-tag'},`${t('windowCount')}${samples.length} / ${total} ${t('samplesUnit')}`),h('button',{type:'button',disabled:view===null,onClick:()=>setView(null)},t('resetView'))),h(Chart,{samples,blocks,capacity,ratio:false,t,gestures:trendGestures}),h('div',{className:'dcm-legend'},['inputLegend','cacheLegend','foldLegend'].map((key,i)=>h('span',{key},h('i',{className:`dcm-dot ${i===1?'cache':i===2?'fold':''}`}),t(key)))),h('p',{className:'dcm-muted'},t('viewportHint')),h('p',{className:'dcm-muted dcm-spaced'},t('sampleNote'))),
            h('section',{className:'dcm-card'},h('div',{className:'dcm-bar'},h('h3',null,t('cacheTrend')),h('span',{className:'dcm-tag'},`${t('hit')} ${pct(hit)}`)),h(Chart,{samples,blocks,ratio:true,t,gestures:cacheGestures}),h('p',{className:'dcm-muted'},t('ratioNote')),
              h('details',{className:'dcm-spaced'},h('summary',null,t('trendData')),h('div',{className:'dcm-tablewrap'},h('table',null,h('thead',null,h('tr',null,['seq','time','input','cache','sampleHit','route'].map(k=>h('th',{key:k,scope:'col'},t(k))))),h('tbody',null,samples.slice(-50).reverse().map(s=>h('tr',{key:s.seq},h('td',null,s.seq),h('td',null,time(s.time)),h('td',null,fmt(s.input)),h('td',null,fmt(cacheReadOf(s))),h('td',null,pct(cacheShareOf(s))),h('td',null,`${s.provider??'—'}/${s.model??'—'}`)))))))),
            h('section',{className:'dcm-card'},h('div',{className:'dcm-bar'},h('h3',null,t('structure')),h('span',{className:'dcm-muted'},`${t('records')}: ${state.blockCount}`)),
              h('div',{className:'dcm-tiers'},[1,2,3].map(n=>h('span',{className:'dcm-tag',key:n},`T${n} · ${blocks.filter(b=>b.tier===n).length}`)),h('span',{className:'dcm-muted'},`${t('resident')}: ${blocks.filter(b=>b.status==='resident').length}`)),
              state.malformedLedgers>0?h('p',{className:'dcm-note'},t('unknownLedger')):null,
              blockBody,
              h('p',{className:'dcm-muted dcm-spaced'},t('sizeNote'))),
            state.droppedBlocks>0?h('p',{className:'dcm-note'},t('partial')):null,
            h('details',{className:'dcm-card'},h('summary',null,t('method')),h('p',null,t('methodText'))),
            lineageDialog,
            summaryDialog
          ));
        }
        function View(props){return h(Boundary,{key:props.sessionId,fallback:t('noProjection')},h(Monitor,props))}
        ctx.slots.inject('conversation.view',()=>ctx.slots.register({name:'conversation.view',id:'local-context-monitor',order:35,label:()=>t('tab'),locale:NS},View));
      }
    };
  }
});
