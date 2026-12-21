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
import { Component, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import styles from "./styles.css?inline";

// The container can be found by id or by class (some page builders strip ids).
const HOST_SELECTOR = "#mortgage-calculator, .mortgage-calculator";
const LOG = "[mortgage-calculator]";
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

// Attaching the shadow root hides the container's fallback text, so if the
// app ever crashes, show a message instead of leaving a blank space.
class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error(`${LOG} Crashed:`, error);
  }
  render() {
    return this.state.failed ? (
      <p style={{ font: "16px sans-serif", color: "#414042" }}>
        The mortgage calculator couldn't load. Please refresh the page.
      </p>
    ) : (
      this.props.children
    );
  }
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
      <ErrorBoundary>
        <App rateOverride={parseRate(host.dataset.rate)} />
      </ErrorBoundary>
    </StrictMode>
  );
  console.info(`${LOG} Mounted.`);
}

// Page builders may run this script before the widget's HTML is on the page,
// so if the container isn't there yet, watch for it to be added.
const WAIT_MS = 30000;

function start() {
  console.info(`${LOG} Script loaded, looking for the container.`);
  const host = document.querySelector(HOST_SELECTOR);
  if (host) return mount(host);

  const observer = new MutationObserver(() => {
    const el = document.querySelector(HOST_SELECTOR);
    if (el) {
      observer.disconnect();
      clearTimeout(timer);
      mount(el);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  const timer = setTimeout(() => {
    observer.disconnect();
    console.warn(
      `${LOG} No container found. Add <div id="mortgage-calculator"></div> ` +
        `(or class="mortgage-calculator") to the page.`
    );
  }, WAIT_MS);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
