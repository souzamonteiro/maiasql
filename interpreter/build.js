#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SCRIPT_DIR = __dirname;
const REPO_DIR = path.resolve(SCRIPT_DIR, '..');
const TARGET_PATH = path.join(SCRIPT_DIR, 'sql-parser.js');

function formatTimestamp(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function main() {
  const backupPath = `${TARGET_PATH}.bak-${formatTimestamp(new Date())}`;
  const tempOutput = path.join(SCRIPT_DIR, `sql-parser.${process.pid}.tmp.js`);

  const candidates = [
    path.join(REPO_DIR, 'maiacc', 'bin', 'tREx.js'),
    path.join(REPO_DIR, '..', 'maiacc', 'bin', 'tREx.js')
  ];
  const trexJs = candidates.find((p) => fs.existsSync(p));
  if (!trexJs) {
    console.error(`Error: tREx.js not found in '${candidates[0]}' or '${candidates[1]}'.`);
    process.exit(127);
  }

  if (fs.existsSync(TARGET_PATH)) {
    fs.copyFileSync(TARGET_PATH, backupPath);
  }

  try {
    execFileSync(process.execPath, [trexJs, path.join(REPO_DIR, 'grammar', 'SQL.ebnf'), tempOutput], {
      stdio: 'inherit'
    });
    fs.copyFileSync(tempOutput, TARGET_PATH);
    console.log(`Parser regenerated successfully. Backup retained at: ${backupPath}`);
  } finally {
    try {
      fs.rmSync(tempOutput, { force: true });
    } catch {
      // ignore
    }
  }
}

main();
