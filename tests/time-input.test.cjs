const test=require('node:test');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const Time=require('../renderer/time-input.js');

test('opening and saving a legacy timestamp retains its seconds and original offset',()=>{
  const original='2026-12-04T14:30:45.123+08:00',local=Time.toLocal(original);
  assert.equal(Time.read({value:local,dataset:{timeInitial:local,timeOriginal:original}}),original);
  assert.equal(Time.read({value:'',dataset:{timeInitial:''}}),null);
  const absent={value:'',dataset:{timeInitial:''}};
  assert.equal(Time.read(absent,undefined),undefined);
});

test('an explicitly cleared time stays empty instead of becoming the current time',()=>{
  assert.equal(Time.read({value:'',dataset:{timeInitial:'2026-12-04T14:30',timeEdited:'true'}},'2026-12-04T06:30:00Z'),null);
  assert.equal(Time.toStored(''),null);
});

test('local editing stores the selected instant in Shanghai, UTC and New York',()=>{
  for(const [zone,display,stored] of [
    ['Asia/Shanghai','2026-12-04T14:30','2026-12-04T06:30:00.000Z'],
    ['UTC','2026-12-04T06:30','2026-12-04T14:30:00.000Z'],
    ['America/New_York','2026-12-04T01:30','2026-12-04T19:30:00.000Z']
  ]){
    const result=JSON.parse(execFileSync(process.execPath,['-e',`const t=require('./renderer/time-input.js');console.log(JSON.stringify([t.toLocal('2026-12-04T06:30:45.123Z'),t.toStored('2026-12-04T14:30')]))`],{cwd:require('node:path').resolve(__dirname,'..'),env:{...process.env,TZ:zone},encoding:'utf8'}));
    assert.deepEqual(result,[display,stored],zone);
  }
});

test('local display handles daylight saving changes without shifting dates',()=>{
  const result=JSON.parse(execFileSync(process.execPath,['-e',`const t=require('./renderer/time-input.js');console.log(JSON.stringify([t.toLocal('2026-03-08T06:30:00Z'),t.toLocal('2026-03-08T07:30:00Z')]))`],{cwd:require('node:path').resolve(__dirname,'..'),env:{...process.env,TZ:'America/New_York'},encoding:'utf8'}));
  assert.deepEqual(result,['2026-03-08T01:30','2026-03-08T03:30']);
});

test('invalid imported display values remain empty and invalid edits are rejected',()=>{
  assert.equal(Time.toLocal('not a date'),'');
  assert.throws(()=>Time.toStored('not a date'));
  assert.throws(()=>Time.read({value:'',dataset:{timeInitial:''},validity:{badInput:true}}),'an incomplete edit must not silently clear a saved time');
});
