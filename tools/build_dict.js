var fs = require('fs');
var path = require('path');

var FREQ_FILE = process.argv[2] || 'es_50k.txt';
var UX_FILE = process.argv[3] || '../src/components/FuzzyQwerty/FuzzyQwerty.ux';
var TOP_N = parseInt(process.argv[4] || '500', 10);

console.log('=== WaChat Dict Builder ===');
console.log('Input:  ' + FREQ_FILE);
console.log('Output: ' + UX_FILE);
console.log('Words:  ' + TOP_N);
console.log('');

// 1. Read frequency file
var raw = fs.readFileSync(FREQ_FILE, 'utf8');
var lines = raw.trim().split('\n');

// 2. Parse words with frequency, clean, deduplicate
var seen = {};
var words = [];

for (var i = 0; i < lines.length && words.length < TOP_N * 3; i++) {
  var line = lines[i].trim();
  if (!line) continue;
  var lastSpace = line.lastIndexOf(' ');
  if (lastSpace < 0) continue;
  var freq = parseInt(line.substring(lastSpace + 1), 10);
  var word = line.substring(0, lastSpace).toLowerCase().trim();
  if (!/^[a-záéíóúüñ]+$/.test(word)) continue;
  if (word.length < 2 || word.length > 15) continue;
  if (seen[word]) continue;
  seen[word] = true;
  words.push({ w: word, f: freq });
}

// Sort by frequency descending and take top N
words.sort(function (a, b) { return b.f - a.f; });
words = words.slice(0, TOP_N);

console.log('Parsed ' + words.length + ' unique words');
console.log('Top 10: ' + words.slice(0, 10).map(function (x) { return x.w + '(' + x.f + ')'; }).join(', '));
console.log('');

// 3. Generate JS data arrays
var NORM = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' };

var rawWords = [];
var wEntries = [];
var freqArr = [];
var byFirst = {};

for (var j = 0; j < words.length; j++) {
  var w = words[j].w;
  rawWords.push(JSON.stringify(w));

  var n = '';
  for (var k = 0; k < w.length; k++) {
    var c = w.charAt(k);
    n += NORM[c] || c;
  }
  wEntries.push('["' + w + '","' + n + '"]');
  freqArr.push(words.length - j);

  var f = n.charAt(0);
  if (!byFirst[f]) byFirst[f] = [];
  byFirst[f].push(j);
}

var byFirstStr = '{';
var firstKeys = Object.keys(byFirst).sort();
for (var fi = 0; fi < firstKeys.length; fi++) {
  var key = firstKeys[fi];
  if (fi > 0) byFirstStr += ',';
  byFirstStr += key + ':[' + byFirst[key].join(',') + ']';
}
byFirstStr += '}';

// 4. Build JS code block
var jsCode = [
  'var NORM = { á:"a", é:"e", í:"i", ó:"o", ú:"u", ü:"u", ñ:"n" }',
  '',
  'var RAW_WORDS = [' + rawWords.join(',') + ']',
  '',
  'var W = []',
  'var FREQ = []',
  'var BY_FIRST = ' + byFirstStr,
  'var PENALTY = 20',
  '',
  ';(function init() {',
  '  for (var i = 0; i < RAW_WORDS.length; i++) {',
  '    var w = RAW_WORDS[i]',
  '    var n = ""',
  '    for (var j = 0; j < w.length; j++) {',
  '      var c = w.charAt(j)',
  '      n += NORM[c] || c',
  '    }',
  '    W.push([w, n])',
  '    FREQ.push(RAW_WORDS.length - i)',
  '    var f = n.charAt(0)',
  '    if (!BY_FIRST[f]) BY_FIRST[f] = []',
  '    BY_FIRST[f].push(i)',
  '  }',
  '})()'
].join('\n');

// 5. Read .ux file and replace data section
var uxContent = fs.readFileSync(UX_FILE, 'utf8');

// Find the data section markers
var startMarker = '// ---- DICT START ----';
var endMarker = '// ---- DICT END ----';

var startIdx = uxContent.indexOf(startMarker);
var endIdx = uxContent.indexOf(endMarker);

if (startIdx >= 0 && endIdx >= 0) {
  // Replace existing markers
  var before = uxContent.substring(0, startIdx + startMarker.length);
  var after = uxContent.substring(endIdx);
  var newContent = before + '\n' + jsCode + '\n' + after;
  fs.writeFileSync(UX_FILE, newContent, 'utf8');
  console.log('Updated ' + UX_FILE + ' (' + jsCode.length + ' bytes of JS)');
  console.log('Done.');
} else {
  // No markers found, print the JS for manual embedding
  console.log('Markers not found in UX file. Generated JS code:');
  console.log('--- COPY BELOW ---');
  console.log(jsCode);
  console.log('--- COPY ABOVE ---');
  console.log('');
  console.log('Add these markers around the data section in ' + UX_FILE + ':');
  console.log('  // ---- DICT START ----');
  console.log('  // ---- DICT END ----');
}
