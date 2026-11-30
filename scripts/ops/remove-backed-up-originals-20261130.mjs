// One-time approved cleanup. Never execute during concurrent CMS edits.
// Node 22+. Uses only CMS admin's local password session and the Storage API.
// No service-role key, SQL writes, wildcard deletes, or credentials in logs.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, lstat, realpath } from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import { homedir } from "node:os";

const BASE = "https://vvkrtkgxplcdgxvzmrgv.supabase.co";
const PUBLIC_KEY = "sb_publishable_qVZgV4ZxqvVU6-6aLq2deQ_efbeRRfj";
const BUCKET = "cms-media";
const MANIFEST_SHA = "e7530399ad3ccc13be64c3ff64ec75f81d04ed75d8f3202057dee74d449248f2";
const EXPECTED = { originals:447, originalBytes:737647552, kept:1475, keptBytes:364975299,
  keptMd5:"74c9c8110108be8eb99297b26c0e7a86", assets:565, mediaMd5:"c1ee96b8d4d7cdea046ac6676a6e9742" };
const safe = /^(?:(?:products|concepts)\/[0-9a-f-]{36}\/[0-9a-f-]{36}|gallery\/[0-9a-f-]{36})\.(?:png|jpe?g|webp|avif)$/i;
const execute=process.argv.slice(2).length===1&&process.argv[2]==="--execute";
if(process.argv.length>2&&!execute) throw Error("Only --execute is supported; no arguments means dry-run.");
let token, deleteRequests=0, confirmedDeleted=0;
const md5 = s=>createHash("md5").update(s).digest("hex");
const sha256 = s=>createHash("sha256").update(s).digest("hex");
const check=(ok,label)=>{if(!ok)throw Error(label);};
const sorted=values=>[...values].sort();
const etag=v=>String(v??"").replace(/^"|"$/g,"").toLowerCase();
async function verifyBackup(root) {
  root=await realpath(root);
  const raw=await readFile(join(root,"backup-manifest.json"));
  check(sha256(raw)===MANIFEST_SHA,"Backup manifest hash mismatch: "+root);
  const m=JSON.parse(raw.toString("utf8"));
  check(m.projectRef==="vvkrtkgxplcdgxvzmrgv"&&m.bucket===BUCKET&&m.expectedCount===447&&m.expectedBytes===737647552,"Wrong backup identity");
  check(Array.isArray(m.files)&&m.files.length===447&&new Set(m.files.map(x=>x.path)).size===447,"Wrong backup count");
  let bytes=0;
  for(const x of m.files) {
    check(safe.test(x.path)&&!x.path.includes(".cmsopt")&&Number.isSafeInteger(x.bytes)&&x.bytes>0&&/^[a-f0-9]{32}$/.test(x.sourceEtag)&&/^[a-f0-9]{64}$/.test(x.sha256),"Invalid backup entry");
    const dest=join(root,...x.path.split("/"));
    const st=await lstat(dest);
    check(st.isFile()&&!st.isSymbolicLink()&&st.size===x.bytes,"Backup file size/type mismatch: "+x.path);
    const a=createHash("md5"), b=createHash("sha256");
    for await(const chunk of createReadStream(dest)){a.update(chunk);b.update(chunk);}
    check(a.digest("hex")===x.sourceEtag&&b.digest("hex")===x.sha256,"Backup hash mismatch: "+x.path);
    bytes+=st.size;
  }
  check(bytes===EXPECTED.originalBytes,"Backup total byte mismatch");
  return {root,files:m.files};
}
async function api(path,{method="GET",body,auth=true}={}) {
  const headers={apikey:PUBLIC_KEY};
  if(auth) {check(token,"No admin session");headers.Authorization="Bearer "+token;}
  if(body!==undefined)headers["Content-Type"]="application/json";
  const r=await fetch(BASE+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:"error",signal:AbortSignal.timeout(60000)});
  if(!r.ok) {await r.body?.cancel();throw Error(method+" "+path.split("?")[0]+" HTTP "+r.status);}
  const text=await r.text();
  return text?JSON.parse(text):null;
}
async function listFolder(prefix) {
  const result=[];
  for(let offset=0;;offset+=100){
    const page=await api("/storage/v1/object/list/"+BUCKET,{method:"POST",body:{prefix,limit:100,offset,sortBy:{column:"name",order:"asc"}}});
    check(Array.isArray(page)&&page.length<=100,"Invalid Storage list response");
    result.push(...page);
    if(page.length<100)break;
    check(offset<10000,"Storage pagination limit exceeded");
  }
  return result;
}
async function inventory() {
  const result=new Map(), dirs=[""], visited=new Set();
  while(dirs.length){
    const dir=dirs.shift();
    check(!visited.has(dir)&&visited.size<1000,"Unexpected directory structure");
    visited.add(dir);
    for(const item of await listFolder(dir)){
      check(typeof item.name==="string"&&item.name.length>0&&!item.name.includes("/")&&![".",".."].includes(item.name),"Invalid Storage list item");
      const path=dir?dir+"/"+item.name:item.name;
      if(!item.id&&item.metadata==null){dirs.push(path);continue;}
      const bytes=Number(item.metadata?.size), tag=etag(item.metadata?.eTag);
      check(!!item.id&&Number.isSafeInteger(bytes)&&bytes>=0&&/^[a-f0-9]{32}$/.test(tag)&&!result.has(path),"Invalid or duplicate object metadata: "+path);
      result.set(path,{bytes,etag:tag});
    }
  }
  return result;
}
async function assets() {
  const list=[];
  for(let offset=0;;offset+=100){
    const page=await api("/rest/v1/media_assets?select=id,storage_path&order=id.asc&limit=100&offset="+offset);
    check(Array.isArray(page)&&page.length<=100,"Invalid media_assets response");
    list.push(...page);
    if(page.length<100)break;
    check(offset<10000,"Media pagination limit exceeded");
  }
  check(list.length===EXPECTED.assets&&new Set(list.map(x=>x.id)).size===EXPECTED.assets,"Media asset count changed");
  check(md5(sorted(list.map(x=>x.id+"|"+x.storage_path)).join("\n"))===EXPECTED.mediaMd5,"Media asset paths/IDs changed");
  return new Set(list.map(x=>x.storage_path));
}
function assertKept(all, approved) {
  const entries=[...all].filter(([path])=>!approved.has(path));
  check(entries.length===EXPECTED.kept,"Kept object count mismatch");
  check(entries.reduce((n,[,x])=>n+x.bytes,0)===EXPECTED.keptBytes,"Kept byte count mismatch");
  check(md5(sorted(entries.map(([path,x])=>path+"|"+x.bytes+"|"+x.etag)).join("\n"))===EXPECTED.keptMd5,"Kept object metadata mismatch");
}
function assertTarget(obj,x) {
  check(obj&&obj.bytes===x.bytes&&obj.etag===x.sourceEtag,"Original object missing or changed: "+x.path);
}
async function currentFolderMap(dir){
  return new Map((await listFolder(dir)).filter(x=>x.id&&x.metadata).map(x=>[dir+"/"+x.name,{bytes:Number(x.metadata.size),etag:etag(x.metadata.eTag)}]));
}
async function main(){
  check(process.env.OneDrive,"OneDrive environment variable unavailable");
  console.log("MODE="+(execute?"APPROVED_DELETE":"DRY_RUN"));
  const first=await verifyBackup(join(homedir(),"Documents","Beymert-Backup","cms-originals-20261130"));
  const second=await verifyBackup(join(process.env.OneDrive,"Beymert-Backup","cms-originals-20261130"));
  check(first.root.toLowerCase()!==second.root.toLowerCase(),"Backup roots are identical");
  console.log("TWO_BACKUPS=PASS");
  const approved=new Map(first.files.map(x=>[x.path,x]));
  let input="";
  for await(const chunk of process.stdin)input+=chunk.toString();
  let credentials=JSON.parse(input.replace(/^\uFEFF/,""));
  input="";
  check(typeof credentials.email==="string"&&credentials.email.length>0&&typeof credentials.password==="string"&&credentials.password.length>0,"Local CMS credentials missing");
  const session=await api("/auth/v1/token?grant_type=password",{method:"POST",auth:false,body:{email:credentials.email,password:credentials.password}});
  credentials.password="";credentials=null;
  token=session.access_token;
  check(typeof token==="string"&&typeof session.user?.id==="string","Login failed");
  const member=await api("/rest/v1/cms_admins?select=user_id&user_id=eq."+encodeURIComponent(session.user.id));
  check(Array.isArray(member)&&member.length===1&&member[0].user_id===session.user.id,"CMS admin membership not verified");
  console.log("CMS_ADMIN=PASS");
  const refs=await assets(), before=await inventory();
  check(before.size===EXPECTED.originals+EXPECTED.kept,"Initial total object count changed; stop for fresh review");
  assertKept(before,approved);
  for(const x of first.files){check(!refs.has(x.path),"Original now referenced: "+x.path);assertTarget(before.get(x.path),x);}
  console.log("PREFLIGHT=PASS");
  console.log("APPROVED_ORIGINALS="+approved.size);
  console.log("PRESERVED_OBJECTS="+EXPECTED.kept);
  if(!execute){console.log("DELETE_REQUESTS=0");console.log("CLEANUP_STATUS=DRY_RUN_PASS");return;}
  // Every batch independently rechecks all active media IDs/paths plus exact source metadata.
  for(let offset=0;offset<first.files.length;offset+=25){
    const batch=first.files.slice(offset,offset+25);
    const liveRefs=await assets(), dirs=sorted(new Set(batch.map(x=>x.path.split("/").slice(0,-1).join("/"))));
    const current=new Map();
    for(const dir of dirs)for(const [path,item] of await currentFolderMap(dir))current.set(path,item);
    for(const x of batch){check(!liveRefs.has(x.path),"Original now referenced: "+x.path);assertTarget(current.get(x.path),x);}
    deleteRequests++;
    const removed=await api("/storage/v1/object/"+BUCKET,{method:"DELETE",body:{prefixes:batch.map(x=>x.path)}});
    check(Array.isArray(removed)&&removed.length===batch.length,"Unexpected deletion response count; stop and reconcile remotely");
    const after=new Map();
    for(const dir of dirs)for(const [path,item] of await currentFolderMap(dir))after.set(path,item);
    for(const x of batch)check(!after.has(x.path),"Original still present after delete: "+x.path);
    confirmedDeleted+=batch.length;
    console.log("DELETED_VERIFIED="+confirmedDeleted+"/"+EXPECTED.originals);
  }
  await assets();
  const final=await inventory();
  check(final.size===EXPECTED.kept,"Final object count mismatch");
  for(const path of approved.keys())check(!final.has(path),"Approved original still present: "+path);
  assertKept(final,approved);
  console.log("FINAL_MEDIA_ASSETS="+EXPECTED.assets);
  console.log("FINAL_STORAGE_OBJECTS="+final.size);
  console.log("FINAL_STORAGE_BYTES="+EXPECTED.keptBytes);
  console.log("PRESERVED_OBJECTS_UNCHANGED=PASS");
  console.log("DELETE_REQUESTS="+deleteRequests);
  console.log("CLEANUP_STATUS=PASS");
}
try {await main();}
catch(e){console.error("CLEANUP_STATUS=FAIL");console.error("DELETE_REQUESTS="+deleteRequests);console.error("CONFIRMED_DELETED="+confirmedDeleted);console.error(e.message);process.exitCode=1;}
finally{if(token){try{await api("/auth/v1/logout?scope=local",{method:"POST"});}catch{console.error("LOCAL_SESSION_LOGOUT_UNCONFIRMED");}token=undefined;}}
