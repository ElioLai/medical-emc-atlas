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
  let steering = false;

  function cameraChanged() {
    steering = true;
    invalidate();
  }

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
    // The slow teaching animation needs only 30 frames/s. Keep desktop orbits responsive.
    const interval = 1000 / (steering && !mobile.matches ? 60 : 30);
    steering = false;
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
    cameraChanged,
    dispose() {
      inView = false;
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
      stop();
    },
  };
}
