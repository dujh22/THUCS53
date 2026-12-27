// Injected into every page before site scripts. Draws the demo cursor, click ripple,
// caption bar and progress bar, and restores them across full-page navigations via sessionStorage.
module.exports = function hudInit() {
  if (window.__hud_installed) return;
  window.__hud_installed = true;

  const CSS = `
  #__hud { position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; font-family: "PingFang SC","Hiragino Sans GB","Microsoft YaHei",Inter,system-ui,sans-serif; }
  #__hud .__cur { position: absolute; left: 0; top: 0; width: 26px; height: 26px; opacity: 0; transition: opacity .25s ease, scale .12s ease; transform-origin: 0 0; filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); will-change: transform; }
  #__hud .__cur.on { opacity: 1; }
  #__hud .__cur.down { scale: .82; }
  #__hud .__rip { position: absolute; left: 0; top: 0; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; border: 3px solid rgba(69,167,154,.95); background: rgba(69,167,154,.22); box-shadow: 0 0 0 1px rgba(255,255,255,.7); opacity: 0; transform: scale(.15); }
  #__hud .__rip.go { animation: __rip .55s cubic-bezier(.2,.7,.3,1) forwards; }
  @keyframes __rip { 0% { opacity: .9; transform: scale(.15); } 100% { opacity: 0; transform: scale(1); } }
  #__hud .__cap { position: absolute; left: 50%; bottom: 34px; transform: translate(-50%, calc(0px - var(--lift, 0px))) translateY(14px); display: flex; align-items: center; gap: 12px; max-width: min(1400px, 86vw); padding: 11px 22px 11px 14px; border-radius: 999px; background: rgba(24,14,32,.84); color: #fff; font-size: 21px; line-height: 1.3; letter-spacing: .01em; box-shadow: 0 10px 34px rgba(20,8,30,.35), inset 0 0 0 1px rgba(255,255,255,.08); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); opacity: 0; transition: opacity .28s ease, transform .28s ease; white-space: nowrap; }
  #__hud .__cap.on { opacity: 1; transform: translate(-50%, calc(0px - var(--lift, 0px))) translateY(0); }
  #__hud .__cap b { flex: none; padding: 5px 11px; border-radius: 999px; background: linear-gradient(135deg,#85529a,#5b2a6e); color: #f7dfae; font-size: 13px; font-weight: 700; letter-spacing: .08em; }
  #__hud .__cap span { font-weight: 500; }
  #__hud .__prog { position: absolute; left: 0; bottom: 0; height: 4px; width: 100%; background: linear-gradient(90deg,#85529a,#45a79a); transform-origin: 0 50%; transform: scaleX(0); opacity: .9; }
  `;

  const store = {
    get(k, d) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  const install = () => {
    if (!document.body) return;
    if (document.getElementById("__hud")) return;
    const style = document.createElement("style");
    style.textContent = CSS;
    document.documentElement.appendChild(style);
    const root = document.createElement("div");
    root.id = "__hud";
    root.innerHTML =
      '<div class="__cur"><svg viewBox="0 0 20 20" width="26" height="26"><path d="M2.6 1.2 L2.6 16.6 L6.7 12.7 L9.3 18.2 L11.9 17 L9.4 11.6 L14.8 11.6 Z" fill="#111" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg></div>' +
      '<div class="__rip"></div>' +
      '<div class="__cap"><b></b><span></span></div>' +
      '<div class="__prog"></div>';
    document.body.appendChild(root);
    const cur = root.querySelector(".__cur"), rip = root.querySelector(".__rip"),
      cap = root.querySelector(".__cap"), capB = cap.querySelector("b"), capS = cap.querySelector("span"),
      prog = root.querySelector(".__prog");

    // Restore state from the previous page so nothing flickers at the navigation boundary.
    const c = store.get("__hud_cur", null);
    if (c) { cur.style.transform = `translate(${c.x}px,${c.y}px)`; cur.classList.add("on"); }
    const capState = store.get("__hud_cap", null);
    if (capState) { capB.textContent = capState.k; capS.textContent = capState.t; cap.classList.add("on"); }
    const p = store.get("__hud_prog", null);
    if (p) { prog.style.transition = "none"; prog.style.transform = `scaleX(${p})`; }
    const lift = store.get("__hud_lift", 0);
    if (lift) cap.style.setProperty("--lift", lift + "px");

    document.addEventListener("mousemove", (e) => {
      cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      cur.classList.add("on");
      store.set("__hud_cur", { x: e.clientX, y: e.clientY });
    }, true);
    document.addEventListener("mousedown", (e) => {
      cur.classList.add("down");
      rip.style.left = e.clientX + "px"; rip.style.top = e.clientY + "px";
      rip.classList.remove("go"); void rip.offsetWidth; rip.classList.add("go");
    }, true);
    document.addEventListener("mouseup", () => cur.classList.remove("down"), true);

    window.__setCaption = (k, t) => {
      cap.classList.remove("on");
      setTimeout(() => {
        capB.textContent = k || ""; capB.style.display = k ? "" : "none";
        capS.textContent = t;
        cap.classList.add("on");
        store.set("__hud_cap", { k: k || "", t });
      }, 180);
    };
    window.__setProgress = (fraction, seconds) => {
      store.set("__hud_prog", fraction);
      prog.style.transition = `transform ${seconds}s linear`;
      prog.style.transform = `scaleX(${fraction})`;
    };
    // Lift the caption so page-level UI at the bottom (e.g. a snackbar toast) stays visible.
    window.__setCaptionLift = (px) => {
      cap.style.setProperty("--lift", (px || 0) + "px");
      store.set("__hud_lift", px || 0);
    };
    window.__hud_ready = true;
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();
};
