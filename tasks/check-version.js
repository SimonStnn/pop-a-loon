// Fails when the version cannot be released. Merging to main creates the release
// `v<version>`, which fails if that version was already released.
const { execFileSync } = require('child_process');
const lock = require('../package-lock.json');
const { version } = require('../package.json');

const released = JSON.parse(
  execFileSync('git', ['show', 'origin/main:package.json'], {
    encoding: 'utf8',
  })
).version;

const parse = (value) => {
  if (!/^\d+\.\d+\.\d+$/.test(value))
    fail(`"${value}" is not a valid version. Use the form 1.2.3.`);
  return value.split('.').map(Number);
};

function fail(message) {
  console.error(`::error file=package.json::${message}`);
  process.exit(1);
}

const next = parse(version);
const current = parse(released);
const difference = next
  .map((part, i) => part - current[i])
  .find((part) => part !== 0);

if (!(difference > 0))
  fail(
    `Version ${version} must be higher than ${released}, the version on main. ` +
      'Run "npm version patch --no-git-tag-version" (or minor/major).'
  );

if (lock.version !== version || lock.packages[''].version !== version)
  fail(
    `package-lock.json does not have version ${version}. ` +
      'Run "npm install --package-lock-only".'
  );

console.log(`Version ${version} can be released (main has ${released}).`);
