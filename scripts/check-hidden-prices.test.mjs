import { test } from "node:test";
import assert from "node:assert/strict";
import { amounts, mismatches } from "./check-hidden-prices.mjs";

const page = (hidden, shown) => `<html><body><p>${shown}</p><script type="application/ld+json">${JSON.stringify({
  "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Worth?", acceptedAnswer: { "@type": "Answer", text: hidden } }],
})}</script></body></html>`;

test("reads the ways prices are written", () => {
  assert.deepEqual([...amounts("$5,400 to $9,000")], [5400, 9000]);
  assert.deepEqual([...amounts("8,000 to 14,000 dollars")], [8000, 14000]);
  assert.deepEqual([...amounts("$1.2 million, $5k")], [1200000, 5000]);
  assert.deepEqual([...amounts("$14,800 to 31,500+")], [14800, 31500]);
  assert.deepEqual([...amounts("a 1959 guitar, serial 9 0633")], []);
});
test("the Duo Jet case fails", () => {
  assert.deepEqual(mismatches(page("8,000 to 14,000 dollars", "$5,400 to $9,000"))[0].missing, [8000, 14000]);
});
test("matching prices pass, however they are written", () => {
  assert.equal(mismatches(page("5,400 to 9,000 dollars", "$5,400 to $9,000")).length, 0);
});
test("a page with no FAQ markup passes", () => {
  assert.equal(mismatches("<body>$5</body>").length, 0);
});
