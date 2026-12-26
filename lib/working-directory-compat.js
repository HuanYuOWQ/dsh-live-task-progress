// Older DSH sessions have an immutable cwd. Keep the fallback private so it
// cannot claim the service name or affect other plugins during hot reload.
export async function downloadDirectory(ctx, agent, signal) {
  signal?.throwIfAborted()
  if (!agent) return process.cwd()
  const service = typeof ctx.get === 'function' ? ctx.get('workingDirectory') : ctx.workingDirectory
  if (service) return service.ensure(agent, signal)
  if (ctx.get?.('workingDirectory', false)) throw new Error('Working directory service is not ready')
  const cwd = agent.session?.header?.cwd
  if (typeof cwd !== 'string' || !cwd.trim()) throw new Error('Session working directory is unavailable')
  return cwd
}
