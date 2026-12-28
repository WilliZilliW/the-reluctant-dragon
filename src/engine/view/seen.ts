/** Calls `done` after so many milliseconds in which the page was to be seen. Gives what stops it. */
export function afterSeen(ms: number, done: () => void): () => void {
  let [left, since, timer] = [ms, 0, 0];
  const run = () => {
    since = performance.now();
    timer = window.setTimeout(() => {
      stop();
      done();
    }, left);
  };
  const change = () => {
    window.clearTimeout(timer);
    if (!document.hidden) run();
    else left = Math.max(left - (performance.now() - since), 0);
  };
  const stop = () => {
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', change);
  };
  document.addEventListener('visibilitychange', change);
  if (!document.hidden) run();
  return stop;
}
