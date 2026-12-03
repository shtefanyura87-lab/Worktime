const CACHE = 'tc-v38-' + self.registration.scope;
const ASSETS = ['./','index.html','manifest.json','icon-192.png','icon-512.png'];
const urls = ASSETS.map(path => new URL(path,self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(urls.map(url => new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if(!urls.includes(url.href)) return;
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.href)) || fetch(event.request)));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({type:'window'}).then(list => {
    const page = list.find(client => urls.slice(0,2).includes(client.url.split('?')[0]));
    return page ? page.focus() : clients.openWindow(self.registration.scope);
  }));
});
