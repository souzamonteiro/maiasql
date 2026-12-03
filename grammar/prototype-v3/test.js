#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SCRIPT_DIR = __dirname;

const TEST_FILES = [
  'focused-tests.sql',
  'lexer-tests.sql',
  'operator-test.sql',
  'positive-tests.sql',
  'precedence-tests.sql',
  'smoke-tests.sql'
];

function main() {
  for (const name of fs.readdirSync(SCRIPT_DIR)) {
    if (name.endsWith('.json')) {
      fs.rmSync(path.join(SCRIPT_DIR, name), { force: true });
    }
  }

  const parserTestJs = path.join(SCRIPT_DIR, 'test-parser-improved.js');
  for (const sqlFile of TEST_FILES) {
    const outFile = path.join(SCRIPT_DIR, sqlFile.replace(/\.sql$/, '.json'));
    const out = execFileSync(process.execPath, [parserTestJs, '--json', sqlFile], {
      cwd: SCRIPT_DIR,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024
    });
    fs.writeFileSync(outFile, out, 'utf8');
  }
}

main();
