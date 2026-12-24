// Long work done in short turns, so the page can answer a tap in between. Until the visitor moves, each turn gives way to
// everything else the browser has to do. Once they have, the turns follow straight on.
export function pacer(signal, waited) {
  let from = performance.now()
  const next = () => (waited() && window.scheduler?.postTask ? scheduler.postTask(() => {}, { priority: "background" }) : new Promise((go) => setTimeout(go)))
  return async () => {
    if (performance.now() - from < 5) return
    await next(); signal.throwIfAborted(); from = performance.now()
  }
}
