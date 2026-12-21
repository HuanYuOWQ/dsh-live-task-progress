# dsh-live-task-progress

English | [简体中文](README.md)

Live task progress above the DSH composer, plus a measured HTTP(S) download tool, wait-task timers, and task controls. Tested on DeepSeek Harness 0.3.0-rc.4 (Windows desktop profile).

GitHub: <https://github.com/HuanYuOWQ/dsh-live-task-progress> · MIT License

Task progress bar: a compact full-width panel above the DSH composer shows tasks that have been running for more than 10 seconds. The built-in `download_file` downloader reports real byte progress, speed, ETA and multi-connection downloads; wait tasks get timed bars; tasks also offer live output, stop, and skip-wait controls.

> Status: early version (0.2.0). Verified on DSH 0.3.0-rc.4 with a Windows desktop profile; other DSH versions and platforms are untested.

![Download task progress bar](docs/images/download-progress.png)
![Wait task progress bar](docs/images/wait-progress.png)
![Command progress bar with an estimate](docs/images/eta-progress.png)

## Features

- Running tasks appear in a full-width panel above the composer (`conversation.input.dock`, before the todo dock). Tasks that finish within `appearAfterMs` (10 seconds by default) are not shown. Each task is one line: title, progress bar, detail text and action buttons; the detail text is ellipsized when it is long (hover to see the full text).
- Wait/sleep background tasks are shown too: when the task title, description or shell command is recognizable as a wait (e.g. `wait 30000ms`, `wait 3 minutes`, `等待 30 秒`, `Start-Sleep -Milliseconds 30000`), a timed "estimated" bar is drawn from the known duration and shows elapsed time; a wait that finishes in under 10 seconds is still not shown. There is no standalone `wait` tool in the current Agent tool list; this covers DSH-registered background jobs (including shell sleeps). Internal model thinking, or merely calling `job_output(wait:true)`, does not create a row by itself.
- `download_file` downloads an HTTP(S) file to local disk as a DSH background job:
  - It streams the response and reports downloaded bytes, total size (when `Content-Length` is present), percentage, speed and time remaining.
  - When the server supports `Range`, it downloads segments in parallel: 32 connections by default, up to 256. Small files (< 4 MiB), unknown sizes, compressed transfers and servers without `Range` automatically use one connection.
  - On a slow link you can raise `connections` to 256 through the tool argument; on errors, 429 or throttling, decrease the count and retry (up to 3 retries per segment).
  - Up to 3 retries per segment; the initial connection has a timeout; when data stalls for longer than `stallAfterMs`, the progress line shows `no data Ns` but the download is not aborted automatically — you decide whether to stop.
  - The downloader creates `.part` exclusively. It publishes via a hard link when possible and falls back to exclusive copying on filesystems without hard links. A copy may be visible while incomplete. Wait for the job to finish. Only `overwrite: true` permits replacement.
- Estimate convention: a `pwsh` / `bash` command that may take more than 10 seconds can include an approximate duration in its `description`, for example `安装依赖（预计约 2 分钟）` or `Build project (ETA ~90s)`. The plugin reads that time and draws an estimated bar; without an estimate it shows only elapsed time and an indeterminate bar. So the model cannot silently skip the estimate forever, a Host-side guard rejects a `pwsh` / `bash` call before execution when its `timeoutMs` exceeds `appearAfterMs` (10 seconds by default) or `run_in_background: true` is set and its `description` has no parseable estimate (and is not a pure wait description). The rejection asks the model to add `（预计约 N 秒）` and retry. Short, non-background calls below the threshold are not blocked.
- Download bars always use measured values; estimates are used only for tasks without measured data and are labeled "estimated".
- Controls:
  - **View / Hide**: expand the task's live output without waiting for it to finish.
  - **Stop**: stops the task after a second confirmation; a foreground `pwsh` call waiting on it is terminated as well.
  - **Skip wait** appears only while the agent is waiting for a `pwsh` or `bash` job with `job_output(..., wait: true)`. It sends a user-side steer message that ends the wait without aborting the job. Foreground commands and `download_file` jobs hide this button. The prompt suggests `run_in_background` for long commands when available.

## Pause, resume and verification

- Use **Pause** and **Resume** on the download row or enter `/tp-download pause <job-id>` and `/tp-download resume <job-id>` in the owning session. Resumable range requests disconnect on pause. Ordinary streams stop reading and may buffer data or time out.
- For a known length with a strong ETag or a supplied SHA-256, the downloader saves a `.part.resume.json` checkpoint every five seconds and on cancellation or failure. Keep it alongside `.part`. Call `download_file` again with the same URL, path and optional digest plus `resume: true`. A missing partial starts a new download. Resuming requires Range support and cannot be combined with `overwrite: true`.
- The checkpoint stores a URL digest. Resume validates each local prefix and the remote version. An old partial without a checkpoint, a changed URL or a changed version prevents recovery. Preallocated file size does not indicate progress.
- Set `sha256` to a trusted 64-digit hexadecimal SHA-256 digest to verify the complete file on disk before publication. On mismatch the partial is retained and the destination remains unchanged. Check the source and digest before restarting.
- Live output follows new text. Scroll up to pause, then check **Follow output** to return to the bottom. **Copy output** copies the retained text. DSH may already have discarded earlier output.

Use the same arguments to start a download and continue it after stopping.

```json
{"url":"https://example.org/model.bin","path":"model.bin","connections":4,"resume":true}
```

## Installation

Currently verified only on DSH 0.3.0-rc.4 with a Windows desktop profile.

If you would rather not build it yourself, download the latest `dsh-live-task-progress-0.2.0.tgz` from [Releases](https://github.com/HuanYuOWQ/dsh-live-task-progress/releases) and install that tgz from the DSH Plugins page.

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
| `appearAfterMs` | 10000 | How long a task must run before it appears above the composer; synced to the browser, so changes apply immediately. |
| `connections` | 32 | Default parallel connections, 1–256; the actual count is also limited by file size (about 256 KiB minimum per segment) and server capabilities. |
| `connectTimeoutMs` | 30000 | Timeout waiting for response headers; on expiry that request fails (each segment is timed separately). |
| `stallAfterMs` | 15000 | Append `no data Ns` to the progress line after this long without new data; does not abort automatically. |
| `proxy` | empty | Optional explicit HTTP(S) proxy, e.g. `http://127.0.0.1:7890`. Takes priority over environment variables and the system proxy. |
| `useSystemProxy` | true | With no explicit or environment proxy, read the Windows system proxy (HTTP/HTTPS only; SOCKS/PAC are not supported). |
| `requireEstimate` | true | Whether the Host guard enforces an estimate in long command descriptions; set to false to keep only the prompt convention without blocking. |

Environment-variable proxies are installed globally by the DSH launcher and reused by the download tool. The plugin only adds explicit configuration and the Windows system proxy. Explicit/system proxies use the plugin's `undici` (`ProxyAgent` plus its matching fetch) to establish a tunnel; loopback hostnames always connect directly. Progress text and model output never print proxy credentials.

## Limitations

- HTTP(S) URLs only; no web-page parsing and no automatic login or DRM handling.
- No fabricated percentages: without a total size or range information, it shows an indeterminate bar and the downloaded byte count.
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
lib/host.js           download_file tool, DSH job registration, prompt convention
lib/transfer.js       checkpoints, checksum verification and pause controls
lib/downloader.js     streaming download, Range segments, speed/ETA, retries, cancellation
lib/proxy.js          explicit / environment / Windows system proxy selection
lib/client.js         task panel above the composer (host-tool UI and wait/estimate parsing)
locale/               plugin metadata
cordis.patch.yml      plugin configuration defaults
test/                 standalone tests
docs/images/          README screenshots
```
