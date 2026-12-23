#!/usr/bin/env node
/**
 * Makes a downloaded Swagger spec the same whichever API served it, so regenerating the client
 * (orval.sh) changes only what changed in the API:
 *
 * - `info.title` is fixed. It is the serving API's APP_NAME, which differs between machines and
 *   production, and orval writes it at the top of every generated file.
 * - `servers` is dropped. It lists the serving API's own URLs (localhost with its port, staging,
 *   production); the portal's client takes its base URL from its own settings.
 * - The file is written with 2-space indentation and non-ASCII characters escaped, the way the
 *   committed spec is, so a diff shows changed lines and not one reformatted file.
 *
 * The committed spec is written only when the download is a real spec: a failed or empty download
 * leaves it as it was.
 *
 * Usage: node scripts/normalize-api-spec.mjs <downloaded spec> <committed spec>
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SPEC_TITLE = 'App Service';

function fail(message) {
  console.error(`normalize-api-spec: ${message}`);
  process.exit(1);
}

/** The spec as it is committed: same value in, same text out. */
function normalizeSpec(spec) {
  const normalized = { ...spec, info: { ...spec.info, title: SPEC_TITLE } };
  delete normalized.servers;
  // JSON.stringify leaves non-ASCII characters as they are; escape them so the text is plain ASCII.
  return JSON.stringify(normalized, null, 2).replace(
    /[\u007f-\uffff]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

const [, , from, to] = process.argv;
if (!from || !to) fail('usage: normalize-api-spec.mjs <downloaded spec> <committed spec>');

let spec;
try {
  spec = JSON.parse(readFileSync(from, 'utf8'));
} catch (error) {
  fail(`the download is not JSON (${error.message}). Is the API running, with ENABLE_API_DOCS=true?`);
}
if (!spec || typeof spec !== 'object' || typeof spec.openapi !== 'string' || !spec.paths || !spec.info) {
  fail('the download is JSON but not an OpenAPI spec');
}

writeFileSync(to, normalizeSpec(spec));
console.log(`normalize-api-spec: wrote ${to} (${Object.keys(spec.paths).length} paths)`);
