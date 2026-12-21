# Mortgage Payment Calculator

An embeddable monthly-payment calculator for the Windermere website. It shows
the first month's payment broken into principal, interest, insurance and taxes,
plus total interest over the life of the loan.

## Embedding it on a page

Paste this where the calculator should appear. It never needs to change:

```html
<div id="mortgage-calculator"></div>
<script src="https://monthly-payment-calc.onrender.com/calculator.js" defer></script>
```

### If `<script>` tags aren't supported

Put the container in the page's HTML area. The Windermere page editor strips
HTML that isn't wrapped in a `<section>`, and the fallback text keeps the div
from being dropped as empty (it disappears once the calculator loads):

```html
<section>
  <div id="mortgage-calculator">Loading mortgage calculator…</div>
</section>
```

and this in its JavaScript area:

```js
(function () {
  var src = "https://monthly-payment-calc.onrender.com/calculator.js";
  if (document.querySelector('script[src="' + src + '"]')) return;
  var script = document.createElement("script");
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
})();
```

It doesn't matter which runs first: the calculator waits up to 30 seconds for
the container to appear. It also accepts `class="mortgage-calculator"` in case
an editor strips the id. Look for `[mortgage-calculator]` messages in the
browser console when troubleshooting.

The calculator renders inside a Shadow DOM, so the page's CSS can't affect it
and no extra styles are needed. It adapts to the width of its container.

## Interest rate

The default rate updates automatically. Each week a GitHub Action
([update-rate.yml](.github/workflows/update-rate.yml)) fetches the Freddie Mac
national average (30-year and 15-year fixed) from FRED, commits it to
[src/rates.json](src/rates.json), and Render redeploys. Terms of 15 years or
less use the 15-year average; longer terms use the 30-year average.

To update it right away: GitHub → **Actions** → **Update mortgage rate** →
**Run workflow**, or run `npm run update-rate` locally and commit.

To pin a specific rate instead, add `data-rate` to the embed (no code change or
deploy needed). Remove it to go back to the weekly average:

```html
<div id="mortgage-calculator" data-rate="6.875"></div>
```

## Development

Requires Node 22.13+.

```sh
npm install
npm run dev      # dev server at /dev.html (includes clashing page styles on purpose)
npm test         # unit + component tests
npm run build    # outputs build/calculator.js and a preview page build/index.html
```

| Path | What it is |
| --- | --- |
| `src/embed.jsx` | Entry point: finds `#mortgage-calculator`, mounts the app in a Shadow DOM |
| `src/App.jsx` | Inputs, state and layout |
| `src/lib/mortgage.js` | Payment math (tested in `mortgage.test.js`) |
| `src/styles.css` | All styles (scoped to the Shadow DOM) |
| `src/rates.json` | Current market rates, written by `scripts/update-rate.mjs` |

## Deployment

Render (static site) builds on every push to `main`:
build command `npm install && npm run build`, publish directory `build`.
