import {bundle} from '@remotion/bundler';
import {getCompositions,renderStill,openBrowser} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
process.env.XDG_CONFIG_HOME=process.cwd()+'/work/config';process.env.XDG_CACHE_HOME=process.cwd()+'/work/cache';
mkdirSync('work/gallery',{recursive:true});
const serveUrl=await bundle({entryPoint:'src/index.ts'});
const browser=await openBrowser('chrome',{browserExecutable:process.env.CHROME_PATH||'/usr/bin/chromium'});
try {const comps=await getCompositions(serveUrl,{puppeteerInstance:browser});const composition=comps.find(c=>c.id==='SceneLibrary');
for(const [i,name] of [[2,'hug'],[3,'argument'],[6,'phone'],[8,'anxious'],[9,'sad'],[11,'defense'],[12,'chase'],[13,'repair']]){
 await renderStill({serveUrl,composition,frame:i*90+45,output:`work/gallery/${name}.png`,puppeteerInstance:browser}); console.log(name);
}}finally {await browser.close({silent:true});}
