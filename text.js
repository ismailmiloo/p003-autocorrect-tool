'use strict';
const TextLab = {};
TextLab.distance = function distance(a, b) {
  let row = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
};
// Original manually assigned pedagogical counts, NOT measured English frequencies.
TextLab.lexicon = Object.freeze({the:100, book:40, books:20, is:90, red:20, read:30, cat:10, bat:10, garden:25, water:30, plants:25, soil:15, light:15, library:15, and:80, a:80, in:70, to:70, we:60, with:40, this:40, text:25, study:20, clean:15, rain:10, school:15, green:10, people:15, learn:15});
TextLab.correct = function correct(text) {
  if (typeof text !== 'string' || !text.trim() || text.length > 20000) throw new Error('Text must contain 1..20000 characters.');
  const changes = [];
  const output = text.replace(/[A-Za-z]+/g, (word, start) => {
    const token = text.slice(0, start).match(/\S*$/)[0] + text.slice(start).match(/^\S*/)[0];
    if (/[@/:_\d.\'’-]/.test(token.replace(/[.!?,;:]+$/,'')) || /[^\x00-\x7F]/.test(token)) return word;
    if (word !== word.toLowerCase() || TextLab.lexicon[word]) return word;
    const candidates = Object.entries(TextLab.lexicon).filter(([candidate]) => TextLab.distance(word, candidate) === 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    if (!candidates.length || (candidates.length > 1 && candidates[0][1] === candidates[1][1])) return word;
    const replacement = candidates[0][0];
    changes.push({original:word, replacement, start, end:start + word.length, candidates:candidates.map(([word, frequency]) => ({word, frequency, distance:1}))});
    return replacement;
  });
  return {source_id:3, algorithm:'Levenshtein edit distance + illustrative frequency', input:text, output, changes};
};
TextLab.summarize = function summarize(text, count = 2) {
  if (typeof text !== 'string' || !text.trim() || text.length > 20000) throw new Error('Text must contain 1..20000 characters.');
  if (!Number.isInteger(count) || count < 1 || count > 20) throw new Error('Sentence count must be an integer 1..20.');
  if (!/[A-Za-z]/.test(text)) throw new Error('Text must contain at least one English word.');
  const sentences = [];
  let paragraph = 0;
  for (const block of text.matchAll(/[^\r\n]+(?:\r?\n(?![\t ]*\r?\n)[^\r\n]+)*/g)) {
    paragraph++;
    for (const match of block[0].matchAll(/[^.!?]+(?:[.!?]+[\"'”’]*|$)/g)) {
      const raw = match[0];
      const value = raw.trim();
      if (!value) continue;
      const start = block.index + match.index + raw.indexOf(value);
      sentences.push({id:'s' + (sentences.length + 1), paragraph_id:paragraph, start, end:start + value.length, text:value, score:0});
    }
  }
  const stop = new Set('a an the and or but is are was were be been in on at to of for by with as it this that from we they'.split(' '));
  const bags = sentences.map(s => (s.text.toLowerCase().match(/[a-z]+/g) || []).filter(t => !stop.has(t)));
  const documentFrequency = new Map();
  const totalFrequency = new Map();
  for (const bag of bags) {
    for (const term of new Set(bag)) documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
    for (const term of bag) totalFrequency.set(term, (totalFrequency.get(term) || 0) + 1);
  }
  const totalTokens = bags.reduce((sum, bag) => sum + bag.length, 0);
  sentences.forEach((s, i) => {
    s.tokens = bags[i];
    s.score = bags[i].reduce((sum, term) => sum + (totalFrequency.get(term) / Math.max(1, totalTokens)) * (Math.log((1 + sentences.length) / (1 + documentFrequency.get(term))) + 1), 0) / Math.max(1, bags[i].length);
  });
  const selected = [...sentences].sort((a, b) => b.score - a.score || a.start - b.start).slice(0, count).sort((a, b) => a.start - b.start);
  return {source_id:20, algorithm:'Extractive sentence TF-IDF', input:text, requested_sentences:count, source_sentences:sentences, sentences:selected, output:selected.map(s => s.text).join(' ')};
};
if (typeof module !== 'undefined') module.exports = TextLab;
