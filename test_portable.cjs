const test=require('node:test'), assert=require('node:assert/strict'), nlp=require('./text.js');
test('P003 known dictionary text remains unchanged with no edits',()=>{ const s='the book is red'; assert.deepEqual(nlp.correct(s).changes,[]); assert.equal(nlp.correct(s).output,s); });
test('P003 repeated corrections use original offsets',()=>{ const s='bok bok'; const r=nlp.correct(s); assert.equal(r.output,'book book'); assert.deepEqual(r.changes.map(c=>[c.start,c.end]),[[0,3],[4,7]]); });
