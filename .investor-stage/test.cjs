const assert=require("node:assert/strict");
const {spawn,spawnSync}=require("node:child_process");
const {unlinkSync}=require("node:fs");
const path=require("node:path");
const port=18765, base="http://127.0.0.1:"+port;
const root=__dirname;
const accountPath=path.join(root,".investor-accounts.json");
async function main(){
 const made=spawnSync(process.execPath,[path.join(root,"configure-investor.cjs"),"test-investor"],{encoding:"utf8"});
 assert.equal(made.status,0);
 const pass=made.stdout.trim().split(/\s+/).at(-1);
 const app=spawn(process.execPath,[path.join(root,"serve-local.cjs")],{env:{...process.env,KDS_PORT:String(port)}});
 try{
  await new Promise((resolve,reject)=>{
   app.stdout.once("data",resolve);
   app.once("error",reject);
   app.once("exit",code=>reject(new Error("server "+code)));
  });
  const request=(p,options={})=>fetch(base+p,{redirect:"manual",...options});
  const post=(p,body,token)=>request(p,{method:"POST",headers:{Origin:base,...(token?{Cookie:token}:{})},body});
  assert.equal((await request("/")).status,200);
  const blocked=await request("/province.html?il=mugla");
  assert.equal(blocked.status,303);
  assert.equal(blocked.headers.get("location"),"/yatirimci-girisi?il=mugla");
  for(const p of ["/province-data.js","/candidate-facilities.csv","/investment-scenario.js"]){
   assert.equal((await request(p)).status,401);
  }
  assert.equal((await request("/.investor-accounts.json")).status,404);
  const denied=await post("/yatirimci-girisi",new URLSearchParams({username:"test-investor",password:"wrong"}));
  assert.equal(denied.headers.get("set-cookie"),null);
  assert.match(denied.headers.get("location"),/durum=hata/);
  const login=await post("/yatirimci-girisi?il=mugla",new URLSearchParams({username:"test-investor",password:pass}));
  assert.equal(login.headers.get("location"),"/province.html?il=mugla");
  const cookie=login.headers.get("set-cookie");
  assert.match(cookie,/HttpOnly; SameSite=Strict/);
  const Cookie=cookie.split(";")[0];
  assert.equal((await request("/province.html",{headers:{Cookie}})).status,200);
  assert.equal((await request("/district-coverage.csv",{headers:{Cookie}})).status,200);
  assert.equal((await request("/investor-login.js")).status,200);
  await post("/oturum-kapat",null,Cookie);
  assert.equal((await request("/province-data.js",{headers:{Cookie}})).status,401);
  console.log("Açık sürücü, kapalı panel/veriler, hatalı parola, yetkili giriş ve çıkış doğrulandı.");
 }finally{
  app.kill();
  unlinkSync(accountPath);
 }
}
main().catch(error=>{ console.error(error);process.exitCode=1; });

