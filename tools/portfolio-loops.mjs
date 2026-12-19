// Rebuild the silent film layers. Live HTML supplies text and controls at every size.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {rename,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const run=promisify(execFile),cwd=fileURLToPath(new URL('../dist/media/',import.meta.url));
await mkdir(cwd+'thumbs',{recursive:true});
const shots={
  velo:[.066,.76,.35],forma:[.071,.31,.54],mesa:[.056,.75,.7],odont:[.043,.69,.35],
  casa:[.06,.5,.53],adv:[.05,.68,.4],barber:[.055,.7,.52],mar:[.082,.15,.6],
  solar:[.077,.78,.38],curso:[.044,.66,.43],loft:[.069,.5,.75],pele:[.045,.61,.5]
};
async function film([id,[amt,left,top]]){
 const output='projects/'+id+'.tmp.mp4';
 const z='1+'+amt+'*(1-cos(2*PI*on/192))/2';
 const vf="scale=4320:2430:flags=lanczos,format=yuv444p,zoompan=z='"+z+"':x='(iw-iw/zoom)*"+left+"':y='(ih-ih/zoom)*"+top+"':d=192:s=960x540:fps=24,format=yuv420p";
 await run('ffmpeg',['-hide_banner','-loglevel','error','-y','-filter_threads','1','-i',id+'.webp','-vf',vf,'-an','-c:v','libx264','-threads','2','-preset','fast','-crf','24','-movflags','+faststart',output],{cwd});
 await rename(cwd+output,cwd+'projects/'+id+'.mp4');
 await run('ffmpeg',['-loglevel','error','-y','-i',id+'.webp','-vf','scale=152:86','-quality','78','thumbs/'+id+'.webp'],{cwd});
 console.log(id);
}
const queue=Object.entries(shots);
async function worker(){while(queue.length)await film(queue.shift())}
await Promise.all([worker(),worker(),worker()]);
