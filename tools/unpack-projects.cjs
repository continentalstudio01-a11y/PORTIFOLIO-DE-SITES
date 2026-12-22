const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),os=require('node:os');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'project-bundle');
const parts=fs.readdirSync(dir).filter(n=>/^part-\d{3}$/.test(n)).sort();
if(!parts.length)throw new Error('Project bundle missing');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'continental-projects-')),file=path.join(tmp,'projects.tar.gz');
try{
 fs.writeFileSync(file,Buffer.concat(parts.map(n=>fs.readFileSync(path.join(dir,n)))));
 fs.mkdirSync(path.join(root,'dist'),{recursive:true});cp.execFileSync('tar',['-xzf',file,'-C',path.join(root,'dist')],{stdio:'inherit'});
 console.log('10 complete portfolio projects restored.');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
