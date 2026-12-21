// Pulls the latest Freddie Mac Primary Mortgage Market Survey (PMMS) rates
// from FRED and writes them to src/rates.json, which is bundled into the
// calculator as its default interest rate.
//
// Runs weekly from .github/workflows/update-rate.yml; run it by hand with
//   npm run update-rate
import { readFile, writeFile } from "node:fs/promises";

const SOURCE_URL =
  "https://fred.stlouisfed.org/graph/fredgraph.csv?id=MORTGAGE30US,MORTGAGE15US";
const RATES_FILE = new URL("../src/rates.json", import.meta.url);

const isSaneRate = (n) => Number.isFinite(n) && n > 1 && n < 20;

const res = await fetch(SOURCE_URL);
if (!res.ok) throw new Error(`FRED request failed: ${res.status} ${res.statusText}`);
const rows = (await res.text()).trim().split(/\r?\n/).slice(1); // drop header

// FRED leaves a blank/"." value when a week isn't published yet, so walk back
// to the newest row that has both rates.
let latest;
for (let i = rows.length - 1; i >= 0 && !latest; i--) {
  const [date, r30, r15] = rows[i].split(",");
  const rate30 = parseFloat(r30);
  const rate15 = parseFloat(r15);
  if (isSaneRate(rate30) && isSaneRate(rate15)) latest = { date, rate30, rate15 };
}
if (!latest) throw new Error("No valid rate rows found in FRED response");

const next = {
  rate30: latest.rate30,
  rate15: latest.rate15,
  asOf: latest.date,
  source: "Freddie Mac PMMS via FRED",
};

const current = JSON.parse(await readFile(RATES_FILE, "utf8").catch(() => "{}"));
if (
  current.asOf === next.asOf &&
  current.rate30 === next.rate30 &&
  current.rate15 === next.rate15
) {
  console.log(`Rates unchanged (${next.asOf}: 30yr ${next.rate30}%, 15yr ${next.rate15}%)`);
} else {
  await writeFile(RATES_FILE, JSON.stringify(next, null, 2) + "\n");
  console.log(
    `Updated rates: 30yr ${current.rate30 ?? "?"}% -> ${next.rate30}%, ` +
      `15yr ${current.rate15 ?? "?"}% -> ${next.rate15}% (week of ${next.asOf})`
  );
}
