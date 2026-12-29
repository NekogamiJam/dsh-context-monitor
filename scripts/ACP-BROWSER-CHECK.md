# 隔离浏览器验收

**仅供本机隔离测试。** 先在开发工作树的 `artifacts/modern-fake-provider-host/` 准备一套受支持的 DSH npm 宿主和隔离 Web profile，使用候选包；不要在生产 Desktop 启用候选。以下操作不需要模型账号或 API 密钥。先退出用过同一测试 home 的其他测试进程。

## 打开测试页面

在开发工作树根目录打开一个临时 PowerShell 窗口，运行：

```powershell
$root = (Resolve-Path -LiteralPath 'artifacts/modern-fake-provider-host').Path
$overlay = (Resolve-Path -LiteralPath 'scripts/acp-isolated-no-providers.yml').Path
$env:DSH_HOME = Join-Path $root 'home'
$env:DSH_TELEMETRY_DISABLED = '1'
$cli = Join-Path $root 'node_modules/@deepseek-ai/dsh/lib/bin.js'
Set-Location -LiteralPath (Join-Path $root 'workspace')
node $cli web --patch $overlay --no-open --host 127.0.0.1 --port 0
```

手动在浏览器打开该进程打印的本机测试地址；不要分享它的临时认证参数、Cookie 或其他凭据。测试结束在这个 PowerShell 中按 `Ctrl+C`，然后关闭该窗口。不要进入生产地址，不要登录真实账号或安装其他插件。

## 通过条件

1. **更多 → 设置 → 上下文监控**能打开；看到 profile 全局开关、“不建议同时启用”的说明和「应用」。切换 `balanced` / `aggressive`，核对三项值分别为 `0.45 / 0.70 / 0.85`、`0.30 / 0.50 / 0.70`；改动任一非预设值显示自定义。切换预设不应立即写入；点「应用」才显示生效。高级选项初始折叠，展开可见谨慎操作提示及恢复默认按钮。
2. 用新隔离 profile 打开普通会话。分别用命令按钮和直接键入 `/` 唤起菜单，确认默认只有宿主 `/acp-prune`，没有三个快捷项。勾选「显示 ACP 命令快捷项」并应用，重新检查两个入口。搜索 `acp` 时三项紧跟原命令，搜索排除原命令的词时四项都消失。
3. 在有文字的草稿中，把插入点放在行内，分别打开命令按钮及输入 ` /`，检查原命令隐藏时三项同时消失。切换极简预设、访问子代理或切换 ACP 状态时，以每次菜单中原命令为准。用键盘和鼠标分别选择快捷项，检查只填入命令、保留其余草稿和附件。执行 `/acp-prune status` 确认宿主正常响应。用第二个标签页读取设置，关闭快捷项并应用后两个标签页均隐藏三项。
4. 检查窄屏与至少一种桌面宽度，若有条件再查明暗主题和仅键盘操作。监控页只应显示一行后端状态；确认的后端为绿色，未确认的为灰色。对齐水位、图表和压缩结构卡片的左右边；宽表只能在各自卡片内横滚。记录失败的步骤及预期／实际行为，截图前裁去地址栏与其他会话；只截这个隔离测试窗口。

这份清单不假设浏览器测试已执行。自动化脚本 `acp-isolated-web-smoke.mjs` 使用同一无真实模型路由 overlay，并独立验证 Host；它不能代替上述浏览器验收。
