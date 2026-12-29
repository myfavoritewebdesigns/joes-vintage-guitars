import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Files in public/scripts/ keep the same address and browsers may reuse them for an hour (public/_headers), so a
// returning visitor could get new page HTML with an old script. Adding the file's own hash to the address makes the
// browser fetch the new script as soon as it changes, and keep reusing it while it doesn't.
export const versionedScript = (path: string) => {
  const source = readFileSync(resolve(process.cwd(), `public${path}`), 'utf8').replace(/\r\n/g, '\n');
  return `${path}?v=${createHash('sha256').update(source).digest('hex').slice(0, 10)}`;
};
