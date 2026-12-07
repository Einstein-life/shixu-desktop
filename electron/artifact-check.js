/* Check a saved reference without opening or interpreting its contents. */
const fs=require('node:fs');
const path=require('node:path');
const R=require('../renderer/research-core.js');

async function inspectArtifact(artifact,io=fs.promises,platform=process.platform) {
  const original=String(artifact?.path||''),target=R.target(original);
  const base={checkedAt:new Date().toISOString(),checkedPath:original,sizeBytes:null,modifiedAt:null};
  if(target.kind==='invalid')return {...base,availability:'invalid'};
  if(target.kind==='web')return {...base,availability:'external'};
  if(target.kind==='remote')return {...base,availability:'remote'};
  if(!path.isAbsolute(target.value)||(platform==='win32'&&/^\/(?!\/)/.test(target.value)))return {...base,availability:'unreachable'};
  try {
    await io.access(target.value,fs.constants.R_OK);
    const stat=await io.stat(target.value);
    if(!stat.isFile()&&!stat.isDirectory())return {...base,availability:'unreachable'};
    if(artifact.type==='folder'&&!stat.isDirectory())return {...base,availability:'unreachable'};
    return {...base,availability:'available',sizeBytes:stat.isFile()?stat.size:null,modifiedAt:stat.mtime.toISOString()};
  }catch(error){
    return {...base,availability:['ENOENT','ENOTDIR'].includes(error.code)?'missing':'unreachable'};
  }
}
module.exports={inspectArtifact};
