#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const nlp = require('./text.js');
try {
  const args = process.argv.slice(2);
  const mode = args.shift();
  if (!['correct', 'summarize'].includes(mode)) throw new Error('Usage: node cli.cjs correct|summarize --text "text"|--file "path" [--sentences 2]');
  let text, file, count = 2;
  while (args.length) {
    const flag = args.shift(), value = args.shift();
    if (value === undefined) throw new Error('Missing value for ' + flag);
    if (flag === '--text') text = value;
    else if (flag === '--file') file = value;
    else if (flag === '--sentences') count = Number(value);
    else throw new Error('Unknown option ' + flag);
  }
  if ((text === undefined) === (file === undefined)) throw new Error('Provide exactly one --text or --file.');
  if (file !== undefined) text = fs.readFileSync(file, 'utf8');
  const result = mode === 'correct' ? nlp.correct(text) : nlp.summarize(text, count);
  console.log(JSON.stringify(result, null, 2));
} catch (error) { console.error(error.message); process.exitCode = 2; }
