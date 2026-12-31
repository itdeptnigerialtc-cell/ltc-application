
self.addEventListener("push", (event) => {
  let payload = {};

  try {
    payload = event.data ? event.data.json() : {};
  } catch (error) {
    console.error("Unable to parse push notification:", error);
  }

  const title = payload.title || "Nigeria LTC App";

  const options = {
    body: payload.body || "You have a new notification.",
    icon: "/pwa-192x192.png",
    badge: "/pwa-192x192.png",
    data: {
      url: payload.url || "/candidate/notifications",
    },
    tag: payload.tag || "ltc-notification",
    renotify: false,
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/candidate/notifications",
    self.location.origin
  );

  // Only allow navigation within the Nigeria LTC App website.
  if (targetUrl.origin !== self.location.origin) {
    return;
  }

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) {
          return client.navigate(targetUrl.href).then(() => client.focus());
        }
      }

      return self.clients.openWindow(targetUrl.href);
    })
  );
});
