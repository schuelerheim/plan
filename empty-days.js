/* Tage ohne Gerichte ausblenden (z. B. Montag und Dienstag ohne Plan).
   Es bleibt also nur, was wirklich auf dem Plan steht.
   Zwei Wege, damit es in jedem Browser klappt: CSS (:has) und ein kleines Skript. */
(function () {
  "use strict";

  function hideEmptyDays() {
    var days = document.querySelectorAll("#plan section.day");
    Array.prototype.forEach.call(days, function (day) {
      if (day.querySelector(".meal")) {
        if (day.dataset.wasEmpty) {
          day.style.display = "";
          delete day.dataset.wasEmpty;
        }
        return;
      }
      day.dataset.wasEmpty = "1";
      day.style.display = "none";
    });
  }

  function start() {
    var plan = document.getElementById("plan");
    if (!plan) return;
    hideEmptyDays();
    if (!window.MutationObserver) return;
    // Der Plan wird bei jedem Wochenwechsel neu aufgebaut: dann wieder ausblenden.
    new MutationObserver(hideEmptyDays).observe(plan, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
