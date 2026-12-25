/**
 * working-directory-compat: provides the `workingDirectory` service that DSH
 * 0.3 core ships (@deepseek-ai/dsh-working-directory) for DSH 0.2 profiles.
 *
 * DSH 0.2 keeps a session's directory fixed in `session.header.cwd` and has no
 * `workingDirectory` service, so plugins that inject it (like this bundle's
 * host half) stay pending. The bundle inserts this module as a second row;
 * it exposes the two methods those plugins use (`ensure` and `get`) over the
 * session's immutable cwd.
 *
 * On DSH 0.3+ the real service is already registered when this row activates,
 * so the shim does nothing. Set `disabled: true` on the
 * `working-directory-compat` row in your profile to turn it off explicitly.
 */
export const name = 'working-directory-compat'

function sessionDirectory(session) {
  return session?.header?.cwd ?? process.cwd()
}

export function apply(ctx) {
  // `strict = false` also detects a provider whose fiber is still starting, so
  // the shim never races the real DSH 0.3 service.
  if (ctx.get('workingDirectory', false) !== undefined) return
  const service = {
    defaultDirectory: process.cwd(),
    get(session) {
      return sessionDirectory(session)
    },
    host() {
      return undefined
    },
    async ensure(agent, signal) {
      if (signal !== undefined) signal.throwIfAborted()
      return sessionDirectory(agent?.session)
    },
    async set() {
      throw new Error('working-directory: set() is not supported by the DSH 0.2 compatibility shim')
    },
  }
  ctx.provide('workingDirectory', service)
}
