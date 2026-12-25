// node scenes.js list.json   draws the still-life pictures strip by strip into out/r, picking up where it stopped
const {launch}=require('./cdp'),fs=require('fs'),path=require('path');
(async()=>{const J=JSON.parse(fs.readFileSync(process.argv[2])),S=[];for(const j of J){const n=Math.ceil(j.w/320);for(let k=0;k<n;k++)S.push({...j,ox:k*320,w:Math.min(320,j.w-k*320),out:`${j.out}.${k}.png`})}
let b,p;const open=async()=>{b=await launch(['--disable-gpu-watchdog','--use-angle=vulkan']);p=await b.page({w:300,h:200});await p.goto('file:///'+__dirname.replace(/\\/g,'/')+'/index.html',300)};await open();
for(const j of S){const f=path.join(__dirname,'out/r',j.out);if(fs.existsSync(f))continue;for(let a=0;a<4;a++){const t=Date.now();try{const d=await Promise.race([p.eval(`morning(${JSON.stringify(j)})`),new Promise((_,r)=>setTimeout(()=>r(Error('slow')),240000))]);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log(j.out,((Date.now()-t)/1000).toFixed(1)+'s');break}catch(e){console.log(j.out,'retry',e.message.slice(0,300));try{await b.close()}catch(e){}await open()}}}
await b.close();process.exit()})();
