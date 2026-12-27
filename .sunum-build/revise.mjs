import fs from 'node:fs';
const project='C:/Users/Aynur/Desktop/kds elektrikli araba şarj istasyonu/sarj-kds';
const driver=fs.readFileSync(project+'/dist/driver.js','utf8');
const province=fs.readFileSync(project+'/dist/province.js','utf8');
const app=fs.readFileSync(project+'/dist/app.js','utf8');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length)).trimEnd();
const distance=cut(driver,'function distance(','function matching(');
const matching=cut(driver,'function matching(','function directCandidates(');
const rank=cut(driver,'function rankCandidates(','function showRecommendation(');
const topsis=cut(app,'function topsis(','function rank(');
const weights=province.split('\n').find(l=>l.includes('const score=road')).trim();
const cases=[
 [3,'Uyumluluk filtresi','driver.js:26–29',matching.replace('filter(station=>station.power','filter(station=>\n    station.power'),'CCS2 + en az 50 kW','75 kW CCS2 → kalır\n22 kW Type 2 → elenir','Soket ve güç koşulları birlikte sağlanır.'],
 [4,'Mesafe ve fiyat puanı','driver.js:113–116',rank.split('\n').slice(-5,-1).join('\n').replace('=>0.5*','=>\n    0.5*'),'Dengeli  →  A','A  2 km  |  12 TL/kWh  |  0,833\nB  5 km  |    8 TL/kWh  |  0,750','En düşük ücret seçilirse B öne çıkar.'],
 [7,'Bir ilçenin erişim açığı','driver.js:20–25  /  district-coverage.csv',distance.replace('*Math.sin(rad(b[1]','\n      *Math.sin(rad(b[1]'),'Kavaklıdere  22,06 km','15 km hedef → aşıyor\n25 km hedef → içinde','Mesafe kuş uçuşudur. Eşik ayrı uygulanır.'],
 [8,'Tesis adayının puanı','province.js:115–122',weights.replace('road ? ','road\n  ? ').replace(' : .85','\n  : .85'),'0,37  |  Yol puanı','%40 mesafe kazanımı\n%25 süre kazanımı\n0,50 kullanım puanı','Örnek: 0,55 × 0,40 + 0,30 × 0,25 + 0,15 × 0,50.'],
 [9,'TOPSİS ile aday sıralama','app.js:67–76',topsis.split('\n').slice(6,9).join('\n').trim(),'0,75  |  Örnek aday','İdeal en iyiye uzaklık  p = 0,2\nİdeal en kötüye uzaklık  n = 0,6','Puan = 0,6 ÷ (0,2 + 0,6). Yüksek puan daha iyi.']
];
let js=fs.readFileSync('.sunum-build/build.mjs','utf8');
js=js.replace('const p=Presentation.create', 'const cases='+JSON.stringify(cases)+';\nconst p=Presentation.create');
js=js.replace('const start=223, step=',"const item=cases.find(row=>row[0]===i);\n if(item){\n   const [,method,locator,excerpt,result,detail,meaning]=item;\n   box(s,\"Code panel\",74,227,734,330,\"#123831\");\n   text(s,\"Code locator\",locator,98,247,694,35,14,c.mint,true);\n   text(s,\"Code excerpt\",excerpt,98,305,695,236,15,c.white);\n   box(s,\"Result panel\",830,227,374,330,dark?\"#225449\":\"#DEEBE2\");\n   text(s,\"Result label\",i===7?\"PROJE VERİSİ\":\"HESAP ÖRNEĞİ\",852,249,325,31,12,accent,true);\n   text(s,\"Result headline\",result,852,300,333,92,26,ink,true);\n   text(s,\"Result inputs\",detail,852,397,333,130,17,ink);\n   text(s,\"Explanation\",meaning,74,578,1110,50,17,mute);\n   text(s,\"Slide number\",String(i+1),1151,640,54,28,13,accent,true);\n   continue;\n }\n const start=223, step=");
js=js.replace('title,72,65','(cases.find(row=>row[0]===i)?.[1]??title),72,65');
js=js.replace('sub,74,147','(({3:"Kural tabanlı öneride ilk adım uyumlu kayıtları seçmek",7:"Haversine, iki koordinattan kuş uçuşu mesafeyi hesaplar",8:"Muğla demosunda aday tablosunu açın ve yol hesabını karşılaştırın",9:"Pilot koridor çalışmasında kullanılan çok ölçütlü karar yöntemi"})[i]??sub),74,147');
js=js.replace('Sunum/Şarj Ağı Planlama.pptx','Sunum/Şarj Ağı Planlama - Kodlu Sunum.pptx');
fs.writeFileSync('.sunum-build/rebuild.mjs',js);
fs.writeFileSync('.sunum-build/demo-data.json',JSON.stringify({cases,distance,matching,rank,topsis,weights}));

