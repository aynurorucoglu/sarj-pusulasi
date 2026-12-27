import {chromium} from "file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1209-1414-0_26.1209.1414.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs";
import {spawn,spawnSync} from "node:child_process";
import fs from "node:fs";
import assert from "node:assert/strict";
const root=".investor-stage/";
if(fs.existsSync(root+".investor-accounts.json")) throw new Error("Existing test account store");
const user="sunum-demo";
const made=spawnSync(process.execPath,[root+"configure-investor.cjs",user],{encoding:"utf8"});
assert.equal(made.status,0);
const password=made.stdout.trim().split(/\s+/).at(-1);
const app=spawn(process.execPath,[root+"serve-local.cjs"],{env:{...process.env,KDS_PORT:"18765"}});
let browser;
try {
 await new Promise((resolve,reject)=>{app.stdout.once("data",resolve);app.once("exit",reject);});
 browser=await chromium.launch({channel:"chrome",headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1050}});
 await page.goto("http://127.0.0.1:18765/yatirimci-girisi?il=mugla");
 await page.locator(".login-panel").screenshot({path:".sunum-build/login-slide.png"});
 await page.locator("#username").fill(user);
 await page.locator("#password").fill(password);
 await page.getByRole("button",{name:"Giriş yap"}).click();
 await page.waitForURL("**/province.html?il=mugla");
 await page.locator(".leaflet-tile-loaded").first().waitFor({timeout:8000}).catch(()=>{});
 await page.screenshot({path:".sunum-build/province-slide.png",clip:{x:132,y:95,width:1176,height:840}});
 const site=page.locator("#scenario-site");
 await site.selectOption(await site.locator("option").filter({hasText:"Kavaklıdere"}).first().getAttribute("value"));
 await page.locator("#scenario-add").click();
 const r=page.locator("#scenario-rows tr").filter({hasText:"Kavaklıdere"});
 assert.match(await r.innerText(),/22,1 km.*3,9 km.*18,2 km/s);
 const panel=page.locator("#investment-scenario");
 await panel.evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-10));
 const area=await panel.boundingBox(), row=await r.boundingBox();
 await page.screenshot({path:".sunum-build/scenario-slide.png",clip:{x:area.x,y:area.y,width:area.width,height:row.y+row.height-area.y+5}});
 console.log("Giriş ve Kavaklıdere ekranları kaydedildi.",await page.locator("#scenario-before").innerText(),await page.locator("#scenario-after").innerText(),await page.locator("#scenario-gain").innerText());
} finally { if(browser)await browser.close(); app.kill(); fs.unlinkSync(root+".investor-accounts.json"); }

