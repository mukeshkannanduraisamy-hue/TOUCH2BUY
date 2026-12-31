/* Decides when the loading screen goes. Put it right after the screen's markup, not deferred, so that a second page never shows it.
   It leaves when the logo is complete and the page has loaded, or at once when someone taps, scrolls or presses a key.
   It shows once in 12 hours, in all tabs together. On the element: data-every-visit shows it on every page. data-leave-early does not wait for the logo. data-longest is the most it may take, in ms. */
(function (d, w) {
  var el = d.getElementById("t2b-loader");
  if (!el) return;
  var seen = false;
  try { seen = Date.now() - Number(localStorage.getItem("t2b-loader")) < 12 * 3600 * 1000; if (!seen) localStorage.setItem("t2b-loader", String(Date.now())); } catch { /* storage is switched off: show it */ }
  if (seen && !el.hasAttribute("data-every-visit")) { el.classList.add("is-off"); return; }
  var skips = ["pointerdown", "keydown", "wheel"];
  var drawn = el.hasAttribute("data-leave-early") || w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var loaded = d.readyState === "complete";
  function leave() { el.classList.add("is-done"); skips.forEach(function (s) { w.removeEventListener(s, leave); }); }
  function check() { if (drawn && loaded) leave(); }
  el.addEventListener("animationend", function (e) { if (e.animationName === "t2b-sweep") { drawn = true; check(); } });
  w.addEventListener("load", function () { loaded = true; check(); });
  skips.forEach(function (s) { w.addEventListener(s, leave, { passive: true }); });
  setTimeout(leave, Number(el.getAttribute("data-longest")) || 4000);
  check();
})(document, window);
