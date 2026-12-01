// Operator-only cleanup. Node.js 22+. Default: preflight, no deletes.
// Requires the two previously verified backups and existing CMS admin login.
import {readFile,realpath} from "node:fs/promises";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {join,resolve,dirname} from "node:path";
import {homedir} from "node:os";
import {fileURLToPath} from "node:url";
import {parseArgs} from "node:util";
const url="https://vvkrtkgxplcdgxvzmrgv.supabase.co";
const publicKey="sb_publishable_qVZgV4ZxqvVU6-6aLq2deQ_efbeRRfj";
const manifestHash="e7530399ad3ccc13be64c3ff64ec75f81d04ed75d8f3202057dee74d449248f2";
const {values}=parseArgs({options:{execute:{type:"boolean"}},strict:true,allowPositionals:false});
const execute=values.execute===true;
const originalDir=join(homedir(),"Documents","Beymert-Backup","cms-originals-20261130");
const secondDir=join(process.env.OneDrive??"", "Beymert-Backup","cms-originals-20261130");
const backupScript=join(dirname(fileURLToPath(import.meta.url)),"backup-beymert-originals-20261130.mjs");
let token,removed=0;
const ensure=(ok,message)=>{if(!ok)throw Error(message)};
async function request(path,{method="GET",body,auth=true}={}) {
  const headers={apikey:publicKey,"Content-Type":"application/json"};
  if(auth&&token)headers.Authorization="Bearer "+token;
  const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:"error",signal:AbortSignal.timeout(60000)});
  if(!r.ok)throw Error(method+" "+path.split("?")[0]+" HTTP "+r.status);
  return await r.json();
}
async function listRows(table,select,filter="") {
  const all=[];
  for(let offset=0;offset<100000;offset+=200){
    const rows=await request("/rest/v1/"+table+"?select="+select+"&order=id.asc&limit=200&offset="+offset+filter);
    ensure(Array.isArray(rows),"Invalid table response");
    all.push(...rows);
    if(rows.length<200)return all;
  }
  throw Error("Row pagination exceeded");
}
async function getMedia(){
  const rows=await listRows("media_assets","id,storage_path");
  ensure(rows.length===565&&new Set(rows.map(x=>x.id)).size===565,"Media inventory changed: stop");
  ensure(rows.filter(x=>x.storage_path.endsWith(".cmsopt.webp")).length===455,"Optimized inventory changed");
  return rows;
}
async function listFolder(prefix){
  const all=[];
  for(let offset=0;offset<100000;offset+=100){
    const rows=await request("/storage/v1/object/list/cms-media",{method:"POST",body:{prefix,limit:100,offset,sortBy:{column:"name",order:"asc"}}});
    ensure(Array.isArray(rows),"Invalid Storage list");
    all.push(...rows);
    if(rows.length<100)return new Map(all.map(x=>[x.name,x]));
  }
  throw Error("Storage pagination exceeded");
}
const dirOf=p=>p.split("/").slice(0,-1).join("/");
const nameOf=p=>p.split("/").at(-1);
async function inspect(entries){
  const dirs=[...new Set(entries.map(e=>dirOf(e.path)))];
  const lists=new Map();
  for(const dir of dirs)lists.set(dir,await listFolder(dir));
  return lists;
}
function item(lists,p){return lists.get(dirOf(p))?.get(nameOf(p));}
function validateOriginal(o,e){
  ensure(o&&o.id&&o.metadata,"Original missing: "+e.path);
  ensure(Number(o.metadata.size)===e.bytes,"Size mismatch: "+e.path);
  ensure(String(o.metadata.eTag??o.metadata.etag??"").replace(/"/g,"").toLowerCase()===e.sourceEtag,"ETag mismatch: "+e.path);
}
async function main(){
  ensure(process.env.OneDrive,"OneDrive directory unavailable");
  ensure((await realpath(originalDir)).toLowerCase()!==(await realpath(secondDir)).toLowerCase(),"Backups resolve to same directory");
  for(const dir of [originalDir,secondDir]){
    const bytes=await readFile(join(dir,"backup-manifest.json"));
    ensure(createHash("sha256").update(bytes).digest("hex")===manifestHash,"Backup manifest hash mismatch");
    const result=spawnSync(process.execPath,[backupScript,"--dir",dir,"--verify-only"],{encoding:"utf8",maxBuffer:1024*1024,env:{...process.env,BEYMERT_ADMIN_PASSWORD:""}});
    ensure(result.status===0&&result.stdout.includes("BACKUP_STATUS=PASS")&&result.stdout.includes("SHA256_VERIFICATION=PASS"),"Backup verification failed: "+dir);
  }
  const manifest=JSON.parse(await readFile(join(originalDir,"backup-manifest.json"),"utf8"));
  const entries=manifest.files;
  ensure(manifest.projectRef==="vvkrtkgxplcdgxvzmrgv"&&manifest.bucket==="cms-media"&&entries.length===447&&new Set(entries.map(e=>e.path)).size===447&&entries.reduce((n,e)=>n+e.bytes,0)===737647552,"Manifest scope mismatch");
  ensure(entries.every(e=>/^(?:(?:products|concepts)\/[0-9a-f-]{36}\/[0-9a-f-]{36}|gallery\/[0-9a-f-]{36})\.(?:png|jpe?g|webp|avif)$/i.test(e.path)&&!e.path.includes(".cmsopt")&&/^[a-f0-9]{32}$/.test(e.sourceEtag)),"Unsafe manifest");
  console.log("BOTH_BACKUPS=PASS");
  const email=process.env.BEYMERT_ADMIN_EMAIL,password=process.env.BEYMERT_ADMIN_PASSWORD;
  delete process.env.BEYMERT_ADMIN_PASSWORD;
  ensure(email&&password,"Missing local CMS admin credentials");
  const session=await request("/auth/v1/token?grant_type=password",{method:"POST",auth:false,body:{email,password}});
  token=session.access_token;
  ensure(token&&session.user?.id,"Login failed");
  const admin=await request("/rest/v1/cms_admins?select=role&user_id=eq."+encodeURIComponent(session.user.id));
  ensure(Array.isArray(admin)&&admin.length===1&&["owner","editor"].includes(admin[0].role),"CMS admin authorization failed");
  const media=await getMedia(), active=new Set(media.map(x=>x.storage_path)), paths=new Set(entries.map(e=>e.path));
  ensure(entries.every(e=>!active.has(e.path)),"Backup original now referenced");
  const protectedPaths=media.flatMap(x=>x.storage_path.endsWith(".cmsopt.webp")?[x.storage_path,x.storage_path.replace(".cmsopt.webp",".cmsopt-640.webp"),x.storage_path.replace(".cmsopt.webp",".cmsopt-1200.webp")]:[x.storage_path]);
  const lists=await inspect([...entries,...protectedPaths.map(path=>({path}))]);
  ensure(protectedPaths.every(p=>item(lists,p)?.id),"Protected media or derivative missing");
  const present=entries.filter(e=>item(lists,e.path)?.id);
  // Strict initial run: refuse partial inventories. If a batch fails, seek
  // fresh read-only evidence and a reviewed resume plan instead of retrying.
  ensure(present.length===447,"Original inventory changed; stop and review");
  for(const e of entries)validateOriginal(item(lists,e.path),e);
  console.log("PROTECTED_MEDIA=PASS");
  console.log("APPROVED_ORIGINALS=447");
  console.log("APPROVED_BYTES=737647552");
  console.log("PREFLIGHT=PASS");
  if(!execute){console.log("REMOTE_DELETES=0");console.log("CLEANUP_STATUS=DRY_RUN_PASS");return;}
  for(let offset=0;offset<entries.length;offset+=10){
    const batch=entries.slice(offset,offset+10);
    const now=await getMedia();
    ensure(now.length===media.length&&now.every(x=>active.has(x.storage_path)),"Media references changed; stop");
    ensure(batch.every(e=>paths.has(e.path)&&!now.some(x=>x.storage_path===e.path)),"Reference guard failed");
    const before=await inspect(batch);
    for(const e of batch)validateOriginal(item(before,e.path),e);
    // Official Storage API multi-object remove. Never delete SQL metadata.
    await request("/storage/v1/object/cms-media",{method:"DELETE",body:{prefixes:batch.map(e=>e.path)}});
    const after=await inspect(batch);
    ensure(batch.every(e=>!item(after,e.path)?.id),"Delete verification failed; stop and review");
    removed+=batch.length;
    console.log("DELETED_VERIFIED="+removed+"/447");
  }
  const final=await inspect([...entries,...protectedPaths.map(path=>({path}))]);
  ensure(entries.every(e=>!item(final,e.path)?.id),"Approved original still present");
  ensure(protectedPaths.every(p=>item(final,p)?.id),"Protected media missing");
  const mediaAfter=await getMedia();
  ensure(mediaAfter.every(x=>active.has(x.storage_path)),"Media references changed");
  console.log("PROTECTED_MEDIA_AFTER=PASS");
  console.log("REMOTE_DELETES="+removed);
  console.log("CLEANUP_STATUS=PASS");
}
main().catch(e=>{console.error("VERIFIED_DELETES="+removed);console.error("CLEANUP_STATUS=FAIL");console.error(e.message);process.exitCode=1;}).finally(async()=>{if(token){try{await request("/auth/v1/logout?scope=local",{method:"POST"});}catch{ /* logout endpoint may return empty body */ }token=undefined;}});
