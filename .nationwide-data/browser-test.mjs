import { chromium } from "file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1207-868-0_26.1207.868.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
 const page=await browser.newPage();
 const errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 const origin="http://127.0.0.1:8765";
 await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
 const driver=page.locator("#driver-cities");
 await driver.locator("option").nth(80).waitFor({state:"attached"});
 assert.equal(await driver.locator("option").count(),81);
 assert.equal(await driver.inputValue(),"istanbul");
 await driver.selectOption({label:"Hakkari"});
 await page.waitForURL("**/index.html?il=hakkari");
 assert.match(await page.locator("#driver-map-title").innerText(),/Hakkari/);
 await page.locator("#admin-link").click();
 await page.waitForURL("**/province.html?il=hakkari");
 const investment=page.locator("#province-links");
 assert.equal(await investment.locator("option").count(),81);
 assert.equal(await investment.inputValue(),"hakkari");
 assert.match(await page.locator("#province-title").innerText(),/Hakkari/);
 assert.ok(await page.locator("#district-rows tr").count()>0);
 assert.match(await page.locator("#facility-rows").innerText(),/tesis taraması henüz yapılmadı/);
 await investment.selectOption("mugla");
 await page.waitForURL("**/province.html?il=mugla");
 await page.locator("#district").selectOption({label:"Kavaklıdere"});
 assert.match(await page.locator("#district-summary").innerText(),/22,1 km.*Hedefi aşıyor/);
 assert.match(await page.locator("#facility-rows").innerText(),/Akaryakıt tesisi/);
 await page.locator("#radius").fill("25");
 assert.match(await page.locator("#district-summary").innerText(),/22,1 km.*Hedef içinde/);
 await page.locator("#driver-link").click();
 await page.waitForURL("**/index.html?il=mugla");
 assert.equal(await driver.inputValue(),"mugla");
 assert.deepEqual(errors,[]);
 console.log("81 seçenek, Hakkari ekran geçişi ve Kavaklıdere eşik senaryosu doğrulandı.");
} finally { await browser.close(); }

