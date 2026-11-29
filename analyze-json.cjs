const fs = require('fs');
const json = JSON.parse(fs.readFileSync('docs/preuves/recette-eleve-v315/rapport-recette-eleve.json', 'utf8'));
const controls = json.controls;
console.log('Total controls:', controls.length);

// Count by verdict
const verdicts = {};
controls.forEach(c => {
  verdicts[c.verdict] = (verdicts[c.verdict] || 0) + 1;
});
console.log('Verdicts:', verdicts);

// Check for duplicate IDs
const ids = controls.map(c => c.id);
const uniqueIds = new Set(ids);
console.log('Unique IDs:', uniqueIds.size, 'Total IDs:', ids.length);
if (uniqueIds.size !== ids.length) {
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  console.log('Duplicate IDs:', [...new Set(dupes)]);
}

// Check for missing verdicts
const missingVerdict = controls.filter(c => !c.verdict || c.verdict === '');
console.log('Missing verdicts:', missingVerdict.length);
missingVerdict.forEach(c => console.log('  -', c.id));

// Check for missing expected/observed
const missingExpected = controls.filter(c => !c.expected);
console.log('Missing expected:', missingExpected.length);
const missingObserved = controls.filter(c => !c.observed || c.observed === '');
console.log('Missing observed:', missingObserved.length);