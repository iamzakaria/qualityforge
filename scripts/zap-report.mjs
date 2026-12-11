import { readFileSync } from 'node:fs';

const path = process.argv[2];
if (!path)
  throw new Error(
    'Usage: node scripts/zap-report.mjs path/to/passive-export.json',
  );
const report = JSON.parse(readFileSync(path, 'utf8'));
if (!Array.isArray(report.site) || report.site.length === 0)
  throw new Error('Missing ZAP sites');
let blocked = 0;
for (const site of report.site) {
  if (!Array.isArray(site.alerts)) throw new Error('Missing ZAP alerts');
  for (const alert of site.alerts) {
    const risk = String(alert.riskcode);
    if (!/^[0-3]$/.test(risk)) throw new Error('Invalid ZAP risk code');
    if (Number(risk) >= 2) {
      blocked++;
      console.error(
        JSON.stringify({
          alert: alert.name ?? alert.alert,
          risk: Number(risk),
        }),
      );
    }
  }
}
console.log(JSON.stringify({ sites: report.site.length, blocked }));
if (blocked) process.exitCode = 1;
