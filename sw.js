
const CACHE_NAME = "biosim-v1";

const FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./image/anh1.png",
    "./image/anh2.jfif",
    "./image/anh3.jpg",
    "./image/anh4.png",
    "./image/anh5.jfif",
    "./image/anh6.jfif",
    "./image/anh7.jfif",
    "./image/anh8.jfif",
    "./image/anh9.jfif",
    "./image/anh10.jfif"
];

self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(FILES);
        }).then(function() {
            return self.skipWaiting();
        })
    );
});

self.addEventListener("activate", function(event) {
    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(
                keys.map(function(key) {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(function() {
            return self.clients.claim();
        })
    );
});

self.addEventListener("fetch", function(event) {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request, {cache: "no-store"})
            .then(function(response) {
                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(function(cache) {
                        cache.put(event.request, copy);
                    });
                }

                return response;
            })
            .catch(function() {
                return caches.match(event.request);
            })
    );
});
