// Claude Code "Stop" hook: when Claude is about to finish its turn, check the
// types if there are uncommitted changes in src/. If there are errors, block the
// stop (exit 2) and send them to Claude so it fixes them.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const readStdin = async () => {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;

  return data;
};

const input = JSON.parse((await readStdin()) || '{}');

// Avoid infinite loops: if Claude is already continuing because of this hook
// and still can't fix the types, let it stop and report to the user.
if (input.stop_hook_active) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const run = (command, args) => spawnSync(command, args, { cwd: root, encoding: 'utf8' });

// Nothing to check when Claude only answered a question or edited other files.
const { stdout: changes } = run('git', ['status', '--porcelain', '--untracked-files=all', '--', 'src']);
const hasCodeChanges = (changes || '').split('\n').some((line) => /\.tsx?"?$/.test(line.trim()));

if (!hasCodeChanges) process.exit(0);

const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');

if (!existsSync(tsc)) {
  console.log(JSON.stringify({ systemMessage: 'Type check skipped: run npm install first.' }));
  process.exit(0);
}

const { status, stdout, stderr } = run(process.execPath, [
  tsc, '--noEmit', '-p', '.', '--listFiles', 'false', '--diagnostics', 'false', '--pretty', 'false',
]);

if (status === 0) process.exit(0);

const errors = `${stdout || ''}${stderr || ''}`.trim().split('\n').slice(0, 40).join('\n');

process.stderr.write(
  'The type check is failing, so the task is not done yet.\n' +
  `Fix the cause. Do not silence it with "any", "@ts-ignore" or changes to tsconfig.json.\n\n${errors}\n`,
);
process.exit(2);
