(() => {
  const button = document.querySelector(".share-button");
  if (!button || !navigator.share) return;
  button.hidden = false;
  button.addEventListener("click", () => {
    navigator
      .share({ title: document.title, url: window.location.href })
      .catch(() => {});
  });
})();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("MX Daily: service worker registration failed", error);
    });
  });
}
