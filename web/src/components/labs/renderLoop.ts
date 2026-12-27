/** Schedule only visible frames. A paused lab wakes for camera and UI changes. */
export function createRenderLoop(
  viewport: HTMLElement,
  draw: (dt: number) => boolean
) {
  const mobile = window.matchMedia('(max-width: 680px), (pointer: coarse)');
  let inView = false;
  let pending: number | undefined;
  let previous: number | undefined;
  let deadline = 0;

  function invalidate() {
    if (pending === undefined && inView && !document.hidden) {
      pending = requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (pending !== undefined) cancelAnimationFrame(pending);
    pending = previous = undefined;
    deadline = 0;
  }

  function tick(now: number) {
    pending = undefined;
    if (document.hidden || !inView) return stop();
    if (now + 0.5 < deadline) return invalidate();

    // Carry fractional frame time across refreshes on 90/120/165 Hz screens.
    const interval = 1000 / (mobile.matches ? 30 : 60);
    deadline = deadline && now - deadline < interval ? deadline + interval : now + interval;
    const dt = previous === undefined ? 0 : Math.min(0.05, (now - previous) / 1000);
    previous = now;
    if (draw(dt)) invalidate();
    // OrbitControls can request another frame during draw while damping settles.
    if (pending === undefined) previous = undefined;
  }

  function syncVisibility() {
    if (document.hidden || !inView) stop();
    else invalidate();
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncVisibility();
  });
  observer.observe(viewport);
  document.addEventListener('visibilitychange', syncVisibility);

  return {
    invalidate,
    dispose() {
      inView = false;
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
      stop();
    },
  };
}
