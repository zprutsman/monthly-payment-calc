// Entry point for the embeddable calculator. Usage on any web page:
//
//   <div id="mortgage-calculator"></div>
//   <script src="https://monthly-payment-calc.onrender.com/calculator.js" defer></script>
//
// Or, where <script> tags aren't allowed, load it from JS (see README).
//
// Optional: <div id="mortgage-calculator" data-rate="6.875"> pins the default
// interest rate instead of using the weekly Freddie Mac average.
//
// The calculator renders inside a Shadow DOM so the host page's CSS can't
// break it and its CSS can't leak onto the host page.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import styles from "./styles.css?inline";

const HOST_ID = "mortgage-calculator";
const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap";

// Fonts must be registered on the main document; @font-face inside a shadow
// root is ignored by browsers.
function loadFont() {
  if (document.querySelector(`link[href="${FONT_URL}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = FONT_URL;
  document.head.appendChild(link);
}

function parseRate(value) {
  const n = parseFloat(value);
  return n > 0 && n < 20 ? n : undefined;
}

function mount(host) {
  if (host.shadowRoot) return; // already mounted (script included twice)

  loadFont();
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = styles;
  const container = document.createElement("div");
  shadow.append(style, container);

  createRoot(container).render(
    <StrictMode>
      <App rateOverride={parseRate(host.dataset.rate)} />
    </StrictMode>
  );
}

// Page builders may run this script before the widget's HTML is on the page,
// so if the container isn't there yet, watch for it to be added.
const WAIT_MS = 30000;

function start() {
  const host = document.getElementById(HOST_ID);
  if (host) return mount(host);

  const observer = new MutationObserver(() => {
    const el = document.getElementById(HOST_ID);
    if (el) {
      observer.disconnect();
      clearTimeout(timer);
      mount(el);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  const timer = setTimeout(() => {
    observer.disconnect();
    console.warn(`[mortgage-calculator] No element with id="${HOST_ID}" found.`);
  }, WAIT_MS);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
