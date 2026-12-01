const PREFIX = 'whats-for-dinner-shell:' + self.registration.scope + ':';
const CACHE = PREFIX + BUILD;
const BASE = new URL(self.registration.scope);
const URLS = FILES.map(path => new URL(path, BASE).href);
const SHELL = new URL('index.html', BASE).href;
self.addEventListener('install', event => {
  // Atomic install; an incomplete download must not displace the prior worker.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(URLS.map(url => new Request(url, {cache:'reload'})))));
  // No skipWaiting: keep a running page on the matching build until all old tabs close.
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))));
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==BASE.origin) return;
  const nav=req.mode==='navigate' && (url.pathname===BASE.pathname || url.pathname===new URL(SHELL).pathname);
  if(!nav && !URLS.includes(url.href)) return;
  const key=nav?SHELL:url.href;
  // Never cache runtime requests or user data; only the immutable build shell.
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(key)).then(hit=>hit||fetch(req)));
});
