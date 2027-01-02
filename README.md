# 任务进度条 · dsh-live-task-progress

简体中文 · [English](README.en.md) · [安装指南](https://huanyuowq.github.io/dsh-live-task-progress/) · [所有版本](https://github.com/HuanYuOWQ/dsh-live-task-progress/releases) · [MIT 许可](LICENSE)

**在 DeepSeek Harness（DSH）的输入框上方，看长任务跑到了哪一步。**

构建、测试和打包时查看当前动作、阶段进度和预计剩余时间。也支持并行下载和暂停恢复。默认立即显示任务。

## 安装

打开 DeepSeek Harness → **插件 → 添加插件**，在「包名或地址」里只粘贴下面这一行。

```text
dsh-live-task-progress
```

1. 在「安装源」中选择 **中国大陆镜像源** 或 **npm 官方源**，点击「安装」，再点「立即启用」。
2. 完全退出并重启 DSH。进入「插件 → 任务进度条 → 进度设置 → 动画」即可预览。

**如果显示「Git 仓库」**，请检查是否粘贴了 npm 介绍页网址。删掉网址，换成上面的包名。也不要加 `npm install`。

**如果超时或下载失败**，先切换安装源。也可以从 [国内镜像](https://registry.npmmirror.com/dsh-live-task-progress/-/dsh-live-task-progress-0.3.6.tgz)、[npm 官方源](https://registry.npmjs.org/dsh-live-task-progress/-/dsh-live-task-progress-0.3.6.tgz) 或 [GitHub](https://github.com/HuanYuOWQ/dsh-live-task-progress/releases/download/v0.3.6/dsh-live-task-progress-0.3.6.tgz) 下载 v0.3.6 的 `.tgz`。无需解压，在同一输入框填入文件的完整路径。安装依赖仍可能需要联网。

[图文安装与排查](https://huanyuowq.github.io/dsh-live-task-progress/) · [查看实测截图](https://github.com/HuanYuOWQ/dsh-live-task-progress/blob/main/docs/install.png) · [反馈安装问题](https://github.com/HuanYuOWQ/dsh-live-task-progress/issues/new?template=install.yml)

也可以在 **dsh-market** 搜索同名插件，安装后启用并重启。

## 效果预览

![三个并发构建任务，中间的短任务已完成，另外两个继续显示实测进度和预计时间](docs/images/build-result.png)

*图为 Harness 中的并发测试。短任务完成时留在原位，显示结果和用时，再平滑收起。*

## v0.3.6 · 立即显示，按阶段估时

- 默认立即显示。紧凑模式把文字和操作放在同一行，进度条独占下一行。短操作合并为读取、搜索和修改次数。至少两个子 Agent 同时活动时，空闲的提示栏可以显示并行数量。官方任务树出现时隐藏这条提示。
- 至少三次相似的成功记录、阶段顺序和用时都足够稳定时，按典型阶段耗时分段。文字里的百分比是当前阶段的实测值，分段条表示估算的整体进度。悬停可看样本依据。证据不足时退回阶段速度、历史参考或计时。
- 识别部分交互提示和重试日志。失败时提取常见错误类别、错误码和可用的文件行号，支持复制摘要。提示仅供判断，不会自动输入、重试或停止命令。
- 「显示与日志」新增两个默认关闭的选项。录屏隐私模式隐藏本插件中的文件名、命令、描述和原始日志，不会遮住 Harness 的聊天内容或其他插件。后台任务通知需要系统授权，仅在窗口失焦时提醒失败、可能需要输入和至少 30 秒的任务完成，只包含状态与数量。依赖当前会话面板保持挂载。

### 构建进度与本机预测

即使助手没有填写预计时间，面板也能显示当前动作。比如 `pnpm --filter web build` 会显示「构建项目 · web」，`Get-Content src/login.ts` 会显示「读取文件 · login.ts」。原命令可在「查看 → 查看原命令」中展开。具体的自然语言说明会尽量保留。

如果构建日志输出 `Building modules 7/36`，面板会显示「构建模块 · 19% · 7/36」。同一计数器累积至少三个进度点、跨度达到 1.5 秒后，按近期处理速度估算本阶段剩余时间。阶段达到 100% 后会提示命令仍在运行。只有成功退出才显示已完成。失败时如有非零退出码，也会一并显示。

进度停止变化时，面板会根据更新频率在 4–12 秒后停止用旧速度估时。未满 100% 的计数连续 12 秒不变时，会提示停留时长。长时间停顿后重新采样，避免拿暂停前的速度预测后续工作。

- **自动预测** 默认打开。当前会话面板在内存里学习成功的构建、测试、检查和安装命令，显示延迟与行数上限不影响已经观察到的任务计时。一次样本显示上次用时，两次以上相近样本可提供时间范围。实时速度优先，其次使用阶段或完整命令历史。区间是经验估算，工作量差异大时可能失准。
- **在本机保存工作区耗时** 默认关闭。开启后按工作目录和命令特征生成摘要键，每类保留最近 30 天内至多 12 个样本，最多 100 类。记录结束时间、耗时、识别到的阶段时间和初始估算。原始路径、命令与日志不会写入预测记录。缺少工作目录或安全摘要接口时只在会话内学习。旧版跨项目记录不参与预测。
- **预测统计** 展示保存的成功样本数、开始时有预测的次数和这些预测的绝对百分比误差中位数。点「清除耗时记录」可清除本机新旧记录。界面关闭时不会在后台收集新样本。
- **连续操作提示** 在同一轮的短操作之间显示当前或刚才的动作和观察时长。遇到官方任务树时让位，避免重复展示计划。60 秒未见终端新输出时仅提示静默，不自动中止。
- **构建阶段** 可识别 Vite、Next.js、Webpack、CMake、Ninja、Gradle、Maven、Jest、Vitest 等特定日志格式。只有阶段名称时不会编造计数。新阶段、错误、计数回退和总量变化会重置速度；普通穿插日志容许约 4 秒的短暂间隔。

- 在 **进度设置 → 进度来源** 里切换「官方时间线兼容」。默认「自动」仅在当前会话出现官方任务树时收紧行距，隐藏重复的估算条，保留估时文字、实测进度和操作按钮。另有「始终紧凑」和「完整显示」。
- 「识别终端进度」默认开启。只观察可见的 DSH Shell 任务，解析 Git、tqdm、Cargo、pytest、pip、Docker、curl、wget、7-Zip 和常见构建计数等特定格式。FFmpeg 需要日志同时保留输入时长和当前时间，剪辑、变速或多输入时可能不准确。无法识别、日志被截断或只有前台占位行时，回退到已有估时或计时。
- 「下载速度曲线」默认显示最近 32 个速度样本，窄屏自动隐藏。并发文件数、单文件限速和 Windows 任务栏在下方 Host 配置中设置。

## 进度设置

在「插件 → 任务进度条」点击 **进度设置**，也可以直接在详情页的配置区操作。

- **显示与日志** 可设置显示延迟、最多显示 1–6 个任务、紧凑模式和打开日志时是否自动跟随。
- **动画** 可选柔和、轻快或关闭，进度高光可单独关闭。点「成功」「失败」或「取消」，可预览中间任务结束时的效果，示例不会执行命令或写入耗时记录。系统减少动态效果的设置优先。
- **结果停留时间** 可选关闭、0.8 秒、1.6 秒（默认）、3 秒或 5 秒。关闭后任务结束时直接收起。
- 调整即时生效，保存在当前客户端的本地存储。点「恢复默认」后立即显示。升级保留已选秒数，旧版的默认「跟随插件配置」改为立即显示，仍可在下拉框中重新选择跟随。这些显示设置不会改变命令或下载策略。

默认允许不填 ETA 的命令。若旧配置中有 `requireEstimate: true`，删除该项或改为 `false` 即可恢复默认行为。

<details>
<summary>查看动画预览和结果停留时间设置</summary>

![在设置页模拟三个并发任务中的一项结束](docs/images/motion-preview.png)

</details>

### DSH Go

在支持 [原生插件桥](https://github.com/ccch1mneyyy/dsh-Go/blob/main/docs/plugins/hosts.md) 的 Host 安装本插件，在手机当前会话的原生任务面板查看后台任务、计时和下载进度。点击可控下载行暂停或继续。同一会话有两项及以上可暂停或可继续的下载时，面板还会显示对应的批量操作。也可用 `/tp-download pause-all` 或 `/tp-download resume-all`。命令行任务显示「构建项目」「运行测试」等动作名称。状态条在只有一个任务时显示可识别的下载百分比或命令当前阶段百分比。有多个任务时只显示任务数，分项进度在面板内查看。部分界面会在回复期间隐藏状态条。仅显示该会话名下的任务，不发送命令原文、保存路径和日志。没有原生桥的中继连接不显示这些入口。

### 兼容性

支持 DSH 0.2.0-rc.2、0.3.0-rc.2 和 0.4.0-alpha.1 起各自版本范围内的内核。0.2 下载使用固定会话目录，兼容逻辑只在本插件内生效。0.4 的前台命令先显示只读进度，转入后台后由真实任务行接管。

## 怎么看进度

| 任务 | 进度条显示什么 | 可以做什么 |
| --- | --- | --- |
| 用 `download_file` 下载文件 | 按已接收的字节统计。总大小已知时，显示百分比、速度和预计剩余时间 | 临时需要带宽时点「暂停」，之后点「继续」 |
| 运行 `pwsh` 或 `bash` | 显示动作、阶段计数、已用时间和有依据的预测范围 | 点「查看」跟随或复制输出，排查任务停在哪一步 |
| 后台等待或休眠 | 识别到等待时长后，显示已用和剩余时间 | 需要提前结束这次等待时，点「停止」并确认 |

**跳过等待和停止任务有什么区别？** 当助手正在等待后台命令返回时，点「跳过等待」可以让助手先做别的事，原命令继续运行。点「停止」并确认会终止任务。

## 试试下载

![下载到 62% 时手动暂停，会后继续下载，再展开项目打包日志](docs/demo/progress.gif)

*演示使用示例数据并加快了播放速度。暂停和继续由用户手动操作。*

把下面的链接换成实际的直链，发给 DSH。

> 请用 `download_file` 把 `https://example.org/model.bin` 下载到当前目录，保存为 `model.bin`。

如果任务已停止或下载失败，恢复前请保留 `.part` 和 `.part.resume.json`，并确认服务器支持分段请求。具体条件见[断点续传与校验](#断点续传与校验)。

## 任务识别与控制

每个任务在输入框上方占一行，详情放不下时可以悬停查看。可在「进度设置 → 显示与日志」选择延迟，选「跟随插件配置」时使用 `appearAfterMs`。

### 查看输出和跳过等待

- 点「查看」展开实时输出。向上滚动会暂停跟随，重新勾选即可回到底部。「复制输出」只能复制 DSH 仍然保留的文本。
- 只有助手通过 `job_output(..., wait: true)` 等待后台 `pwsh` 或 `bash` 命令时，才会出现「跳过等待」。点击后，插件会以用户身份发送一条消息，让助手结束等待。原命令继续运行。
- 需要终止任务时，点「停止」再点「确认停止」。这也会终止正在前台等待的 `pwsh` 调用。

### 进度是怎么算的？

- **命令**优先显示可识别的阶段进度。缺少实测和稳定历史时，可依据 `description` 里的预计耗时绘制斜纹条，例如 `安装依赖（预计约 2 分钟）`。超时后会显示超出多久。没有估算时，只显示已用时间和不确定进度条。
- **等待**根据任务标题、描述或命令里的时长计时，例如 `等待 30 秒` 或 `Start-Sleep -Milliseconds 30000`。只有 DSH 注册的任务才会出现。模型思考和单独的 `job_output` 调用不会新增一行。
- **下载**按实际收到的字节计算百分比。总大小未知时，有预计耗时就显示「估算」，否则只显示已下载字节和不确定进度条。

默认不向助手索要预计耗时，也不注册拦截器。可显式设置 `suggestEstimate: true` 开启可选提示。即使超时上限设为 30 秒，命令实际只跑了 2 秒，也会直接完成，面板不会出现。

只有显式开启 `requireEstimate` 时才会检查 `pwsh` 和 `bash`。此时若 `timeoutMs` 大于 `appearAfterMs` 或 `run_in_background: true`，缺少有效估算的调用会被拒绝并要求助手重试。能识别出时长的纯等待描述除外。

### 并行下载和文件写入

- `download_file` 在后台下载 HTTP(S) 文件。服务器支持 `Range` 时默认使用 32 个连接，可用 `connections` 调整至最多 256 个。小于 4 MiB、总大小未知、压缩传输或服务器不支持分段时使用单连接。
- 每段失败最多重试 3 次。出现 HTTP 429 或限流时，请降低连接数。等待响应头有超时限制。超过 `stallAfterMs` 未收到新数据时，面板显示 `no data Ns`，任务会继续等待。
- 下载器独占创建 `.part` 临时文件。完成后优先通过硬链接创建目标文件，不支持时改用独占复制。复制期间目标可能尚未写完，请等待任务完成。只有 `overwrite: true` 才允许替换已有文件。

## 断点续传与校验

- 在下载任务上点击“暂停”或“继续”。同一会话也可用 `/tp-download pause <job-id>` 和 `/tp-download resume <job-id>`。可恢复的分段暂停时会断开请求，继续时从各自的写入位置重新请求。普通流暂停读取时，网络仍可能缓冲少量数据，服务器也可能超时。
- 文件大小已知时，只要服务器返回强 ETag，或你提供了预期的 SHA-256，插件就会自动记录 `.part.resume.json`。下载过程中每 5 秒更新，停止或失败时再保存一次。保留它和 `.part`，然后用相同的 URL、路径和可选校验值重新调用 `download_file`，加上 `resume: true`。没有局部文件时会新建下载。续传要求服务器支持 Range，不能同时指定 `overwrite: true`。
- 续传前会核对本地每段的已写入字节和服务端版本。检查点只保存 URL 的摘要。旧版遗留的单独 `.part`、过期签名导致的 URL 变化或版本不匹配都会拒绝续传。不要用预分配文件的大小判断进度。
- 传入可选的 `sha256`，值为可信来源提供的 64 位十六进制摘要。文件发布前会从磁盘重新计算校验值。校验失败会保留临时文件，原目标不变。请核对来源和摘要后重新下载。

例如，先下载文件，停止后用同样的参数继续。

```json
{"url":"https://example.org/model.bin","path":"model.bin","connections":4,"resume":true}
```

<details>
<summary>查看下载、等待和命令的原始截图</summary>

![下载任务进度条](docs/images/download-progress.png)
![等待任务进度条](docs/images/wait-progress.png)
![带估算的命令进度条](docs/images/eta-progress.png)

</details>

## 从源码打包

1. 在仓库根目录安装依赖并打包：

   ```sh
   pnpm install
   pnpm pack
   ```

2. 在 DSH 中安装生成的 `dsh-live-task-progress-*.tgz`。安装时请使用 tgz，不要直接把本目录当成插件绑定到 profile。
3. 安装后**完全重启 DSH**。Host 端模块改动只有在重启后加载；Client 侧界面注册通常会热更新。
4. 因为 Host 会从 profile 的 `node_modules` 解析依赖，如果是在 DSH 进程中运行，请安装安装包，不要把未安装在 profile 里的链接目录直接指向插件源码。

## 配置

在 profile 中覆盖本插件行的 `config`：

| 字段 | 默认 | 说明 |
|---|---:|---|
| `appearAfterMs` | 10000 | 选择「跟随插件配置」时的显示延迟（毫秒），也用于显式开启的 ETA 提示与检查。 |
| `maxActiveDownloads` | 0 | 每个插件实例的并发文件数。0 表示不限制，正整数启用先进先出队列。暂停保留名额，排队项可以停止。 |
| `downloadLimitKiBps` | 0 | 每个文件的写入速率上限（正整数 KiB/s），所有分段共享。0 表示不限速。网络缓冲会造成短时波动。 |
| `windowsTaskbar` | false | Windows 桌面端可选。按字节汇总活跃下载，未知总量显示不确定进度。首次下载时启动随包 PowerShell 脚本，仅读取数字进度并操作 Harness 主窗口。优先使用 PowerShell 7，策略不允许运行时跳过。 |
| `connections` | 32 | 默认并行连接数，1-256；实际数量还受文件大小（每段最少约 256 KiB）和服务器能力限制。 |
| `connectTimeoutMs` | 30000 | 等待响应头的超时；超过后该次请求失败（分段下载每段分别计时）。 |
| `stallAfterMs` | 15000 | 多久没有新数据就在进度行追加 `no data Ns`，不自动中止。 |
| `proxy` | 空 | 可选显式 HTTP(S) 代理，例如 `http://127.0.0.1:7890`。优先于环境变量和系统代理。 |
| `useSystemProxy` | true | 没有显式代理、环境变量代理时，Windows 上读取系统代理（仅 `http://`/`https://`，不支持 SOCKS/PAC）。 |
| `requireEstimate` | false | 严格检查命令预计耗时。开启后优先于 `suggestEstimate`，会向助手说明规则。 |
| `suggestEstimate` | false | 在系统提示中建议助手为长命令提供耗时估算。关闭后仍显示已有估算。 |
| `enableDownload` | true | 注册 `download_file` 工具和 `/tp-download` 控制命令。关闭后仍可查看命令进度和日志。 |

**只用任务面板**时，可将以下三项合并到现有 `config` 并完全重启 DSH。这样插件不会注册 ETA 提示、命令拦截器或下载工具。需要保留下载能力时，把 `enableDownload` 改为 `true` 即可。

```yaml
requireEstimate: false
suggestEstimate: false
enableDownload: false
```

环境变量代理由 DSH 启动器全局安装，下载工具直接复用；插件只额外处理显式配置和 Windows 系统代理。显式/系统代理使用插件依赖的 `undici`（`ProxyAgent` + 配套 fetch）建立隧道，主机名是本机回环地址时始终直连。进度文本与模型输出不会打印代理凭据。

## 限制

- 仅支持 HTTP(S) URL；不解析网页、不自动跟随登录或 DRM。
- 只有在总大小已知时才显示下载百分比。
- 分段下载会核对 `Content-Range`、响应长度和服务端提供的版本标识。缺少可靠的版本标识时，无法识别所有等长文件变更。对可能被原地替换的资源，建议设置 `connections: 1`。
- 前台 `pwsh` 等待中点击“跳过等待”无效（该按钮不显示）；这是 DSH 工具调用语义的限制。
- 独立的后台 wait 计时任务（例如 shell `sleep`）显示为时间条，但当前**不显示**“跳过等待”；停止该任务会提前结束等待。
- Windows `ProxyOverride` 绕过列表尚未实现；系统代理的完整实际链路（真实开启系统代理 + 下载）尚待人工验证。
- 插件写入使用 Host 进程文件权限，不经过 shell 沙箱。

## 开发与测试

需要 Node 22+ 与 pnpm；本地测试使用 DSH 自带 Node 24.22.3。

```sh
pnpm install
pnpm test
```

测试覆盖下载速度窗口、Range 分段与回退、取消与 `.part`、代理 CONNECT 隧道下载、Host 工具注册、Client 模块注册与预估/等待解析。测试使用随机本地端口，运行产物写入 `test/test-run/`（已忽略）。Host 测试需要 devDependency `@deepseek-ai/schemastery`；运行时该包由 DSH 提供。

如果 `pnpm test` 提示找不到 `node`（例如直接使用 DSH 自带 Node 且没有把它加入 PATH），可以在仓库根目录用该 Node 直接运行 `node test/run-tests.mjs`。

开发注意：

- Host 侧是 `lib/host.js` 与 `lib/downloader.js` / `lib/proxy.js`；Client 侧是 `lib/client.js`，无需构建步骤。
- 修改 Host 代码后，安装新版本并重启 DSH；Client 侧修改通常随插件重装热更新。
- 本地开发目录里的 `node_modules/@deepseek-ai/schemastery`、`node_modules/undici` 只是联调链接，不会进安装包；发布包通过 `package.json` 声明依赖。

## 目录

```text
lib/scheduler.js       下载队列与分段共享限速
lib/taskbar.js / .ps1  可选 Windows 桌面进度
lib/host.js            download_file 工具、DSH 任务注册、提示词约定
lib/transfer.js        断点检查、完整性验证与暂停控制
lib/downloader.js      流式下载、Range 分段、速度/ETA、重试、取消
lib/proxy.js           显式/环境/Windows 系统代理选择
lib/client.js          输入框上方任务面板（Host 工具 UI 与 wait/估算解析）
lib/working-directory-compat.js  旧版会话目录兼容
lib/dsh-go.js          手机原生状态条和面板
locale/                插件元数据
cordis.patch.yml       插件配置默认值
test/                  可独立运行的测试
docs/images/           README 截图
docs/demo/             下载演示动图（不随插件打包）
```
