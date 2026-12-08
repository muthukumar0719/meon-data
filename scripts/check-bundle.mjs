// Post-build guard: fails if the production bundle (dist/) contains secrets or server-side
// configuration names. Runs on any OS (no grep needed).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const FORBIDDEN = /JWT_SECRET|PGPASSWORD|RDS_MASTER|BEGIN (RSA |EC )?PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}/;

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    statSync(p).isDirectory() ? walk(p) : files.push(p);
  }
})(DIST);

const hits = files.filter((f) => /\.(js|html|css|json|map|txt)$/.test(f) && FORBIDDEN.test(readFileSync(f, 'utf8')));
if (hits.length) {
  console.error(`ERROR: forbidden secret patterns found in: ${hits.join(', ')}`);
  process.exit(1);
}
console.log(`Bundle check OK: ${files.length} files in ${DIST}/, no secrets.`);
