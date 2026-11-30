// Copies data.json to <data dir>/backups/data-<timestamp>.json and keeps the newest N copies.
// Usage: node scripts/backup-data.js [--keep 14]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { resolvePaths } from '../server.js';

export const backupData = ({ dataFile, backupDir, keep = 14, now = new Date() }) => {
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = now.toISOString().replace(/[:.]/g, '-');
  const target = path.join(backupDir, `data-${stamp}.json`);
  JSON.parse(fs.readFileSync(dataFile, 'utf8')); // never back up a corrupt file
  fs.copyFileSync(dataFile, target);
  const old = fs
    .readdirSync(backupDir)
    .filter((f) => /^data-.*\.json$/.test(f))
    .sort()
    .reverse()
    .slice(keep);
  old.forEach((f) => fs.unlinkSync(path.join(backupDir, f)));
  return { target, removed: old };
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const keepIndex = process.argv.indexOf('--keep');
  const keep = keepIndex > -1 ? Number(process.argv[keepIndex + 1]) : 14;
  const { dataFile, dataDir } = resolvePaths();
  const { target, removed } = backupData({ dataFile, backupDir: path.join(dataDir, 'backups'), keep });
  console.log(`Backup written to ${target}${removed.length ? `, removed ${removed.length} old backup(s)` : ''}`);
}
