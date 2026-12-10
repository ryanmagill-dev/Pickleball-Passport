// Writes public/llms.txt from the trip catalog. Run: pnpm generate:llms
import fs from 'fs';
import path from 'path';
import { buildLlmsTxt } from '../lib/seo/llms-txt';

const target = path.join(process.cwd(), 'public', 'llms.txt');
fs.writeFileSync(target, buildLlmsTxt(new Date()));
console.log(`Wrote ${target}`);
