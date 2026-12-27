import {chromium} from "file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1209-1414-0_26.1209.1414.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
 const page=await browser.newPage();
 const errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 await page.goto("http://127.0.0.1:8765/province.html?il=mugla");
 const site=page.locator("#scenario-site");
 const option=site.locator("option").filter({hasText:"Kavaklıdere"}).first();
 await site.selectOption(await option.getAttribute("value"));
 await page.locator("#scenario-add").click();
 const kavak=page.locator("#scenario-rows tr").filter({hasText:"Kavaklıdere"});
 assert.match(await kavak.innerText(),/22,1 km.*3,9 km.*18,2 km.*Yeni hedef içinde/s);
 assert.equal(await page.locator("#scenario-new").innerText(),"1");
 assert.ok(await page.locator("#scenario-add").isDisabled());
 await page.locator("#radius").fill("25");
 assert.equal(await page.locator("#scenario-new").innerText(),"0");
 await page.locator("#radius").fill("15");
 await page.locator("#scenario-limit").selectOption("2");
 await page.locator("#scenario-suggest").click();
 assert.ok(await page.locator("#scenario-selected li").count()>=1);
 assert.ok(await page.locator("#scenario-selected li").count()<=2);
 await page.locator("#scenario-clear").click();
 assert.equal(await page.locator("#scenario-new").innerText(),"0");
 await page.goto("http://127.0.0.1:8765/province.html?il=hakkari");
 assert.ok(await page.locator("#scenario-suggest").isDisabled());
 assert.match(await page.locator("#scenario-status").innerText(),/taranmış tesis bulunmuyor/);
 assert.deepEqual(errors,[]);
 console.log("Kavaklıdere, hedef değişikliği, seçim sınırı, öneri ve boş il doğrulandı.");
} finally { await browser.close(); }

