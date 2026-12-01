/* global self */
/*
 * Service worker de l'administration Jrenov (portée /admin/).
 * Rôle unique : afficher les notifications push et ouvrir la bonne page.
 * Aucune mise en cache : les données d'administration restent toujours à jour
 * et ne sont jamais stockées sur l'appareil.
 */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const title = typeof data.title === "string" && data.title ? data.title : "Jrenov";
  const url = typeof data.url === "string" && data.url.startsWith("/admin") ? data.url : "/admin/boite";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: typeof data.body === "string" ? data.body : "",
      icon: "/admin-app/icon-192.png",
      badge: "/admin-app/icon-192.png",
      tag: typeof data.tag === "string" ? data.tag : undefined,
      renotify: Boolean(data.tag),
      data: { url },
      lang: "fr",
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/admin/boite", self.location.origin);
  if (target.origin !== self.location.origin || !target.pathname.startsWith("/admin")) return;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).pathname.startsWith("/admin")) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target.href);
        return;
      }
    }
    await self.clients.openWindow(target.href);
  })());
});
