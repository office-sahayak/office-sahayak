import test from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { findPlotRecords } from '../lib/jagrati-plots.ts';
import { memberFields } from '../lib/jagrati-members.ts';
import { getJagratiMemberData } from '../lib/server/jagrati-member-data.ts';
test('member list searches H, retains duplicates and all 16 columns independently', () => {
 const record = (sourceRow, plot) => { const values = Array(16).fill(''); values[7]=plot; values[5]='131'; return {sourceRow,values}; };
 const rows = [record(2,'131'),record(3,'131'),record(4,'1310'),record(5,'')];
 assert.equal(memberFields.length,16);
 assert.deepEqual(findPlotRecords(rows,'१३१',7).map(r=>r.sourceRow),[2,3]);
 process.env.JAGRATI_MEMBERS_DATA_CHUNKS='1';
 process.env.JAGRATI_MEMBERS_DATA_1=gzipSync(Buffer.from(JSON.stringify({version:1,rows}))).toString('base64');
 assert.deepEqual(getJagratiMemberData().rows,rows);
 process.env.JAGRATI_MEMBERS_DATA_CHUNKS='2';
 assert.equal(getJagratiMemberData(),null);
 delete process.env.JAGRATI_MEMBERS_DATA_CHUNKS;
 delete process.env.JAGRATI_MEMBERS_DATA_1;
});
