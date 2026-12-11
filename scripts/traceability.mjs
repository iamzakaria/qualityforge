import { readFileSync } from 'node:fs';
const required = JSON.parse(readFileSync('docs/requirements.json', 'utf8'));
const listings = JSON.parse(readFileSync(0, 'utf8'));
const mapped = new Map(Object.keys(required).map((id) => [id, new Set()]));
function visit(suite) {
  for (const spec of suite.specs ?? []) {
    const ids = spec.title.match(/@REQ-[A-Z0-9]+\b/g) ?? [];
    if (!ids.length) throw new Error(`Missing requirement: ${spec.title}`);
    for (const tag of ids) {
      const id = tag.slice(1);
      if (!mapped.has(id)) throw new Error(`Unknown requirement: ${id}`);
      mapped.get(id).add(spec.title);
    }
  }
  for (const nested of suite.suites ?? []) visit(nested);
}
for (const suite of listings.suites) visit(suite);
for (const [id, titles] of mapped) {
  if (!titles.size) throw new Error(`No tests for ${id}`);
  console.log(`${id}: ${required[id]} (${titles.size} cases)`);
}
