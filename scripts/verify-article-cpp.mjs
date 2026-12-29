import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),files=path.join(root,'content/writing/files');
const names=['weighted-range-bit.hpp','weighted-range-xor.hpp','functional-bit-tests.cpp'];
const hash=file=>createHash('sha256').update(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')).digest('hex');
const tempBase=fs.realpathSync(os.tmpdir()),temp=fs.mkdtempSync(path.join(tempBase,'portfolio-writing-'));
try{
 const executable=path.join(temp,process.platform==='win32'?'functional-bit-tests.exe':'functional-bit-tests');
 execFileSync(process.env.CXX||'g++',['-std=c++17','-O2','-Wall','-Wextra','-pedantic',path.join(files,'functional-bit-tests.cpp'),'-o',executable],{stdio:'pipe',windowsHide:true});
 const checks=JSON.parse(execFileSync(executable,[],{encoding:'utf8',windowsHide:true}));
 const result={version:1,standard:'C++17',seed:'0xF311B17',checks,sourceHashes:Object.fromEntries(names.map(name=>[name,hash(path.join(files,name))]))};
 fs.writeFileSync(path.join(root,'content/writing/fenwick-verification.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{
 const target=fs.realpathSync(temp);if(!target.startsWith(tempBase+path.sep)||!path.basename(target).startsWith('portfolio-writing-'))throw Error('Unexpected verification temporary directory');fs.rmSync(target,{recursive:true,force:true});
}
