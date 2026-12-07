const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {inspectArtifact}=require('../electron/artifact-check.js');

test('saved local reference checks report file metadata without interpreting content',async()=>{
  const saved=path.resolve(__dirname,'../package.json');
  const result=await inspectArtifact({path:saved,type:'file'});
  assert.equal(result.availability,'available');assert.ok(result.sizeBytes>0);assert.ok(result.modifiedAt);assert.equal(result.checkedPath,saved);
  const missing=await inspectArtifact({path:path.join(__dirname,'nonexistent-fixture-report.pdf')});
  assert.equal(missing.availability,'missing');assert.equal(missing.sizeBytes,null);
});
test('web and cluster references are explicitly unverified and never fetched',async()=>{
  const io={access:()=>{throw new Error('must not access remote references');}};
  for(const [value,expected] of [['https://example.org/report','external'],['user@cluster:/project/result','remote'],['javascript:alert(1)','invalid']]) {
    const result=await inspectArtifact({path:value},io);assert.equal(result.availability,expected);assert.equal(result.sizeBytes,null);
  }
});
test('permissions, path platform and object type failures do not claim a file is missing or valid',async()=>{
  const saved=path.resolve(__dirname,'report.pdf');
  const denied={access:async()=>{throw Object.assign(new Error('denied'),{code:'EACCES'});}};
  assert.equal((await inspectArtifact({path:saved},denied)).availability,'unreachable');
  assert.equal((await inspectArtifact({path:'/remote/linux/report.tsv'},{},'win32')).availability,'unreachable');
  assert.equal((await inspectArtifact({path:path.resolve(__dirname,'../package.json'),type:'folder'})).availability,'unreachable');
});
