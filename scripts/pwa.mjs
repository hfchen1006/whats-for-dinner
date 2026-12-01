import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';

// Generate a versioned, scope-isolated, static-only service worker after Vite writes dist.
export async function generateServiceWorker(outDir, templatePath=new URL('./sw-template.js',import.meta.url)) {
  const root = resolve(outDir);
  async function walk(dir) {
    const entries = await readdir(dir,{withFileTypes:true});
    const files=[];
    for(const entry of entries){
      const path=join(dir,entry.name);
      if(entry.isDirectory()) files.push(...await walk(path));
      else if(entry.isFile() && path!==join(root,'sw.js')) files.push(path);
      else if(!entry.isFile()) throw new Error('Unexpected non-regular build entry');
    }
    return files;
  }
  const files=(await walk(root)).map(path=>relative(root,path).split(sep).join('/')).sort();
  for(const required of ['index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/favicon.svg','icons/icon-180.png']) {
    if(!files.includes(required)) throw new Error(`Missing PWA asset: ${required}`);
  }
  // Permit only expected static files; never include a backup or arbitrary file from dist.
  for(const f of files) if(!/^(?:index\.html|manifest\.webmanifest|icons\/[\w.-]+\.(?:svg|png)|assets\/[\w.-]+\.(?:js|css))$/.test(f)) throw new Error(`Unexpected deployment asset: ${f}`);
  const template=await readFile(templatePath,'utf8');
  const hash=createHash('sha256').update(template);
  for(const f of files){hash.update(f+'\0');hash.update(await readFile(join(root,f)));}
  const version=hash.digest('hex').slice(0,24);
  const source=`const BUILD = ${JSON.stringify(version)};\nconst FILES = ${JSON.stringify(files)};\n${template}`;
  await writeFile(join(root,'sw.js'),source);
  return {version,files};
}
export function pwaPlugin(){let outDir,templatePath;return {name:'dinner-pwa',apply:'build',configResolved(config){outDir=resolve(config.root,config.build.outDir);templatePath=resolve(config.root,'scripts/sw-template.js')},async closeBundle(){await generateServiceWorker(outDir,templatePath)}};}
