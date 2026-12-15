document.addEventListener("click", (event) => {
  if (event.target.closest(".print-button")) window.print();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("MX Daily: service worker registration failed", error);
    });
  });
}
