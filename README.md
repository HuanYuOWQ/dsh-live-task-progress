# dsh-live-task-progress

简体中文 | [English](README.en.md)

Live task progress above the DSH composer, plus a measured HTTP(S) download tool, wait-task timers, and task controls. Tested on DeepSeek Harness 0.3.0-rc.4 (Windows desktop profile).

GitHub: <https://github.com/HuanYuOWQ/dsh-live-task-progress> · MIT License

任务进度条：在 DSH 输入框上方以整行紧凑面板显示运行超过 10 秒的任务；内置 `download_file` 下载器提供真实字节进度、速度、ETA 和多连接并发下载，另有等待任务时间条、查看输出、停止和跳过等待。

> 状态：早期版本（0.2.0）。已在 DSH 0.3.0-rc.4 / Windows 桌面 profile 实测；其他 DSH 版本与平台尚未验证。

![下载任务进度条](docs/images/download-progress.png)
![等待任务进度条](docs/images/wait-progress.png)
![带估算的命令进度条](docs/images/eta-progress.png)

## 功能

- 运行中的任务以整行面板显示在输入框上方（`conversation.input.dock`，任务待办栏之前）；不超过 `appearAfterMs`（默认 10 秒）就结束的任务不显示。每条任务占一行：标题、进度条、详细进度和操作按钮横向排列，信息过多时详细进度以省略号收起（悬停可看全文）。
- 等待/睡眠类后台任务同样会显示：任务标题、描述或 shell 命令能识别为等待（如 `wait 30000ms`、`wait 3 分钟`、`等待 30 秒`、`Start-Sleep -Milliseconds 30000`）时，会按已知时长绘制“估算”时间条并显示已用时间；运行不满 10 秒的等待仍不显示。当前 Agent 的工具清单里没有独立的 `wait` 工具，这里兼容的是 DSH 注册的后台任务（包括 shell sleep）；模型内部思考或单纯的 `job_output(wait:true)` 调用不会单独成行。
- `download_file` 工具把 HTTP(S) 文件下载到本地，并作为 DSH 后台任务运行：
  - 读取响应流时实时统计已下载字节、总大小（有 `Content-Length` 时）、百分比、速度和剩余时间。
  - 服务器支持 `Range` 时按连接数分段并行下载；默认 32 个连接，最多 256 个。小文件（< 4 MiB）、未知大小、压缩传输或不支持 `Range` 的服务器自动使用 1 个连接。
  - 大文件慢速链路可以通过工具参数 `connections` 临时拉到 256；服务器报错、429 或限流时降低连接数再试（每段失败会重试 3 次）。
  - 每段失败重试 3 次；首次连接有超时；数据停住超过 `stallAfterMs` 时进度行显示 `no data Ns`，但不会擅自中止，由用户决定是否停止。
  - 默认独占创建 `.part`。完成后优先使用硬链接创建目标，文件系统不支持硬链接时改为独占复制。复制过程可能看到尚未写完的目标，请等待任务完成。只有 `overwrite: true` 才允许替换已有文件。
- 估算约定：`pwsh` / `bash` 命令如果可能超过 10 秒，可在命令的 `description` 里附带预计时间，例如 `安装依赖（预计约 2 分钟）` 或 `Build project (ETA ~90s)`。插件读取该时间绘制估算条；没有估算就只显示已用时间和不确定进度。为避免模型漏写导致永远只有已用时间，Host 端有一道 guard：`timeoutMs` 超过 `appearAfterMs`（默认 10 秒）或设了 `run_in_background: true` 的 `pwsh` / `bash` 调用，如果 `description` 里没有可解析的预计时间（也不是纯等待描述），会在执行前被拒绝并提示模型补上 `（预计约 N 秒）` 后重试；短于门槛且非后台的命令不拦。
- 下载任务的进度条始终用实测值；估算只用于没有实测数据的任务，并明确标记“估算”。
- 操作：
  - **查看 / 收起**：展开任务的实时输出（不需要等任务结束）。
  - **停止**：两次确认后停止任务；正在前台等待的 `pwsh` 调用会被终止。
  - **跳过等待**仅在代理正用 `job_output(..., wait: true)` 等待 `pwsh` 或 `bash` 任务时出现。它发送一条用户立场消息（steer），结束等待但不中止任务。前台命令和 `download_file` 下载任务不显示该按钮。提示词会建议在可用时通过 `run_in_background` 启动长命令。

## 暂停、断点续传与校验

- 在下载任务上点击“暂停”或“继续”。同一会话也可用 `/tp-download pause <job-id>` 和 `/tp-download resume <job-id>`。可恢复的分段暂停时会断开请求，继续时从各自的写入位置重新请求。普通流暂停读取时，网络仍可能缓冲少量数据，服务器也可能超时。
- 已知大小、带强 ETag 或提供了预期 SHA-256 的文件会自动记录 `.part.resume.json`。下载过程中每 5 秒更新，停止或失败时再保存一次。保留它和 `.part`，然后用相同的 URL、路径和可选校验值重新调用 `download_file`，加上 `resume: true`。没有局部文件时会新建下载。续传要求服务器支持 Range，不能同时指定 `overwrite: true`。
- 续传前会核对本地每段的已写入字节和服务端版本。检查点只保存 URL 的摘要。旧版遗留的单独 `.part`、过期签名导致的 URL 变化或版本不匹配都会拒绝续传。不要用预分配文件的大小判断进度。
- 传入可选的 `sha256`，值为可信来源提供的 64 位十六进制摘要。文件发布前会从磁盘重新计算校验值。校验失败会保留临时文件，原目标不变。请核对来源和摘要后重新下载。
- “查看”面板默认跟随新输出。向上滚动会暂停跟随，重新勾选即可回到底部。点击“复制输出”复制当前面板保留的文本，已经被 DSH 丢弃的内容无法恢复。

例如，先下载文件，停止后用同样的参数继续。

```json
{"url":"https://example.org/model.bin","path":"model.bin","connections":4,"resume":true}
```

## 安装

当前只在 DSH 0.3.0-rc.4 的 Windows desktop profile 上验证。

不想自己构建的话，直接到 [Releases](https://github.com/HuanYuOWQ/dsh-live-task-progress/releases) 下载最新的 `dsh-live-task-progress-0.2.0.tgz`，在 DSH 的插件页安装这个 tgz 即可。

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
| `appearAfterMs` | 10000 | 任务运行满多久才出现在输入框上方；同步到浏览器，改动即时生效。 |
| `connections` | 32 | 默认并行连接数，1-256；实际数量还受文件大小（每段最少约 256 KiB）和服务器能力限制。 |
| `connectTimeoutMs` | 30000 | 等待响应头的超时；超过后该次请求失败（分段下载每段分别计时）。 |
| `stallAfterMs` | 15000 | 多久没有新数据就在进度行追加 `no data Ns`，不自动中止。 |
| `proxy` | 空 | 可选显式 HTTP(S) 代理，例如 `http://127.0.0.1:7890`。优先于环境变量和系统代理。 |
| `useSystemProxy` | true | 没有显式代理、环境变量代理时，Windows 上读取系统代理（仅 `http://`/`https://`，不支持 SOCKS/PAC）。 |
| `requireEstimate` | true | 是否用 Host guard 强制长命令在 description 里带预计时间；设为 false 后不拦截，只保留提示词约定。 |

环境变量代理由 DSH 启动器全局安装，下载工具直接复用；插件只额外处理显式配置和 Windows 系统代理。显式/系统代理使用插件依赖的 `undici`（`ProxyAgent` + 配套 fetch）建立隧道，主机名是本机回环地址时始终直连。进度文本与模型输出不会打印代理凭据。

## 限制

- 仅支持 HTTP(S) URL；不解析网页、不自动跟随登录或 DRM。
- 不编造百分比：没有总大小且没有服务器端分段信息时显示不确定进度和已下载字节。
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
lib/host.js            download_file 工具、DSH 任务注册、提示词约定
lib/transfer.js        断点检查、完整性验证与暂停控制
lib/downloader.js      流式下载、Range 分段、速度/ETA、重试、取消
lib/proxy.js           显式/环境/Windows 系统代理选择
lib/client.js          输入框上方任务面板（Host 工具 UI 与 wait/估算解析）
locale/                插件元数据
cordis.patch.yml       插件配置默认值
test/                  可独立运行的测试
docs/images/           README 截图
```
