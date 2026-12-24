import { answerStep, decodeSerial, STEPS, type Outcome } from "../src/data/fender-serials.ts";

/** Letters, then digits: every stamp the Fender tool can date has this shape. */
const SERIAL_SHAPE = /^[A-Za-z]{0,5}[ -]?\d{1,12}[A-Za-z]?$/;

/**
 * Every year the on-page tool can show for a serial, across all answers to its
 * follow-up questions. The report endpoint only emails one of these, so the
 * text in the email always comes from the tool and never from the request.
 */
export function possibleYears(serial: string): Set<string> {
  const years = new Set<string>();
  if (!SERIAL_SHAPE.test(serial)) return years;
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
