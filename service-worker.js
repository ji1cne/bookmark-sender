
const CACHE_NAME = "bookmark-sender-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([
        "./",
        "./index.html",
        "./manifest.json"
      ])
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (
    event.request.method === "POST" &&
    url.pathname.endsWith("/share/")
  ) {
    event.respondWith(handleShare(event.request));
  }
});

async function handleShare(request) {
  const formData = await request.formData();

  const sharedData = {
    title: formData.get("title") || "",
    text: formData.get("text") || "",
    url: formData.get("url") || ""
  };

  const clients = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true
  });

  const client = clients.length
    ? clients[0]
    : await self.clients.openWindow("./");

  if (client) {
    client.postMessage({
      type: "SHARED_DATA",
      data: sharedData
    });
  }

  return Response.redirect(
    new URL("./", self.location.origin),
    303
  );
}
