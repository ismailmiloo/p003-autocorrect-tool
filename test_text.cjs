const test = require('node:test');
const assert = require('node:assert/strict');
const nlp = require('./text.js');
test('Summarizer treats wrapped lines as same paragraph and preserves spans', () => { const text = 'Plants need\nwater. Soil is covered.\n\nTanks store water.'; const r=nlp.summarize(text,20); assert.equal(r.source_sentences.length,3); assert.equal(r.source_sentences[0].text,'Plants need\nwater.'); assert.deepEqual(r.source_sentences.map(s=>s.paragraph_id),[1,1,2]); for(const s of r.sentences) assert.equal(text.slice(s.start,s.end),s.text); });
test('Summarizer rejects punctuation-only input instead of empty success', () => { assert.throws(()=>nlp.summarize('... !!!', 1), /word/); });
test('Autocorrect leaves bare domains contractions and hyphenated identifiers intact', () => { const text = "bok.example can't user-bok www.bok.org"; assert.equal(nlp.correct(text).output,text); });
test('Summary length clamps to available source sentences deterministically', () => { const text = 'Plants need water. Water feeds plants.'; const a = nlp.summarize(text, 20); assert.equal(a.sentences.length, 2); assert.deepEqual(a, nlp.summarize(text, 20)); assert.deepEqual(a.sentences.map(s=>s.id), ['s1','s2']); });
test('Autocorrect preserves punctuation and records exact original spans', () => { const r = nlp.correct('the bok, is red!'); assert.equal(r.output, 'the book, is red!'); for(const c of r.changes) assert.equal(r.input.slice(c.start,c.end),c.original); });
test('CLI summarizes file and fails invalid flags with no stdout', () => { const p = require('node:path'); const fs = require('node:fs'); const file = p.join(__dirname, 'fixtures', 'garden.txt'); const r = spawnSync(process.execPath, [p.join(__dirname,'cli.cjs'),'summarize','--file',file,'--sentences','1'], {encoding:'utf8'}); assert.equal(r.status,0,r.stderr); assert.equal(JSON.parse(r.stdout).sentences.length,1); for(const args of [['correct','--text',''], ['summarize','--text','Hi.','--sentences','0'], ['wrong'], ['correct','--wat','x']]) { const bad = spawnSync(process.execPath,[p.join(__dirname,'cli.cjs'),...args],{encoding:'utf8'}); assert.equal(bad.status,2); assert.equal(bad.stdout,''); } });
const {spawnSync} = require('node:child_process');
test('CLI correct executes real algorithm and emits JSON', () => {
 const r = spawnSync(process.execPath, [require('node:path').join(__dirname, 'cli.cjs'), 'correct', '--text', 'the bok is red'], {encoding:'utf8'});
 assert.equal(r.status, 0, r.stderr); assert.equal(JSON.parse(r.stdout).output, 'the book is red');
});
test('Summarizer retains all scored source records and exact quotation text', () => { const r = nlp.summarize('Mira said, "Water matters." Plants need water.\n\nWater feeds plants.', 1); assert.equal(r.source_sentences.length, 3); assert.equal(r.source_sentences[0].text, 'Mira said, "Water matters."'); assert.equal(r.source_sentences[2].paragraph_id, 2); });
test('Summarizer rejects empty input and invalid length', () => { for (const s of ['', ' ', null, 'a'.repeat(20001)]) assert.throws(() => nlp.summarize(s, 1), /1..20000/); for (const n of [0, -1, 1.5, NaN, 21]) assert.throws(() => nlp.summarize('Hello.', n), /1..20/); });
test('Summarizer ranks repeated topic content not leading stopword sentence', () => { const r = nlp.summarize('The and a. Plants need water. Water feeds plants.', 1); assert.equal(r.sentences[0].id, 's2'); assert.ok(r.sentences[0].score > 0); });
test('Summarizer extracts original sentences with paragraph and source IDs', () => { assert.equal(typeof nlp.summarize, 'function'); const r = nlp.summarize('Rain fills tanks. Plants need water.\n\nWater supports plants.', 2); assert.equal(r.sentences.length, 2); assert.equal(r.source_id, 20); for (const s of r.sentences) { assert.equal(r.input.slice(s.start, s.end), s.text); assert.ok(s.paragraph_id >= 1); } assert.equal(r.output, r.sentences.map(s => s.text).join(' ')); });
test('Autocorrect rejects empty oversized and non-string input', () => { for (const s of ['', '   ', null, 'x'.repeat(20001)]) assert.throws(() => nlp.correct(s), /1..20000/); });
test('Autocorrect protects email URL identifier and non-ASCII tokens', () => { const s = 'https://bok.example/a bok@example.com user_bok café123 bok9'; assert.equal(nlp.correct(s).output, s); });
test('Autocorrect preserves proper case unknown words', () => { assert.equal(nlp.correct('Library Bok Qzx blorple').output, 'Library Bok Qzx blorple'); });
test('Autocorrect abstains on equal best candidates', () => { assert.equal(nlp.correct('dat').output, 'dat'); });
test('Autocorrect ranks one-edit words by original lexicon frequency', () => {
  assert.equal(typeof nlp.correct, 'function');
  const result = nlp.correct('the bok is red');
  assert.equal(result.output, 'the book is red');
  assert.equal(result.changes[0].original, 'bok');
  assert.equal(result.changes[0].replacement, 'book');
});
test('Levenshtein counts insertions deletions and substitutions', () => {
  assert.equal(typeof nlp.distance, 'function');
  assert.equal(nlp.distance('book', 'bok'), 1);
  assert.equal(nlp.distance('cat', 'cut'), 1);
  assert.equal(nlp.distance('', 'ab'), 2);
  assert.equal(nlp.distance('same', 'same'), 0);
});
