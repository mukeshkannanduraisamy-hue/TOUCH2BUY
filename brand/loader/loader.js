/* Shows the loading screen and decides when it goes. Put it right after the screen's markup, not deferred.
   The screen is hidden until this script shows it, so where the script cannot run there is no screen to get stuck.
   It leaves when the logo is complete and the page is there with the pictures of its first screen, or at once when someone taps, scrolls or presses a key.
   It shows once in 12 hours, in all tabs together. On the element: data-every-visit shows it on every page.
   data-leave-early does not wait for the logo. data-longest is the most it may take, in ms.
   data-not-under="/office" never shows it on that page and the pages under it. */
(function (d, w) {
  var el = d.getElementById("t2b-loader");
  if (!el) return;
  var not = el.getAttribute("data-not-under");
  if (not && (w.location.pathname + "/").indexOf(not + "/") === 0) return;
  var seen = false;
  try { seen = Date.now() - Number(localStorage.getItem("t2b-loader")) < 12 * 3600 * 1000; if (!seen) localStorage.setItem("t2b-loader", String(Date.now())); } catch { /* storage is switched off: show it */ }
  if (seen && !el.hasAttribute("data-every-visit")) return;
  el.classList.remove("is-off");
  /* A whole click, not its start: a finger that lands on this screen must not press what is under it */
  var skips = ["click", "touchmove", "keydown", "wheel"];
  var drawn = el.hasAttribute("data-leave-early") || w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function there() {
    if (d.readyState === "loading") return false;
    return Array.prototype.every.call(d.images, function (i) { if (i.complete) return true; var r = i.getBoundingClientRect(); return !r.width || r.top >= w.innerHeight || r.bottom <= 0; });
  }
  function check() { if (drawn && there()) leave(); }
  function leave() {
    el.classList.add("is-done"); clearTimeout(most);
    skips.forEach(function (s) { w.removeEventListener(s, leave); });
    ["load", "error"].forEach(function (s) { w.removeEventListener(s, check, true); });
  }
  var most = setTimeout(leave, Number(el.getAttribute("data-longest")) || 4000);
  el.addEventListener("animationend", function (e) { if (e.animationName === "t2b-sweep") { drawn = true; check(); } });
  d.addEventListener("DOMContentLoaded", check);
  /* Hears every picture too */
  ["load", "error"].forEach(function (s) { w.addEventListener(s, check, true); });
  skips.forEach(function (s) { w.addEventListener(s, leave, { passive: true }); });
})(document, window);
