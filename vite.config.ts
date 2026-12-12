import { createHash } from 'node:crypto';
import {
  existsSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

/** Collect every file in the build output as a POSIX-style path. */
function collectFiles(directory: string, base = directory): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      return collectFiles(fullPath, base);
    }

    return [relative(base, fullPath).split(sep).join('/')];
  });
}

/**
 * Generate a small, dependency-free service worker after Vite finishes a
 * production build. The precache list is built from the actual output, so the
 * hashed JavaScript and CSS files are available offline immediately.
 */
function devTrackServiceWorker(): Plugin {
  return {
    name: 'devtrack-service-worker',
    apply: 'build',
    closeBundle() {
      const distDirectory = resolve(projectRoot, 'dist');

      if (!existsSync(distDirectory)) {
        return;
      }

      const files = collectFiles(distDirectory)
        .filter((file) => file !== 'sw.js')
        .sort();

      const hash = createHash('sha256');

      for (const file of files) {
        hash.update(file);
        hash.update(readFileSync(join(distDirectory, file)));
      }

      const version = hash.digest('hex').slice(0, 12);
      const precacheUrls = files.map((file) =>
        file === 'index.html' ? '/' : `/${file}`,
      );

      const serviceWorkerSource = `/*
 * DevTrack service worker.
 * Generated automatically during the production build - do not edit dist/sw.js.
 */
const VERSION = ${JSON.stringify(version)};
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};
const CACHE_PREFIX = 'devtrack-static-';
const CACHE_NAME = CACHE_PREFIX + VERSION;
const OFFLINE_FALLBACK = '/';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );

      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data !== null && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (isCacheableAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});

function isCacheableAsset(pathname) {
  return (
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/icons/') ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/favicon.svg' ||
    pathname === '/robots.txt'
  );
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);

    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(OFFLINE_FALLBACK, response.clone());
    }

    return response;
  } catch {
    const cached = await caches.match(OFFLINE_FALLBACK, { ignoreVary: true });

    if (cached !== undefined) {
      return cached;
    }

    return new Response(
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DevTrack is offline</title><body style="font-family: system-ui, sans-serif; background: #0b0d12; color: #f5f6fa; display: grid; place-items: center; min-height: 100vh; margin: 0"><main><h1>DevTrack is offline</h1><p>Reconnect once to finish caching the app.</p></main></body></html>',
      {
        status: 503,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      },
    );
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreVary: true });

  if (cached !== undefined) {
    return cached;
  }

  const response = await fetch(request);

  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }

  return response;
}
`;

      writeFileSync(join(distDirectory, 'sw.js'), serviceWorkerSource, 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devTrackServiceWorker()],
});
