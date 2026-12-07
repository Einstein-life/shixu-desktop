const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),profile=path.join(root,'.build','integrated-preview');
fs.mkdirSync(profile,{recursive:true});
const env={...process.env,SHIXU_DATA_DIR:profile};delete env.ELECTRON_RUN_AS_NODE;
console.log('Opening an isolated Shixu preview. Your installed application records are not used.');
console.log('Projects > Load integrated example opens the editable English demonstration.');
const child=spawn(process.execPath,[path.join(__dirname,'start.cjs')],{cwd:root,env,stdio:'inherit',windowsHide:true});
child.on('error',error=>{console.error(error.message);process.exitCode=1;});
child.on('close',code=>{process.exitCode=code??1;});
