import {chromium} from "file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs";
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--no-first-run"]});
const page=await browser.newPage({viewport:{width:1480,height:980},deviceScaleFactor:1});
for(const [name,route] of [["driver","/"],["province","/province.html?il=mugla"]]){
 await page.goto("http://127.0.0.1:8765"+route,{waitUntil:"domcontentloaded"});
 await page.locator(".leaflet-tile-loaded").first().waitFor({timeout:15000}).catch(()=>{});
 await page.waitForTimeout(1300);
 const tileInfo=await page.locator(".leaflet-tile-loaded").count();
 const clipHeight=name==="driver"?925:940;
 await page.screenshot({path:".sunum-build/"+name+".png",clip:{x:0,y:0,width:1480,height:clipHeight}});
 console.log(name,await page.title(),tileInfo);
 if(name==="province"){
   const district=page.locator("#district");
   const districtValue=await district.locator("option").evaluateAll(options=>options.find(o=>o.textContent.includes("Kavaklıdere"))?.value);
   if(districtValue) await district.selectOption(districtValue);
   await page.locator(".leaflet-tile-loaded").first().waitFor({timeout:15000}).catch(()=>{});
   await page.waitForTimeout(950);
   await page.locator("#facility-context").scrollIntoViewIfNeeded();
   await page.screenshot({path:".sunum-build/facilities.png"});
   console.log(await page.locator("#district-summary").innerText());
 }
}
await browser.close();
