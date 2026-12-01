/* SG-DLS Studio 3.0 numerical research extension; independent browser implementation. */
const zeroMatrix=n=>Array.from({length:n},()=>new Float64Array(n));
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const matvec=(A,x)=>A.map(r=>dot(r,x));
function modalModel(g,idx,count=6){
 const fixed=new Set(g.supports.flatMap(i=>[3*i-3,3*i-2,3*i-1])),free=Array.from({length:g.nodes.length*3},(_,i)=>i).filter(i=>!fixed.has(i)),map=new Map(free.map((d,i)=>[d,i])),n=free.length,K=zeroMatrix(n),M=zeroMatrix(n);
 g.edges.forEach(([i,j],e)=>{const d=g.nodes[j-1].map((v,k)=>v-g.nodes[i-1][k]),len=Math.hypot(...d),a=g.catalog[idx[g.groups[e]-1]-1],v=d.map(x=>x/len),b=[...v.map(x=>-x),...v],ids=[3*i-3,3*i-2,3*i-1,3*j-3,3*j-2,3*j-1].map(x=>map.get(x)),k=g.E*a/len,m=g.rho*a*len/386.088582677165/6;if(!(a>0))throw Error("Area");for(let p=0;p<6;p++)for(let q=0;q<6;q++){if(ids[p]===undefined||ids[q]===undefined)continue;K[ids[p]][ids[q]]+=k*b[p]*b[q];if(p%3===q%3)M[ids[p]][ids[q]]+=m*(Math.floor(p/3)===Math.floor(q/3)?2:1)}});
 free.forEach((d,i)=>{const node=Math.floor(d/3)+1,kg=g.nodes.length===20?(node>=17?2270:0):node===1?3000:node<=13?500:node<=37?100:0;M[i][i]+=kg*2.20462262184878/386.088582677165});
 const L=zeroMatrix(n);for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=M[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){if(!(s>0))throw Error("Mass matrix not SPD");L[i][j]=Math.sqrt(s)}else L[i][j]=s/L[j][j]}
 // B=L^-1 K L^-T, symmetric standard eigenproblem.
 const X=zeroMatrix(n),B=zeroMatrix(n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=K[i][j];for(let k=0;k<i;k++)s-=L[i][k]*X[k][j];X[i][j]=s/L[i][i]}
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){let s=X[i][j];for(let k=0;k<j;k++)s-=L[j][k]*B[i][k];B[i][j]=s/L[j][j]}
 for(let i=0;i<n;i++)for(let j=0;j<i;j++)B[i][j]=B[j][i]=(B[i][j]+B[j][i])/2;
 const V=zeroMatrix(n);for(let i=0;i<n;i++)V[i][i]=1;
 const scale=Math.max(...B.map((r,i)=>Math.abs(r[i])));let converged=false,sweeps=0;
 for(;sweeps<45;sweeps++){let max=0;for(let p=0;p<n-1;p++)for(let q=p+1;q<n;q++){const z=B[p][q];max=Math.max(max,Math.abs(z));if(Math.abs(z)<scale*1e-13)continue;const tau=(B[q][q]-B[p][p])/(2*z),t=(tau>=0?1:-1)/(Math.abs(tau)+Math.hypot(1,tau)),c=1/Math.hypot(1,t),s=t*c;B[p][p]-=t*z;B[q][q]+=t*z;B[p][q]=B[q][p]=0;for(let k=0;k<n;k++){if(k!==p&&k!==q){const u=B[k][p],v=B[k][q];B[k][p]=B[p][k]=c*u-s*v;B[k][q]=B[q][k]=s*u+c*v}const u=V[k][p],v=V[k][q];V[k][p]=c*u-s*v;V[k][q]=s*u+c*v}}if(max<scale*1e-11){converged=true;break}}
 if(!converged)throw Error("Modal eigensolver not converged");
 const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>B[a][a]-B[b][b]);if(B[order[0]][order[0]]<=0)throw Error("Non-positive eigenvalue");
 const modes=order.slice(0,Math.min(count,n)).map(j=>{const lambda=B[j][j],phi=new Float64Array(n);for(let i=n-1;i>=0;i--){let s=V[i][j];for(let k=i+1;k<n;k++)s-=L[k][i]*phi[k];phi[i]=s/L[i][i]}const kp=matvec(K,phi),mp=matvec(M,phi),norm=Math.sqrt(dot(phi,mp)),r=Math.hypot(...kp.map((v,i)=>v-lambda*mp[i]))/(Math.hypot(...kp)+Math.abs(lambda)*Math.hypot(...mp));if(!Number.isFinite(r)||r>1e-5)throw Error("Eigen residual "+r);const shape=Array(g.nodes.length*3).fill(0);free.forEach((d,i)=>shape[d]=phi[i]/norm);return {lambda,hz:Math.sqrt(lambda)/(2*Math.PI),shape,residual:r,massNorm:norm}});
 return {modes,sweeps,freeDofs:n};
}
function evaluateDesign(g,idx){
 const staticCases=Array.from({length:g.loadCases},(_,i)=>analyzeModel(g,idx,i+1)),modal=modalModel(g,idx,g.frequency.length),stress=Math.max(...staticCases.map(s=>s.maxRatio)),disp=Math.max(...staticCases.map(s=>s.maxDisplacement))/g.delta,frequency=Math.max(...g.frequency.map((f,i)=>f/modal.modes[i].hz)),maxG=Math.max(stress,disp,frequency)-1;
 return {indices:[...idx],weight:staticCases[0].weight,stress,disp,frequency,maxG,feasible:maxG<=1e-6,hz:modal.modes.map(m=>m.hz),modalResidual:Math.max(...modal.modes.map(m=>m.residual))};
}
function better(a,b){if(!b)return true;if(a.feasible!==b.feasible)return a.feasible;return a.feasible?a.weight<b.weight-1e-9:a.maxG<b.maxG-1e-12||(Math.abs(a.maxG-b.maxG)<=1e-12&&a.weight<b.weight)}
function sensitivity(g,idx,q,h=.001){
 const areas=idx.map(i=>g.catalog[i-1]),base=evaluateDesign(g,idx),am=[...areas],ap=[...areas],delta=areas[q]*h;am[q]-=delta;ap[q]+=delta;const identity=areas.map((_,i)=>i+1),minus=evaluateDesign({...g,catalog:am},identity),plus=evaluateDesign({...g,catalog:ap},identity);
 const fields=["weight","stress","disp","frequency","maxG"];return {group:q+1,area:areas[q],delta,derivatives:Object.fromEntries(fields.map(k=>[k,(plus[k]-minus[k])/(2*delta)])),frequencyDerivatives:base.hz.map((v,i)=>({hz:v,backward:(v-minus.hz[i])/delta,forward:(plus.hz[i]-v)/delta})),note:"Continuous area perturbation, not catalog step; sorted frequencies, no mode tracking; repeated modes and max constraints may be nonsmooth."};
}
function seeded(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function optimizeBrowser(g,config,progress=()=>{}){
 const {method,seed,budget,population}=config;if(!["PSO","DE","FF-DLS"].includes(method)||!Number.isInteger(budget)||budget<8||budget>200||!Number.isInteger(population)||population<4||population>Math.min(20,budget)||!Number.isInteger(seed))throw Error("Invalid settings");
 const rng=seeded(seed),d=Math.max(...g.groups),n=g.catalog.length,clamp=x=>Math.max(1,Math.min(n,Math.round(x))),pop=[],history=[];let calls=0,best=null;const start=Date.now();
 function run(x){const a=evaluateDesign(g,x.map(clamp));calls++;if(better(a,best))best=a;history.push({fe:calls,weight:best.feasible?best.weight:null,violation:Math.max(0,best.maxG),bestFeasible:best.feasible});progress({calls,budget,best,history:history.slice(-1)});return a}
 for(let i=0;i<population;i++){const x=Array.from({length:d},()=>i===0?Math.floor((n+1)/2):1+Math.floor(rng()*n)),a=run(x);pop.push({x:a.indices,v:Array(d).fill(0),a,p:a})}
 while(calls<budget){for(let i=0;i<pop.length&&calls<budget;i++){const z=pop[i];let x;if(method==="PSO"){z.v=z.v.map((v,j)=>.65*v+1.5*rng()*(z.p.indices[j]-z.x[j])+1.5*rng()*(best.indices[j]-z.x[j]));x=z.x.map((v,j)=>clamp(v+z.v[j]));const a=run(x);z.x=a.indices;z.a=a;if(better(a,z.p))z.p=a}else if(method==="DE"){const ids=Array.from({length:pop.length},(_,k)=>k).filter(k=>k!==i);for(let j=ids.length-1;j>0;j--){const k=Math.floor(rng()*(j+1));[ids[j],ids[k]]=[ids[k],ids[j]]}const [a,b,c]=ids.map(k=>pop[k].x),forced=Math.floor(rng()*d);x=z.x.map((v,j)=>j===forced||rng()<.9?clamp(a[j]+.7*(b[j]-c[j])):v);const trial=run(x);if(better(trial,z.a)){z.x=trial.indices;z.a=trial}}else{ // explicitly an independent feasibility-first discrete local-search baseline
 x=[...best.indices];const j=Math.floor(rng()*d);x[j]=clamp(x[j]+(best.feasible?-1:1));if(x[j]===best.indices[j]||rng()<.15)x[j]=1+Math.floor(rng()*n);run(x)}
 }}
 return {config,best,history,calls,elapsedMs:Date.now()-start,implementation:"SG-DLS Studio browser experimental baselines v3; not the original MATLAB BMPOA/SG-DLS algorithm"};
}
function wilcoxonExact(diffs,tol=1e-8){
 const v=diffs.filter(Number.isFinite).filter(x=>Math.abs(x)>tol).map(x=>({x,a:Math.abs(x)})).sort((a,b)=>a.a-b.a),n=v.length;if(n>20)throw Error("Exact enumeration capped at 20 nonzero pairs");if(!n)return {n:0,zeros:diffs.length,Wplus:0,Wminus:0,p:1,r:0};for(let i=0;i<n;){let j=i+1;while(j<n&&Math.abs(v[j].a-v[i].a)<=tol)j++;const rank=(i+1+j)/2;for(let k=i;k<j;k++)v[k].rank=rank;i=j}
 const total=v.reduce((s,x)=>s+x.rank,0),wp=v.reduce((s,x)=>s+(x.x>0?x.rank:0),0),observed=Math.abs(2*wp-total);let extreme=0;for(let mask=0;mask<2**n;mask++){let sum=0;for(let i=0;i<n;i++)if(mask&(1<<i))sum+=v[i].rank;if(Math.abs(2*sum-total)>=observed-1e-12)extreme++}return {n,zeros:diffs.length-n,Wplus:wp,Wminus:total-wp,p:extreme/2**n,r:(2*wp-total)/total};
}
