import type { CSSProperties } from "react";
import { CLOTH, FOLDS, LETTERS, MARK, TWO_AT, WIDE } from "@/brand/drawing";

/* Shows the introduction and decides when it goes. It runs while the page is being read, before React has loaded, and the page loads and can be read under it.
   The screen is hidden until this script shows it, so where the script cannot run there is no screen to get stuck.
   It leaves when the logo is complete and the page is there with the pictures of its first screen, or at once when someone taps, scrolls or presses a key.
   When the page is ready before the logo, the rest of the drawing goes twice as fast: nobody waits for it. Once in 12 hours, in all tabs together. */
const SCRIPT = `(function(d,w){
var el=d.getElementById("t2b-loader");if(!el)return;
if((w.location.pathname+"/").indexOf("/admin/")===0)return;
var seen=false;try{seen=Date.now()-Number(localStorage.getItem("t2b-loader"))<432e5;if(!seen)localStorage.setItem("t2b-loader",String(Date.now()))}catch(e){}
if(seen)return;
el.classList.remove("is-off");
var calm=w.matchMedia("(prefers-reduced-motion: reduce)").matches,drawn=calm,hurried=false,gone=false,skips=["click","touchmove","keydown","wheel"];
function there(){if(d.readyState==="loading")return false;return Array.prototype.every.call(d.images,function(i){if(i.complete)return true;var r=i.getBoundingClientRect();return !r.width||r.top>=w.innerHeight||r.bottom<=0})}
function check(){if(gone||!there())return;if(drawn)return leave();if(hurried||!el.getAnimations)return;hurried=true;el.getAnimations({subtree:true}).forEach(function(a){if(a.animationName!=="t2b-leave")a.updatePlaybackRate(2)})}
function leave(){if(gone)return;gone=true;clearTimeout(most);skips.forEach(function(s){w.removeEventListener(s,leave)});["load","error"].forEach(function(s){w.removeEventListener(s,check,true)});if(!land())el.classList.add("is-done")}
function land(){var to=drawn&&!calm&&d.querySelector(".header .logo svg"),logo=el.querySelector("svg");if(!to||!logo.animate)return false;
var a=logo.getBoundingClientRect(),b=to.getBoundingClientRect();if(!b.width||b.bottom<0||b.top>w.innerHeight)return false;
el.style.setProperty("--t2b-ink",getComputedStyle(to).color);el.style.setProperty("--t2b-two",getComputedStyle(to.querySelector(".logo-two")).fill);
el.classList.add("is-landing");
logo.animate([{transformOrigin:"0 0",transform:"none"},{transformOrigin:"0 0",transform:"translate("+(b.left-a.left)+"px,"+(b.top-a.top)+"px) scale("+b.width/a.width+")"}],{duration:620,easing:"cubic-bezier(0.6, 0, 0.15, 1)",fill:"forwards"});
setTimeout(function(){el.classList.add("is-done")},760);return true}
var most=setTimeout(leave,4000);
el.addEventListener("animationend",function(e){if(e.animationName==="t2b-sheen"){drawn=true;check()}});
d.addEventListener("DOMContentLoaded",check);["load","error"].forEach(function(s){w.addEventListener(s,check,true)});skips.forEach(function(s){w.addEventListener(s,leave,{passive:true})})
})(document,window)`;

/* The letters next to the 2 come first */
const order = [5, 4, 3, 2, 1, 1, 2, 3];

/** The introduction of the first page of a visit. Put it first in <body>. Moving between pages does not show it. */
export const Intro = () => (
  <>
    <div id="t2b-loader" className="t2b-loader is-off" aria-hidden="true" suppressHydrationWarning>
      <div className="t2b-ground"><div className="t2b-sheen" /></div>
      <svg className="t2b-logo" viewBox={`4 -6 ${WIDE - 4} 112`}>
        <clipPath id="t2b-line"><path d={`M-20 -12H${WIDE + 20}V108H-20Z`} /></clipPath>
        <g className="t2b-name" clipPath="url(#t2b-line)">{LETTERS.map((l, i) => <path key={i} d={l.d} style={{ "--n": order[i] } as CSSProperties} />)}</g>
        <g transform={`translate(${TWO_AT})`}><g className="t2b-mark"><path className="t2b-cloth" d={CLOTH} />{FOLDS.map((d) => <path key={d} className="t2b-fold" d={d} />)}<path className="t2b-two" d={MARK} /></g></g>
      </svg>
    </div>
    <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
  </>
);
