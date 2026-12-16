import test from 'node:test';
import assert from 'node:assert/strict';
import {chartQuery,chartRowMatches} from './guild-chart-filter.ts';
import {prefixes1979,modelSpecific1965} from '../data/guild-serial-data.ts';

const rows=[...modelSpecific1965.rows,...prefixes1979.rows];

test('an empty query keeps every row',()=>{assert.ok(rows.every(r=>chartRowMatches(r,'')))});
test('a model name or prefix is searched as typed',()=>{
 assert.deepEqual(chartQuery('f50',rows),{q:'F50',fallback:''});
 assert.deepEqual(chartQuery(' DD ',rows),{q:'DD',fallback:''});
});
test('a two-letter prefix ignores the same letters inside a model name',()=>{
 assert.equal(chartRowMatches(['NIGHTBIRD DX','LC000015'],'DD'),false);
 assert.equal(chartRowMatches(['D50','DD100212'],'DD'),true);
 assert.equal(chartRowMatches(['STARFIRE II','N/A'],'ST'),true);
});
test('a printed serial is searched as typed',()=>{assert.deepEqual(chartQuery('DD100944',rows),{q:'DD100944',fallback:''})});
test('a serial between two printed numbers falls back to its prefix',()=>{
 const query=chartQuery('DD-100500',rows);
 assert.deepEqual(query,{q:'DD',fallback:'DD100500'});
 assert.ok(prefixes1979.rows.some(r=>r[0]==='D50'&&chartRowMatches(r,query.q)));
});
test('a short model-like entry never falls back to a bare letter',()=>{assert.equal(chartQuery('D44',rows).fallback,'')});
