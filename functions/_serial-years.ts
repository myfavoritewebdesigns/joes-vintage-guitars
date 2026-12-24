import { answerStep, decodeSerial, STEPS, type Outcome } from "../src/data/fender-serials.ts";

/**
 * Up to five letters, then digits with at most one letter among them, however
 * they are spaced. Nine digits is one more than any real stamp and one less than
 * a phone number.
 */
function looksLikeSerial(serial: string): boolean {
  return /^[A-Za-z]{0,5}\d+[A-Za-z]?\d*$/.test(serial.replace(/[ -]/g, ""))
    && serial.replace(/\D/g, "").length <= 9;
}

/** The serial as typed, minus doubled spaces and a trailing full stop or comma. */
export const tidySerial = (value: unknown): string =>
  String(value ?? "").replace(/\s+/g, " ").replace(/[\s.,;:]+$/, "").trim().slice(0, 40);

/**
 * Every year the on-page tool can show for a serial, across all answers to its
 * follow-up questions. The report endpoint only emails one of these, so the
 * text in the email always comes from the tool and never from the request.
 */
export function possibleYears(serial: string): Set<string> {
  const years = new Set<string>();
  if (!looksLikeSerial(serial)) return years;
  const asked = new Set<string>();
  const follow = (outcome: Outcome) => {
    if (outcome.kind === "result") years.add(outcome.year);
    if (outcome.kind !== "ask" || asked.has(outcome.step)) return;
    asked.add(outcome.step);
    for (const card of STEPS[outcome.step].cards) follow(answerStep(serial, outcome.step, card.value));
  };
  follow(decodeSerial(serial));
  return years;
}
