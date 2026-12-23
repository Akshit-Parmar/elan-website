import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const steps = [
  ['run', 'predeploy'],
  ['run', 'build'],
  ['exec', '--', 'wrangler', 'd1', 'migrations', 'apply', 'DB', '--remote'],
  ['run', 'deploy'],
];
for (const args of steps) {
  console.log(`\nRunning: npm ${args.join(' ')}`);
  const result = spawnSync(npm, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('\nGame deployed. Keep the website game URL under /crisis-command. Verify the 100-player rehearsal before opening participant access.');
