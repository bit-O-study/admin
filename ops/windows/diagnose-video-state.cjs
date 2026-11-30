// Read-only state-chain diagnostics. Never print credentials or raw worker logs.
const fs=require('node:fs'),crypto=require('node:crypto');
const control='C:/Users/pc/agent-workspace/video-control';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const optional=file=>{try{return read(file);}catch{return {};}};
const alive=pid=>{if(!Number.isInteger(pid)||pid<=0)return false;try{process.kill(pid,0);return true;}catch{return false;}};
async function diagnoseVideoState(){
 const worker=optional(control+'/status.json'),importer=optional(control+'/local-import-status.json'),dispatch=optional(control+'/import-dispatcher-status.json'),release=optional(control+'/integration-release-supervisor-status.json');
 const collector='C:/services/Bit-O/tools/server-control/video-progress.cjs';
 const token=fs.readFileSync('C:/services/Bit-O/tools/server-control/token.txt','utf8').trim();
 const r=await fetch('http://127.0.0.1:4199/status',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(15000)});
 const api=r.ok?await r.json():{};
 const report={checkedAt:new Date().toISOString(),worker:{status:worker.status,pid:worker.pid,alive:alive(worker.pid),updatedAt:worker.updatedAt,completed:worker.completed},importer:{status:importer.status,pid:importer.pid,alive:alive(importer.pid),childAlive:alive(importer.childPid),updatedAt:importer.updatedAt,exitCode:importer.exitCode,sameLease:importer.token===worker.integrationRequest?.token},dispatcher:{action:dispatch.action,error:dispatch.error,updatedAt:dispatch.updatedAt},release:{status:release.status,error:release.error,reason:release.reason,updatedAt:release.updatedAt},collectorHash:crypto.createHash('sha256').update(fs.readFileSync(collector)).digest('hex'),freshCollector:require(collector).videoProgress(),agentHttp:r.status,agentVideo:api.videoProduction};
 for(const id of ['treadmill-running','hanging-windshield-wiper']){try{require(control+'/video-import-release-supervisor.cjs').verifyAcceptance('C:/Users/pc/agent-workspace/health-video',[id]);report[id]={accepted:true};}catch(e){report[id]={accepted:false,error:e.message};}}
 console.log('VIDEO_STATE_CHAIN '+JSON.stringify(report));return report;
}
async function verifyPublicVideo(cookie){
 const base='https://admin.helthssu.co.kr';
 const response=await fetch(base+'/api/admin/server',{headers:{Cookie:cookie},redirect:'manual',signal:AbortSignal.timeout(20000)});
 const snapshot=response.ok?await response.json():{};
 console.log('PUBLIC_VIDEO_API '+JSON.stringify({http:response.status,checkedAt:snapshot.checkedAt,relay:snapshot.relay,video:snapshot.videoProduction,adminSha:snapshot.projects?.find(p=>p.name==='admin')?.sha}));
 require('node:assert/strict').equal(response.status,200,'Public API must respond successfully');
 require('node:assert/strict').equal(snapshot.videoProduction?.available,true,'Public video status must be available');
 require('node:assert/strict').notEqual(snapshot.videoProduction?.state,'unknown','Public API reports unknown');
 let chromium;
 try { ({chromium}=require('C:/Users/pc/agent-workspace/health-video/node_modules/playwright')); }
 catch (error) { if(error.code!=='MODULE_NOT_FOUND')throw error; console.log('PUBLIC_VIDEO_PANEL '+JSON.stringify({verified:false,reason:'Playwright is not installed for this diagnostic host'})); return; }
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{const context=await browser.newContext({viewport:{width:1440,height:1000}});await context.addCookies(cookie.split('; ').map(entry=>{const i=entry.indexOf('=');return {name:entry.slice(0,i),value:entry.slice(i+1),url:base};}));const page=await context.newPage();await page.goto(base+'/admin/server');const bar=page.getByRole('progressbar',{name:'전체 운동 영상 제작 완료율'});await bar.waitFor({timeout:45000});const text=await page.locator('section').filter({has:bar}).innerText();console.log('PUBLIC_VIDEO_PANEL '+JSON.stringify({text,url:page.url()}));await page.screenshot({path:control+'/admin-video-state-diagnostic.png',fullPage:true});require('node:assert/strict').ok(!text.includes('작업 상태 확인 불가'),'Public video panel still reports unknown');require('node:assert/strict').notEqual(snapshot.videoProduction?.state,'unknown','Public API reports unknown');}finally{await browser.close();}
}
module.exports={diagnoseVideoState,verifyPublicVideo};
