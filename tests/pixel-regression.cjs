/* Run: node tests/pixel-regression.cjs [path/to/index.html] */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const candidate=process.argv[2] || path.join(__dirname,'..','index.html');
const html=fs.readFileSync(candidate,'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const chunk=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b));
const ctx={Uint8ClampedArray,Float32Array,Math,ImageData:class{constructor(data,width,height){Object.assign(this,{data,width,height})}}};
vm.createContext(ctx);
vm.runInContext("const clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;"+chunk('const groups=','let state=')+chunk('const presets=','const readStore=')+"const getPreset=name=>presets.find(p=>p.name===name);"+chunk('const lum=','function queue()')+";this.process=process;this.initial=initial;this.defs=defs;this.presets=presets;this.applyStack=applyStack;",ctx);
let checks=0;
const pass=(condition,message)=>{assert(condition,message);checks++};
const dims=[[1,1],[2,3],[16,12],[23,5]];
for(const [width,height] of dims){
  const d=new Uint8ClampedArray(width*height*4);
  for(let i=0;i<d.length;i+=4){const j=i/4;d[i]=(j*31+53)%256;d[i+1]=(j*71+118)%256;d[i+2]=(j*17+203)%256;d[i+3]=(j*13+53)%256;}
  const img=new ctx.ImageData(d,width,height);
  const neutral=ctx.applyStack(img,ctx.initial());pass(neutral.data.every((v,i)=>v===d[i]),'neutral should be exact');
  const allKeys=new Set(ctx.defs.map(d=>d[0]));const names=new Set();
  for(const p of ctx.presets){pass(!names.has(p.name),'duplicate '+p.name);names.add(p.name);
    for(const k of Object.keys(p.values))pass(allKeys.has(k),'unknown preset key '+k);
    for(const amount of [0,1,25,50,100]){
      const st=ctx.initial();st.layers=[{name:p.name,amount}];const out=ctx.applyStack(img,st);
      pass(out.width===width&&out.height===height,'output dimensions '+p.name);
      pass(out.data.every((v,i)=>i%4!==3||v===d[i]),'alpha '+p.name);
      if(amount===0||p.name==='Clean')pass(out.data.every((v,i)=>v===d[i]),'zero or clean must be exact');
      pass(img.data.every((v,i)=>v===d[i]),'input material unexpectedly mutated');
    }
  }
  for(const [key,label,min,max] of ctx.defs){if(key.startsWith('crop'))continue;for(const value of [min,max]){const st=ctx.initial();st[key]=value;const out=ctx.applyStack(img,st);pass(out.data.every((v,i)=>i%4!==3||v===d[i]),'slider alpha '+key);pass(out.width===width&&out.height===height,'slider dimensions '+key)}}
}
const data=new Uint8ClampedArray([70,110,150,255,100,100,100,255,150,200,240,255,40,50,60,255]);
const im=new ctx.ImageData(data,2,2);
const s=ctx.initial();s.layers=[{name:'1950s Soft Print',amount:100},{name:'Golden Hour',amount:100}];
const a=ctx.applyStack(im,s).data.join(',');s.layers.reverse();const b=ctx.applyStack(im,s).data.join(',');pass(a!==b,'stacking must preserve order');
s.layers=[];s.exposure=2;pass(ctx.applyStack(im,s).data[4]>100,'exposure should brighten');s.exposure=-2;pass(ctx.applyStack(im,s).data[4]<100,'negative exposure should darken');
console.log('PASS '+checks+' pixel assertions; '+ctx.presets.length+' presets, 40 sliders, 4 image dimensions and 5 intensity levels.');
