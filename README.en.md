# Live Task Progress for DeepSeek Harness

English · [简体中文](README.md) · [Releases](https://github.com/HuanYuOWQ/dsh-live-task-progress/releases) · [MIT license](LICENSE)

**Track long-running tasks just above the DSH message box.** Follow builds, tests and packaging steps with live counters, time estimates and expandable logs. Pause and resume downloads from the same panel. Tasks appear immediately by default.

## Installation

Open **Plugins → Add plugin** in DeepSeek Harness and paste just the package name.

```text
dsh-live-task-progress
```

1. Choose the official npm registry or the mainland China mirror under the installation source. Install and enable the plugin.
2. Quit and restart DSH. Open the plugin’s progress settings and preview an animation.

**Seeing “Git repository”?** DSH may interpret the npm package page URL as a Git repository. Replace the URL with the package name above. Omit `npm install`.

**Download failed?** Switch registries or download the v0.3.6 `.tgz` from [npm](https://registry.npmjs.org/dsh-live-task-progress/-/dsh-live-task-progress-0.3.6.tgz), the [China mirror](https://registry.npmmirror.com/dsh-live-task-progress/-/dsh-live-task-progress-0.3.6.tgz) or [GitHub](https://github.com/HuanYuOWQ/dsh-live-task-progress/releases/download/v0.3.6/dsh-live-task-progress-0.3.6.tgz). Paste the absolute file path into the same field without extracting the archive. Dependencies may still require internet access.

[Installation guide in Chinese](https://huanyuowq.github.io/dsh-live-task-progress/) · [Screenshot](https://github.com/HuanYuOWQ/dsh-live-task-progress/blob/main/docs/install.png) · [Report installation issues](https://github.com/HuanYuOWQ/dsh-live-task-progress/issues/new?template=install.yml)

You can also search **dsh-market** for the package name, install, enable and restart.

## Preview

![Three concurrent builds in DSH with the middle task complete and the other two still progressing](docs/images/build-result.png)

*In this Harness test, the short task shows its result and duration in place before collapsing.*

## v0.3.6 · Instant display and stage estimates

- Compact mode puts text and actions on one line, with a full-width bar below. Short reads, searches and edits are grouped. When at least two subagents are active, their count can appear in the same space. This summary yields to the official task tree.
- After at least three comparable successful runs with consistent stage order and duration, the bar shows estimated overall progress weighted by typical stage durations. The text percentage still measures the current stage. Hover for the sample basis. Less reliable runs use phase speed, historical estimates or elapsed time.
- Recognizes common input prompts, retry messages and failure codes. Copy a concise error summary when available. The plugin never answers prompts or stops a stalled command automatically.
- Two optional settings under Display & logs are off by default. Recording privacy hides filenames, commands, descriptions and logs within this plugin only. Background alerts require permission and an open session panel. When the window loses focus, they report failures, possible input prompts and completions after at least 30 seconds using only status and counts.

### Build progress and local estimates

The panel translates commands into actions such as **Build project · web** or **Read file · login.ts**. Expand **View → Show command** for the original shell invocation. Specific natural-language descriptions can provide additional context.

For `Building modules 7/36`, the strip shows **Build modules · 19% · 7/36**. Three distinct readings over at least 1.5 seconds allow an estimate for this phase. At 100% the panel indicates that the command is still running. The final result includes the duration and any nonzero exit code reported on failure.

Depending on the usual update interval, the panel stops using a stale rate after 4–12 seconds. A counter below 100% that stays unchanged for 12 seconds gets a notice showing how long it has been stationary. The panel samples progress again after a long pause.

- **Automatic estimates** are on by default. Successful builds, tests, checks and dependency installations observed in the open session teach its in-memory model, including jobs below the display delay or row limit. One sample shows the last duration. Two or more consistent samples can produce a range. Recent throughput takes precedence over stage and command history. The ranges are heuristic.
- **Save workspace timings locally** is opt-in. Digests separate working directories and command signatures. The client keeps at most 100 groups of 12 samples each, using a 30-day window. Samples include completion time, duration, phase offsets and the initial estimate. No raw paths, commands or logs are written to the forecast store. Missing directory or digest support limits learning to memory. Old pooled history does not inform predictions.
- **Statistics** count saved runs, runs with initial forecasts and their median absolute percentage error. Clear timings deletes current and legacy local records. Learning stops when the panel unmounts.
- **Activity between commands** shows the current or most recent action in a turn, yielding to an official task tree. A minute without fresh output triggers a quiet notice with no automatic cancellation.
- **Build stages** recognize specific Vite, Next.js, Webpack, CMake, Ninja, Gradle, Maven, Jest and Vitest formats. Stage names alone do not imply percentages. Counter changes reset throughput. A four-second grace period covers interleaved logs.

- **Progress settings → Sources → Timeline layout** defaults to Auto. With an official task tree in this conversation, rows tighten and estimated bars disappear. Timing text, measured bars and actions remain visible. Choose Always compact or Full layout to override this behavior.
- **Detect terminal progress** observes visible DSH shell jobs. It recognizes specific Git, tqdm, Cargo, pytest, pip, Docker, curl, wget, 7-Zip and build counters. FFmpeg needs both input duration and current time in the available log. Trimming, speed changes or multiple inputs may skew the result. Unknown formats, truncated logs and foreground placeholders fall back to estimates or elapsed time.
- **Download speed graph** shows up to 32 speed samples and hides on narrow screens. Configure parallel downloads, rate limits and optional Windows taskbar progress on the host.

## Progress settings

Open **Plugins → Task progress → Progress settings** or scroll to the controls on the plugin page.

- **Display & logs** controls the delay, number of visible tasks (1–6), compact layout and automatic following when opening logs.
- **Motion** offers Smooth, Quick or Off and an independent progress highlight. Simulate success, failure or cancellation of the middle task without running a command or recording timings. System reduced motion takes priority.
- **Result duration** controls how long a finished task stays visible. Choose 0.8, 1.6 (default), 3 or 5 seconds, or Off to collapse immediately.
- Changes apply immediately and persist in local storage on this client. Reset restores immediate display. Upgrades preserve numeric delays. Select Plugin default again to follow the host delay. Display preferences do not change command or download policy.

Commands can omit ETA by default. Remove any old `requireEstimate: true` setting or set it to `false` to use this default.

<details>
<summary>Preview the motion and result controls</summary>

![Simulating a task outcome in the Motion tab](docs/images/motion-preview.png)

</details>

### DSH Go

Install on a host with the [native bridge](https://github.com/ccch1mneyyy/dsh-Go/blob/main/docs/plugins/en/hosts.md). The native session panel shows background jobs, elapsed times and download progress. Tap a controllable download to pause or resume. Two or more eligible downloads in one session enable the matching bulk action. Commands include `/tp-download pause-all` and `/tp-download resume-all`. Shell tasks show action labels such as Build project and Run tests. For a single task the strip can show a download percentage or a recognized shell stage percentage. With multiple tasks it shows the count, with individual progress in the panel. The host may hide the strip during replies. Only session-owned jobs are shown. Commands, paths and logs are omitted. Relay connections without a bridge do not show these surfaces.

### Compatibility

The supported DSH lines start at 0.2.0-rc.2, 0.3.0-rc.2 and 0.4.0-alpha.1 respectively. Older hosts use a plugin-local fallback for the fixed session directory. On 0.4 a read-only foreground command row gives way to a controllable row when the job moves to the background.

## Reading the panel

| Task | What you see | What you can do |
| --- | --- | --- |
| Download with `download_file` | Bytes received. For files of known size, the percentage, speed and estimated time left | Select **Pause** to free up bandwidth, then **Resume** to continue |
| Run `pwsh` or `bash` | Action, stage counters, elapsed time and an estimate when supported | Select **View** to follow or copy live output |
| Wait or sleep in the background | Elapsed and remaining time when the duration is known | Select **Stop** and confirm to end the timer early |

**Skip wait or stop the task?** When the agent is waiting for a background command, **Skip wait** frees the agent to work on something else while the command continues. **Stop** terminates the task after confirmation.

## Try a download

![Pause a download at 62%, resume it after a meeting, then open the live build log](docs/demo/progress.gif)

*This accelerated demo uses sample data. You control when to pause and resume.*

Replace the example URL with a direct file link and send this message to DSH.

> Use `download_file` to download `https://example.org/model.bin` into the current directory as `model.bin`.

After a failure or cancellation, keep both `.part` and `.part.resume.json` and make sure the server supports range requests. See [Pause, resume and verification](#pause-resume-and-verification) for details.

## Task detection and controls

Each task takes one row above the composer. Hover over truncated details to read them. Select a delay in Display & logs or choose Plugin default to follow `appearAfterMs`.

### Follow output or skip a wait

- Select **View** to see live output. Scroll up to pause automatic scrolling and check **Follow output** to return to the bottom. **Copy output** copies only the text DSH still retains.
- **Skip wait** appears while the agent waits for a background `pwsh` or `bash` job through `job_output(..., wait: true)`. It sends a message on your behalf to end the wait. The command keeps running.
- Select **Stop** and confirm to terminate the task. This also terminates a foreground `pwsh` call waiting on it.

### How progress is calculated

- **Commands** prefer a recognized phase. Without useful measurements or history, they can use the time estimate in `description`, such as `Build project (ETA ~90s)`. The striped bar shows when the command runs past its estimate. Without an estimate the panel shows elapsed time and an indeterminate bar.
- **Timers** use durations in job titles, descriptions or commands such as `wait 30 seconds` and `Start-Sleep -Milliseconds 30000`. Only jobs registered with DSH get a row. Model thinking and a standalone `job_output` call do not create one.
- **Downloads** use the actual byte count. If the total is unknown, a supplied duration produces a bar marked **estimated**. Otherwise the bar is indeterminate and the byte count remains visible.

By default the plugin adds no ETA hint or guard. Set `suggestEstimate: true` to enable the optional hint. A command with a 30-second timeout that finishes in two seconds runs immediately and never appears in the panel at the default threshold.

Only explicit `requireEstimate: true` enables strict checks. In this mode, a `pwsh` or `bash` call with `timeoutMs` above `appearAfterMs` or `run_in_background: true` requires a valid ETA or a timed wait description. Otherwise the plugin rejects the call and asks the agent to retry.

### Parallel downloads and file handling

- `download_file` runs as a background HTTP(S) job. Servers supporting `Range` allow 32 connections by default and up to 256 via `connections`. Files under 4 MiB, unknown sizes, compressed transfers and servers without `Range` use a single connection.
- Each segment gets up to three retries. Reduce the connection count if the server throttles requests or returns HTTP 429. Waiting for headers has a timeout. If data stalls longer than `stallAfterMs`, the panel shows `no data Ns` and the job keeps waiting.
- The downloader creates an exclusive `.part` file and uses a hard link to publish the result when possible. Otherwise it uses an exclusive copy, which may be visible before completion. Wait for the job to finish. Replacing an existing file requires `overwrite: true`.

## Pause, resume and verification

- Use **Pause** and **Resume** on the download row or enter `/tp-download pause <job-id>` and `/tp-download resume <job-id>` in the owning session. Resumable range requests disconnect on pause. Ordinary streams stop reading and may buffer data or time out.
- For a known length with a strong ETag or a supplied SHA-256, the downloader saves a `.part.resume.json` checkpoint every five seconds and on cancellation or failure. Keep it alongside `.part`. Call `download_file` again with the same URL, path and optional digest plus `resume: true`. A missing partial starts a new download. Resuming requires Range support and cannot be combined with `overwrite: true`.
- The checkpoint stores a URL digest. Resume validates each local prefix and the remote version. An old partial without a checkpoint, a changed URL or a changed version prevents recovery. Preallocated file size does not indicate progress.
- Set `sha256` to a trusted 64-digit hexadecimal SHA-256 digest to verify the complete file on disk before publication. On mismatch the partial is retained and the destination remains unchanged. Check the source and digest before restarting.

Use the same arguments to start a download and continue it after stopping.

```json
{"url":"https://example.org/model.bin","path":"model.bin","connections":4,"resume":true}
```

<details>
<summary>Original screenshots of downloads, timers and commands</summary>

![Download task progress bar](docs/images/download-progress.png)
![Wait task progress bar](docs/images/wait-progress.png)
![Command progress bar with an estimate](docs/images/eta-progress.png)

</details>

## Build from source

1. From the repository root, install dependencies and pack:

   ```sh
   pnpm install
   pnpm pack
   ```

2. Install the generated `dsh-live-task-progress-*.tgz` in DSH. Install the tgz; do not bind this directory directly to the profile as a plugin.
3. After installation, **fully restart DSH**. Host-side module changes load only after a restart; client-side UI registrations usually hot-reload.
4. The Host resolves dependencies from the profile's `node_modules`. From a running DSH, install the package rather than pointing the profile at a source link directory that is not installed in the profile.

## Configuration

Override `config` on this plugin's row in the profile:

| Field | Default | Description |
|---|---:|---|
| `appearAfterMs` | 10000 | Display delay in milliseconds when following the host. Also used by opt-in ETA prompts and checks. |
| `maxActiveDownloads` | 0 | Concurrent files per plugin instance. A positive integer enables FIFO queueing. Paused files keep their slots. Queued files can be stopped. |
| `downloadLimitKiBps` | 0 | Positive integer write rate per file in KiB/s shared by all ranges. Zero disables pacing. Network buffering can cause short bursts. |
| `windowsTaskbar` | false | Windows desktop only. Aggregate active downloads by byte count, showing indeterminate progress for unknown sizes. The first download starts the bundled PowerShell helper for the Harness main window. It takes numeric samples only, prefers PowerShell 7 and skips progress if blocked by policy. |
| `connections` | 32 | Default parallel connections, 1–256; the actual count is also limited by file size (about 256 KiB minimum per segment) and server capabilities. |
| `connectTimeoutMs` | 30000 | Timeout waiting for response headers; on expiry that request fails (each segment is timed separately). |
| `stallAfterMs` | 15000 | Append `no data Ns` to the progress line after this long without new data; does not abort automatically. |
| `proxy` | empty | Optional explicit HTTP(S) proxy, e.g. `http://127.0.0.1:7890`. Takes priority over environment variables and the system proxy. |
| `useSystemProxy` | true | With no explicit or environment proxy, read the Windows system proxy (HTTP/HTTPS only; SOCKS/PAC are not supported). |
| `requireEstimate` | false | Enforce strict ETA checks and explain the rule to the agent, overriding `suggestEstimate`. |
| `suggestEstimate` | false | Suggest an ETA for long commands in the system prompt. Existing estimates still display when disabled. |
| `enableDownload` | true | Register `download_file` and the `/tp-download` command. Shell progress and logs work independently. |

**Panel only** — merge these settings into your existing `config` and fully restart DSH. This disables the ETA prompt, command guard and download tool. Set `enableDownload` to `true` to keep downloads available.

```yaml
requireEstimate: false
suggestEstimate: false
enableDownload: false
```

Environment-variable proxies are installed globally by the DSH launcher and reused by the download tool. The plugin only adds explicit configuration and the Windows system proxy. Explicit/system proxies use the plugin's `undici` (`ProxyAgent` plus its matching fetch) to establish a tunnel; loopback hostnames always connect directly. Progress text and model output never print proxy credentials.

## Limitations

- HTTP(S) URLs only; no web-page parsing and no automatic login or DRM handling.
- Download percentages require a known total size.
- Segmented downloads check `Content-Range`, response lengths and the version identifiers supplied by the server. Without a reliable validator, changes that preserve the file size may go undetected. Use `connections: 1` for resources that may be replaced during a download.
- Clicking "Skip wait" during a foreground `pwsh` wait has no effect (the button is not shown); this is a limitation of DSH tool-call semantics.
- Standalone background wait timer jobs (e.g. a shell `sleep`) get a timed bar but currently **do not show** "Skip wait"; stopping such a job ends the wait early.
- The Windows `ProxyOverride` bypass list is not implemented; the full real system-proxy path (system proxy actually enabled + download) still needs manual verification.
- Plugin writes use the Host process file permissions and do not go through the shell sandbox.

## Development and tests

Requires Node 22+ and pnpm; local tests use DSH's bundled Node 24.22.3.

```sh
pnpm install
pnpm test
```

Tests cover the download speed window, Range segments and fallback, cancellation and `.part`, proxy CONNECT tunnel downloads, Host tool registration, Client module registration, and estimate/wait parsing. Tests use random local ports and write artifacts to `test/test-run/` (gitignored). Host tests need the `@deepseek-ai/schemastery` devDependency; at runtime DSH provides that package.

If `pnpm test` cannot find `node` (for example you are using DSH's bundled Node without adding it to PATH), run `node test/run-tests.mjs` from the repository root with that Node.

Development notes:

- Host: `lib/host.js` plus `lib/downloader.js` / `lib/proxy.js`; client: `lib/client.js` with no build step.
- After Host changes, install the new version and restart DSH; client changes usually hot-reload with a plugin reinstall.
- The local development links `node_modules/@deepseek-ai/schemastery` and `node_modules/undici` are only for development and are not included in the package; the release package declares its dependencies in `package.json`.

## Layout

```text
lib/scheduler.js      Download queue and shared pacing
lib/taskbar.js / .ps1 Optional Windows desktop integration
lib/host.js           download_file tool, DSH job registration, prompt convention
lib/transfer.js       checkpoints, checksum verification and pause controls
lib/downloader.js     streaming download, Range segments, speed/ETA, retries, cancellation
lib/proxy.js          explicit / environment / Windows system proxy selection
lib/client.js         task panel above the composer (host-tool UI and wait/estimate parsing)
lib/working-directory-compat.js  Legacy session directory fallback
lib/dsh-go.js          Native mobile strip and panel
locale/               plugin metadata
cordis.patch.yml      plugin configuration defaults
test/                 standalone tests
docs/images/          README screenshots
docs/demo/            README animation (excluded from the plugin package)
```
