(function(root){
  const languages=['English','Spanish','Turkish','German','French','Japanese'];
  const base=[12,9,7,5,6,3];
  const kinds=['Voice-over','Dubbing','Audiobook'];
  function simulate(opts={}){
    const demand=Number(opts.demand??100), supply=Number(opts.supply??100), qa=Number(opts.qa??20), strategy=opts.strategy??'balanced';
    if(!Number.isFinite(demand)||demand<0||!Number.isFinite(supply)||supply<0||!Number.isFinite(qa)||qa<0||qa>100||!['balanced','cost','quality'].includes(strategy)) throw Error('Invalid scenario');
    const jobs=[], workers=[];
    languages.forEach((lang,l)=>{
      for(let i=0;i<Math.round(base[l]*demand/100);i++){
        const kind=kinds[(i+l)%3], hours=[2,4,6][(i+l)%3]+(i%3), deadline=[8,16,24,36][(i+2*l)%4];
        jobs.push({id:`P${l+1}-${String(i+1).padStart(2,'0')}`,lang,kind,hours,deadline,revenue:hours*95,priority:deadline<=16?'Rush':'Standard'});
      }
      for(let i=0;i<Math.round((l<2?3:2)*supply/100);i++) workers.push({id:`F${l+1}-${i+1}`,lang,rate:28+((l*7+i*11)%24),quality:82+((l*3+i*7)%18),capacity:16,used:0});
    });
    jobs.sort((a,b)=>a.deadline-b.deadline||a.hours-b.hours||a.id.localeCompare(b.id));
    const result=jobs.map(job=>{
      const candidates=workers.filter(w=>w.lang===job.lang&&w.capacity-w.used>=job.hours);
      const score=w=>strategy==='cost'?-w.rate:strategy==='quality'?w.quality:(w.quality*0.8-w.rate*0.45-w.used*0.8);
      candidates.sort((a,b)=>score(b)-score(a)||a.used-b.used||a.id.localeCompare(b.id));
      if(!candidates.length)return {...job,worker:null,status:'Unassigned',cost:0,quality:null,finish:null};
      const w=candidates[0];w.used+=job.hours;
      return {...job,worker:w.id,ready:w.used,status:'QC pending',cost:job.hours*w.rate,quality:Math.min(100,w.quality+qa*0.22),finish:null};
    });
    // One reviewer: prioritize earliest deadline among productions ready for review.
    const pending=result.filter(x=>x.worker);let clock=0;
    if(qa>0)while(pending.length){
      const nextReady=Math.min(...pending.map(j=>j.ready));clock=Math.max(clock,nextReady);
      const j=pending.filter(j=>j.ready<=clock).sort((a,b)=>a.deadline-b.deadline||a.hours-b.hours||a.id.localeCompare(b.id))[0];
      pending.splice(pending.indexOf(j),1);const review=j.hours*qa/100;
      if(clock+review>48){j.status='QC backlog';j.quality=null;continue;}
      clock+=review;j.finish=clock;j.cost+=review*32;
      j.status=j.quality<90?'Quality risk':j.finish>j.deadline?'Late':'On time';
    }
    const completed=result.filter(x=>x.status==='On time'||x.status==='Late');
    const assigned=result.filter(x=>x.worker); const onTime=result.filter(x=>x.status==='On time');
    const cost=result.reduce((s,x)=>s+x.cost,0),revenue=completed.reduce((s,x)=>s+x.revenue,0);
    const total=jobs.length;
    const perLanguage=languages.map(lang=>{const list=result.filter(x=>x.lang===lang), ws=workers.filter(x=>x.lang===lang);return {lang,jobs:list.length,assigned:list.filter(x=>x.worker).length,onTime:list.filter(x=>x.status==='On time').length,capacity:ws.reduce((s,x)=>s+x.capacity,0),used:ws.reduce((s,x)=>s+x.used,0)};});
    return {jobs:result,workers,perLanguage,total,assigned:assigned.length,completed:completed.length,onTime:onTime.length,qualityRisk:result.filter(x=>x.status==='Quality risk').length,qcBacklog:result.filter(x=>x.status.startsWith('QC')).length,cost,revenue,margin:revenue-cost,sla:total?onTime.length/total*100:0,utilization:workers.length?workers.reduce((s,x)=>s+x.used,0)/(workers.length*16)*100:0};
  }
  const api={simulate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MarketplaceModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
