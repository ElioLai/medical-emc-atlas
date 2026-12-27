import { useEffect, useRef, useState } from 'react';

type Phase = 'unsupported' | 'checking' | 'current' | 'failed' | 'waiting' | 'reload' | 'applying' | 'offline';

function checkCache(worker: ServiceWorker): Promise<boolean> {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const finish = (ok: boolean) => {
      window.clearTimeout(timeout);
      channel.port1.close();
      resolve(ok);
    };
    const timeout = window.setTimeout(() => finish(false), 15000);
    channel.port1.onmessage = event => finish(event.data === true);
    try {
      worker.postMessage('check-cache', [channel.port2]);
    } catch { finish(false); }
  });
}

export function useOffline() {
  const [container] = useState(() => {
    try { return window.isSecureContext ? navigator.serviceWorker : undefined; }
    catch { return undefined; }
  });
  const [online, setOnline] = useState(navigator.onLine);
  const [cached, setCached] = useState(false);
  const [phase, setPhase] = useState<Phase>(container ? 'checking' : 'unsupported');
  const check = useRef(() => {});
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const applying = useRef(false);

  useEffect(() => {
    if (!container) return;
    const workers = container;
    const scope = new URL(import.meta.env.BASE_URL, location.origin).href;
    const url = new URL('sw.js', scope).href;
    let controller = workers.controller;
    let disposed = false;
    let stale = false;
    let lastCheck = 0;
    let busy = false;

    async function verify(worker: ServiceWorker) {
      const ok = await checkCache(worker);
      if (!disposed && worker === registration.current?.active) setCached(ok);
    }

    function observe() {
      const reg = registration.current;
      if (!reg || disposed || stale) return;
      const installing = reg.installing;
      if (installing) {
        setPhase('checking');
        installing.onstatechange = () => {
          if (disposed || stale || applying.current) return;
          if (installing.state === 'redundant') setPhase('failed');
          if (installing.state === 'installed' && reg.active) setPhase('waiting');
          if (installing.state === 'activated') setPhase('current');
        };
      } else if (reg.waiting && reg.active) {
        setPhase('waiting');
      }
    }

    async function refresh() {
      if (busy || disposed || stale || applying.current) return;
      busy = true;
      lastCheck = Date.now();
      setPhase('checking');
      try {
        let reg = registration.current ?? await workers.getRegistration(scope);
        const existing = reg?.scope === scope && reg.active?.scriptURL === url;
        if (!existing) reg = await workers.register(url, { scope, updateViaCache: 'none' });
        if (!reg || disposed) return;
        registration.current = reg;
        reg.onupdatefound = observe;
        if (reg.active) void verify(reg.active);
        if (existing && navigator.onLine && !reg.waiting && !reg.installing) await reg.update();
        if (disposed || stale || applying.current) return;
        if (reg.waiting || reg.installing) observe();
        else if (reg.active) setPhase(navigator.onLine ? 'current' : 'offline');
        else setPhase('failed');
      } catch {
        if (!disposed && !stale) setPhase(navigator.onLine ? 'failed' : 'offline');
      } finally {
        busy = false;
      }
    }

    function onControllerChange() {
      if (applying.current) {
        location.reload();
        return;
      }
      const next = workers.controller;
      if (!next) return;
      // A different tab may have applied the update. Never reload a running
      // experiment here without an explicit request from this window.
      if (controller && controller !== next) {
        stale = true;
        setPhase('reload');
      } else {
        setPhase('current');
      }
      controller = next;
      void verify(next);
    }
    function onNetwork() {
      setOnline(navigator.onLine);
      if (navigator.onLine) void refresh();
    }
    function onVisible() {
      if (!document.hidden && Date.now() - lastCheck > 3600000) void refresh();
    }
    check.current = refresh;
    workers.addEventListener('controllerchange', onControllerChange);
    window.addEventListener('online', onNetwork);
    window.addEventListener('offline', onNetwork);
    document.addEventListener('visibilitychange', onVisible);
    void refresh();
    return () => {
      disposed = true;
      if (registration.current) registration.current.onupdatefound = null;
      workers.removeEventListener('controllerchange', onControllerChange);
      window.removeEventListener('online', onNetwork);
      window.removeEventListener('offline', onNetwork);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [container]);

  function apply() {
    const worker = registration.current?.waiting;
    if (phase === 'reload' || !worker) {
      location.reload();
      return;
    }
    applying.current = true;
    setPhase('applying');
    try {
      worker.postMessage('apply-update');
    } catch {
      applying.current = false;
      setPhase('failed');
    }
  }

  return { online, cached, phase, check: () => check.current(), apply };
}
