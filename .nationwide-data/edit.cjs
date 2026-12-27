const fs=require('node:fs');
const path=require('node:path');
const root='.nationwide-stage';
function edit(file, pairs){
 const p=path.join(root,file);
 let value=fs.readFileSync(p,'utf8');
 for(const [before,after] of pairs){
   if(!value.includes(before)) throw new Error(file+': '+before);
   value=value.replaceAll(before,after);
 }
 fs.writeFileSync(p,value);
}
const cityBuild='const cities = JSON.parse(fs.readFileSync(path.join(sourceDir, "iller.json"), "utf8")).iller;\nif (cities.length !== 81 || new Set(cities.map(city => city.slug)).size !== 81) {\n  throw new Error("81 benzersiz il kaydı gerekli.");\n}';
edit('build-driver-data.cjs',[
 [/const cities = \[.*\];/.exec(fs.readFileSync(path.join(root,'build-driver-data.cjs'),'utf8'))[0],cityBuild],
 ['cities.map(city => {','cities.map(({ slug: city, ad: name }) => {'],
 ['  const stations = source.istasyonlar','  if (source.il !== name) throw new Error("İl adı eşleşmedi: " + city);\n  const stations = source.istasyonlar']
]);
edit('build-province-data.cjs',[
 [/const names = \{.*\};/.exec(fs.readFileSync(path.join(root,'build-province-data.cjs'),'utf8'))[0],''],
 ['const districts = read("kds-districts.json");','const districts = read("kds-districts.json");\nconst cities = read("iller.json").iller;\nif (cities.length !== 81 || new Set(cities.map(city => city.slug)).size !== 81) {\n  throw new Error("81 benzersiz il kaydı gerekli.");\n}'],
 ['for (const [key,name] of Object.entries(names)) {\n  const source = read("kds-"+key+".json");','for (const {slug:key,ad:name} of cities) {\n  const source = read("kds-recommend-"+key+".json");\n  if (source.il !== name) throw new Error("İl adı eşleşmedi: "+key);'],
 ['fs.writeFileSync(path.join(__dirname,"dist","province-data.js")','if (Object.values(data).reduce((count,city)=>count+city.centers.length,0) !== districts.length) {\n  throw new Error("Tüm ilçe koordinatları il kayıtlarına eşleşmedi.");\n}\nfs.writeFileSync(path.join(__dirname,"dist","province-data.js")']
]);
const picker=(id)=>'<section class="city-picker"><label for="'+id+'">İl seç</label><select id="'+id+'"></select><p>Türkiye’nin 81 ili</p></section>';
edit('dist/index.html',[
 ['<section class="city-picker"><h2>İl seç</h2><nav id="driver-cities" aria-label="İller"></nav></section>',picker('driver-cities')]
]);
edit('dist/province.html',[
 ['<section class="city-picker"><h2>İl seç</h2><nav id="province-links" aria-label="Pilot iller"></nav></section>',picker('province-links')],
 ['Yedi il karşılaştırması','81 il karşılaştırması'],
 ['Analizde seçili yedi ilin istasyon ağları birlikte kullanılır.','Analizde 81 ilin istasyon kayıtları birlikte kullanılır. İl sınırına yakın merkezlerde komşu illerdeki uygun istasyonlar da hesaba katılır.'],
 ['Seçili öncelikli ilçe merkezlerinin çevresinde OpenStreetMap’te kayıtlı akaryakıt tesisleri ve otoparklar tarandı.','OpenStreetMap aday tesis taraması pilot ilçeleri kapsar. Taraması bulunmayan ilçelerde mevcut şarj ağına erişim hesabı yapılır.']
]);
function choose(id,file,old){
 return [old,
 'const citySelect=$("'+id+'");\n'+
 'citySelect.innerHTML=Object.entries(data).sort(([,a],[,b])=>a.name.localeCompare(b.name,"tr"))\n'+
 '  .map(([slug,item])=>\x27<option value="\x27+encodeURIComponent(slug)+\x27">\x27+escapeHtml(item.name)+\x27</option>\x27).join("");\n'+
 'citySelect.value=key;\n'+
 'citySelect.addEventListener("change",()=>{location.href="'+file+'?il="+citySelect.value;});'];
}
const src=f=>fs.readFileSync(path.join(root,'dist',f),'utf8');
edit('dist/driver.js',[
 choose('driver-cities','index.html',src('driver.js').match(/\$\("driver-cities"\)\.innerHTML=.*\n.*?\.join\(""\);/)[0]),
 ['["istanbul","ankara","bursa"].includes(key)?"province.html":"province.html?il="+key','"province.html?il="+key']
]);
edit('dist/province.js',[
 choose('province-links','province.html',src('province.js').match(/\$\("province-links"\)\.innerHTML =.*\n.*?\.join\(""\);/)[0])
]);
const css=src('style.css');
edit('dist/style.css',[
 [css.match(/\.city-picker h3.*\n\.city-picker nav.*\n\.city-picker a.*\n\.city-picker a:hover.*\n\.city-picker a\[aria-current=page\].*/)[0],
 '.city-picker label{display:block;font-weight:700;margin:0 0 8px}\n.city-picker select{width:min(100%,360px);min-height:40px;padding:7px 11px;border:1px solid #abc6b7;border-radius:9px;background:#f5f8f4;color:var(--ink);font:inherit}']
]);
edit('verify-province.cjs',[
 ['const data=window.provinceData;','const data=window.provinceData;\nvm.runInNewContext(read("driver-data.js"),shared);\nassert.equal(Object.keys(data).length,81);\nassert.deepEqual(Object.keys(data),Object.keys(window.driverData));\nfor (const [key,city] of Object.entries(data)) {\n  assert.equal(city.stations.length,window.driverData[key].stations.length,key);\n}'],
 ['  assert.equal(rows.length,province.centers.length);','  assert.equal(rows.length,province.centers.length);\n  assert.equal(nodes["province-links"].value,key);\n  assert.equal((nodes["province-links"].innerHTML.match(/<option /g)||[]).length,81);'],
 ['  assert.ok(rows.every(row=>row.nearest&&row.nearest.station[4]>=50));','  assert.ok(rows.every(row=>row.nearest&&row.nearest.station[4]>=50&&row.nearest.station[5].includes("CCS2")));'],
 ['console.log("İlçeler:",exportRows.length-1,"Adaylar:",siteRows.length-1,counts);','console.log("İller:",Object.keys(data).length,"İlçeler:",exportRows.length-1,"Adaylar:",siteRows.length-1);']
]);
edit('README.md',[
 ['on ilde şarj istasyonu önerisi','81 ilde şarj istasyonu önerisi'],
 ['121 ilçe merkezi','973 ilçe merkezi'],
 ['Veriyi yenilemek için kaynak JSON dosyalarını \x60kds-recommend-<il>.json\x60 adlarıyla bir klasöre indirip \x60node build-driver-data.cjs <klasör>\x60 çalıştırın.','Veriyi yenilemek için eŞarjRadar \x60/api/iller.json\x60 listesini \x60iller.json\x60, il dosyalarını \x60kds-recommend-<il-slug>.json\x60 ve AEKHer \x60cities.json\x60 dosyasını \x60kds-districts.json\x60 adıyla aynı klasöre kaydedin. Sırasıyla \x60node build-driver-data.cjs <klasör>\x60, \x60node build-province-data.cjs <klasör>\x60 ve \x60node verify-province.cjs\x60 çalıştırın.'],
 ['Muğla’nın Bodrum, Menteşe ve Milas dahil 13 ilçesi ve diğer altı ilin bütün ilçe merkezleri dahil edilmiştir. Veri 973 ilçe merkezi ve 2.295 koordinatlı istasyon kaydı içerir.','81 ildeki 973 ilçe merkezi yer alır. İl seçimi iki ekranda da aynı envanteri kullanır.'],
 ['yedi ilin ağı','81 ilin ağı'],
 ['7 il için referans ağ ve ilçe merkezleri','81 il için referans ağ ve ilçe merkezleri']
]);



