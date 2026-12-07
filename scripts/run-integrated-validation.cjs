const {spawn}=require('node:child_process'),path=require('node:path');
const root=path.resolve(__dirname,'..'),env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const child=spawn(path.join(root,'node_modules','electron','dist',process.platform==='win32'?'electron.exe':'electron'),[path.join(__dirname,'validate-integrated.cjs')],{cwd:root,env,stdio:'inherit',windowsHide:true});
child.on('error',error=>{console.error(error.message);process.exitCode=1;});child.on('close',code=>{process.exitCode=code??1;});
