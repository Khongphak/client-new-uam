const fs=require('fs');
exports.mk=(OUT)=>{ fs.mkdirSync(OUT,{recursive:true}); const results=[];
 const rec=(build,vp,tc,step,expected,actual,pass,shot)=>{results.push({build,vp,tc,step,expected,actual,pass,shot:shot||null});console.log(pass?'PASS':'FAIL',build,vp,tc,step,'=>',String(actual).slice(0,200));};
 const shot=async(p,name)=>{await p.screenshot({path:`${OUT}/${name}.png`});return `${name}.png`;};
 const save=()=>fs.writeFileSync(`${OUT}/results.json`,JSON.stringify(results,null,1));
 return {rec,shot,save,results};};
exports.rel=(p)=>new URL(p.url()).pathname+new URL(p.url()).search+new URL(p.url()).hash;
