"use strict";
importScripts("structural-engine.js","research-engine.js");
self.onmessage=({data:m})=>{try{const g=SG_GEOMETRY[m.model];if(!g)throw Error("Unknown model");let result;if(m.type==="modal")result=modalModel(g,m.indices,6);else if(m.type==="sensitivity")result=sensitivity(g,m.indices,m.group,m.step);else if(m.type==="optimize")result=optimizeBrowser(g,m.config,p=>self.postMessage({kind:"progress",...p}));else throw Error("Unknown task");self.postMessage({kind:"done",result})}catch(e){self.postMessage({kind:"error",message:String(e.message||e)})}};
