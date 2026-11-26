/* Opening animation: the OG mark draws itself as one continuous stroke,
   the name rises in, then the curtain lifts to reveal the app.
   Plays once per visit. Tap anywhere to skip. */
(function () {
  "use strict";
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  const curtain = document.getElementById("introCurtain");
  if (!intro) return;

  const done = () => {
    intro.remove(); curtain.remove();
    root.classList.remove("intro-playing");
    root.classList.add("intro-done");
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
    window.dispatchEvent(new Event("introdone"));
  };

  if (root.classList.contains("no-intro") || !intro.animate) { done(); return; }
  root.classList.add("intro-playing");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const EASE_DRAW = "cubic-bezier(.65,0,.35,1)";
  const EASE_OUT = "cubic-bezier(.16,1,.3,1)";
  const EASE_IN_OUT = "cubic-bezier(.76,0,.24,1)";
  const anims = [];
  const play = (el, kf, opts) => { if (!el) return null; const a = el.animate(kf, Object.assign({ fill: "both" }, opts)); anims.push(a); return a; };

  let finished = false;
  function leave(fast) {
    if (finished) return; finished = true;
    const d = fast ? 380 : 900;
    root.classList.add("intro-leaving");
    play(intro.querySelector(".intro-stage"), [{ transform: "none", opacity: 1 }, { transform: "translateY(-6vh) scale(.94)", opacity: 0 }], { duration: d * 0.6, easing: EASE_IN_OUT });
    play(intro, [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], { duration: d, delay: fast ? 0 : 120, easing: EASE_IN_OUT });
    const last = play(curtain, [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], { duration: d, delay: fast ? 60 : 230, easing: EASE_IN_OUT });
    window.dispatchEvent(new Event("introreveal"));
    last.finished.then(done, done);
  }

  intro.addEventListener("click", () => leave(true));
  setTimeout(() => { if (!finished) leave(true); }, 7000); // failsafe

  if (reduced) {
    intro.classList.add("static");
    setTimeout(() => leave(true), 900);
    return;
  }

  intro.querySelectorAll("[data-from]").forEach((p) => p.setAttribute("d", $(p.dataset.from).getAttribute("d")));

  function start() {
    // 1. Warm glow breathes in behind the mark.
    play(intro.querySelector(".intro-glow"), [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 1800, easing: EASE_OUT });

    // 2. The stroke draws: O flows into G, then the top of the G sweeps in.
    const draw = (maskPath, sparks, delay, duration) => {
      const len = maskPath.getTotalLength();
      maskPath.style.strokeDasharray = len + " " + len;
      play(maskPath, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: duration, delay: delay, easing: EASE_DRAW });
      sparks.forEach((s) => {
        const seg = s.classList.contains("spark-glow") ? 260 : 150;
        s.style.strokeDasharray = seg + " " + (len + seg + 10);
        play(s, [{ strokeDashoffset: seg, opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { strokeDashoffset: seg - len, opacity: 0 }], { duration: duration, delay: delay, easing: EASE_DRAW });
      });
    };
    draw($("strokeA"), [$("sparkA1"), $("sparkA2")], 250, 1350);
    draw($("strokeB"), [$("sparkB1"), $("sparkB2")], 1150, 650);

    // 3. The finished mark settles with a soft pulse of light.
    play(intro.querySelector(".intro-mark"), [
      { transform: "scale(.92)", filter: "drop-shadow(0 0 0 rgba(235,72,37,0))" },
      { transform: "scale(1)", filter: "drop-shadow(0 0 0 rgba(235,72,37,0))", offset: 0.7 },
      { transform: "scale(1.015)", filter: "drop-shadow(0 0 38px rgba(235,72,37,.55))", offset: 0.85 },
      { transform: "scale(1)", filter: "drop-shadow(0 0 16px rgba(235,72,37,.25))" }
    ], { duration: 2300, delay: 0, easing: "ease-out" });

    // 4. The name rises in, letter by letter.
    const word = $("introWord");
    const text = word.textContent;
    word.innerHTML = '<span class="intro-oak">' + text.split("").map((ch) => '<span class="ch">' + (ch === " " ? "&nbsp;" : ch) + "</span>").join("") + "</span>";
    word.querySelectorAll(".ch").forEach((c, i) =>
      play(c, [{ transform: "translateY(105%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 750, delay: 1500 + i * 45, easing: EASE_OUT })
    );
    play(word.querySelector(".intro-oak"), [{ letterSpacing: ".22em" }, { letterSpacing: ".06em" }], { duration: 1400, delay: 1500, easing: EASE_OUT });
    play($("introSub"), [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 1950, easing: EASE_OUT });
    play($("introTag"), [{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: 2250, easing: "ease" });

    // 5. Curtain lifts.
    setTimeout(() => leave(false), 3350);
  }

  // Wait (briefly) for the display font so letters don't swap mid-animation.
  const fontReady = document.fonts && document.fonts.load ? document.fonts.load('400 40px "Bebas Neue"') : Promise.resolve();
  Promise.race([fontReady, new Promise((r) => setTimeout(r, 700))]).then(() => requestAnimationFrame(start));
})();
