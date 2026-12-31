/* Shows the loading screen and decides when it goes. Put it right after the screen's markup, not deferred.
   The screen is hidden until this script shows it, so where the script cannot run there is no screen to get stuck.
   It leaves when the logo is complete and the page is there with the pictures of its first screen, or at once when someone taps, scrolls or presses a key.
   It shows once in 12 hours, in all tabs together. On the element: data-every-visit shows it on every page.
   data-leave-early does not wait for the logo. data-longest is the most it may take, in ms.
   data-not-under="/office" never shows it on that page and the pages under it.
   data-land=".logo img" carries the finished logo onto that one in the page, instead of only fading. */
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
  var calm = w.matchMedia("(prefers-reduced-motion: reduce)").matches, early = el.hasAttribute("data-leave-early");
  var drawn = early || calm;
  function there() {
    if (d.readyState === "loading") return false;
    return Array.prototype.every.call(d.images, function (i) { if (i.complete) return true; var r = i.getBoundingClientRect(); return !r.width || r.top >= w.innerHeight || r.bottom <= 0; });
  }
  var hurried = false, gone = false;
  function check() {
    if (gone || !there()) return;
    if (drawn) return leave();
    /* The page is there before the logo: the rest of the drawing goes twice as fast, so nobody waits for it */
    if (hurried || !el.getAnimations) return;
    hurried = true;
    el.getAnimations({ subtree: true }).forEach(function (a) { if (a.animationName !== "t2b-leave") a.updatePlaybackRate(2); });
  }
  function leave() {
    if (gone) return;
    gone = true;
    clearTimeout(most);
    skips.forEach(function (s) { w.removeEventListener(s, leave); });
    ["load", "error"].forEach(function (s) { w.removeEventListener(s, check, true); });
    if (!land()) el.classList.add("is-done");
  }
  /* Only a complete logo is carried, and only when the page has one on the screen to carry it to. */
  function land() {
    var to = drawn && !early && !calm && el.getAttribute("data-land"), logo = el.querySelector("svg");
    to = to && d.querySelector(to);
    if (!to || !logo.animate) return false;
    var a = logo.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!b.width || b.bottom < 0 || b.top > w.innerHeight) return false;
    function end() { el.classList.add("is-done"); }
    el.classList.add("is-landing");
    logo.animate([{ transformOrigin: "0 0", transform: "none" }, { transformOrigin: "0 0", transform: "translate(" + (b.left - a.left) + "px," + (b.top - a.top) + "px) scale(" + b.width / a.width + ")" }], { duration: 520, easing: "cubic-bezier(0.6, 0, 0.15, 1)", fill: "forwards" }).onfinish = end;
    setTimeout(end, 900);
    return true;
  }
  var most = setTimeout(leave, Number(el.getAttribute("data-longest")) || 4000);
  el.addEventListener("animationend", function (e) { if (e.animationName === "t2b-sweep") { drawn = true; check(); } });
  d.addEventListener("DOMContentLoaded", check);
  /* Hears every picture too */
  ["load", "error"].forEach(function (s) { w.addEventListener(s, check, true); });
  skips.forEach(function (s) { w.addEventListener(s, leave, { passive: true }); });
})(document, window);
