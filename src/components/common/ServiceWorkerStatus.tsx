import { useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';

/**
 * Registers the production service worker and offers a safe reload when a new
 * version is ready. The app stays fully usable if service workers are not
 * supported or registration fails.
 */
export function ServiceWorkerStatus() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(
    null,
  );
  const [dismissed, setDismissed] = useState(false);
  const reloadingRef = useRef(false);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
      return;
    }

    let disposed = false;
    let registration: ServiceWorkerRegistration | null = null;

    function offerUpdate(worker: ServiceWorker | null) {
      if (disposed || worker === null) {
        return;
      }

      setDismissed(false);
      setWaitingWorker(worker);
    }

    function handleControllerChange() {
      if (reloadingRef.current) {
        window.location.reload();
      }
    }

    navigator.serviceWorker.addEventListener(
      'controllerchange',
      handleControllerChange,
    );

    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((registered) => {
        if (disposed) {
          return;
        }

        registration = registered;

        if (
          registered.waiting !== null &&
          navigator.serviceWorker.controller !== null
        ) {
          offerUpdate(registered.waiting);
        }

        registered.addEventListener('updatefound', () => {
          const installing = registered.installing;

          if (installing === null) {
            return;
          }

          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' &&
              navigator.serviceWorker.controller !== null
            ) {
              offerUpdate(registered.waiting ?? installing);
            }
          });
        });
      })
      .catch(() => {
        // DevTrack remains usable without a service worker.
      });

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible' && registration !== null) {
        registration.update().catch(() => {
          // An update check is best-effort. The current version keeps working.
        });
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      disposed = true;
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        handleControllerChange,
      );
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  function applyUpdate() {
    if (waitingWorker === null) {
      return;
    }

    reloadingRef.current = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });

    // Fallback in case the browser does not fire controllerchange promptly.
    window.setTimeout(() => {
      window.location.reload();
    }, 3000);
  }

  if (waitingWorker === null || dismissed) {
    return null;
  }

  return (
    <aside className="pwa-update" aria-live="polite">
      <RefreshCw className="pwa-update__icon" size={18} aria-hidden="true" />
      <p>A new version of DevTrack is available.</p>
      <button
        type="button"
        className="btn btn--primary btn--sm"
        onClick={applyUpdate}
      >
        Reload
      </button>
      <button
        type="button"
        className="icon-btn icon-btn--sm"
        aria-label="Dismiss update notice"
        onClick={() => setDismissed(true)}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </aside>
  );
}
