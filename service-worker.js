
const CACHE_NAME = "bookmark-sender-v2";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method === "POST" &&
    url.pathname.endsWith("/share/")
  ) {
    event.respondWith(handleShare(request));
  }
});

async function handleShare(request) {
  const formData = await request.formData();

  const params = new URLSearchParams();

  params.set("title", formData.get("title") || "");
  params.set("text", formData.get("text") || "");
  params.set("url", formData.get("url") || "");

  const destination = new URL(
    "./?" + params.toString(),
    self.registration.scope
  );

  return Response.redirect(destination.toString(), 303);
}
