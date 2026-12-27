import fs from "node:fs/promises";
import { Presentation, PresentationFile } from "file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";
import { makeSpeakerNotesParagraphs } from "file:///C:/Users/Aynur/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.11929/skills/presentations/container_tools/artifact_tool_utils.mjs";
const data = [["Şarj Ağı Planlama","Elektrikli araçlar için istasyon önerisi ve yatırım karar desteği",[],"Aynur Oruçoğlu · Tuğçe Yıldız · Sümeyye Demirkıran","Aynur | 00:00–00:30. Aynı şarj ağından sürücü ve yatırım planlayıcısı için iki farklı karar üretiyoruz."],["Neden bu projeyi seçtik?","Bir istasyonun yakın olması, araca uygun veya ekonomik olduğu anlamına gelmez",[["Sürücü hangi istasyonu seçmeli?","Konum, soket uyumu, asgari güç ve birim fiyat birlikte değerlendirilir."],["Yeni istasyon nerede incelenmeli?","İlçe merkezlerinin uygun şarj ağına erişimi ölçülür ve aday tesisler puanlanır."]],"","Aynur | 00:30–01:30. Yakın ama uyumsuz istasyon örneğini ver. Yatırım ekranındaki kararın bir ön eleme olduğunu açıkla."],["Veri nereden geliyor?","Uygulama önceden hazırlanmış veri dosyalarını tarayıcıda okur",[["eŞarjRadar","İstasyon koordinatları, soket, güç ve varsa AC/DC tarife."],["AEKHer il-ilçe-koordinat","Yatırım analizinde kullanılan ilçe merkezi koordinatları."],["OpenStreetMap","Harita altlığı ve taranan akaryakıt tesisi ile otopark kayıtları."]],"","Aynur | 01:30–02:30. 10 il sürücü verisi, 7 il yatırım verisi. Tarife ve müsaitlik işletmeciden kontrol edilir.","eŞarjRadar — https://www.esarjradar.com/veri/\nAEKHer — https://github.com/AEKHer/il-ilce-koordinat\nOpenStreetMap — https://www.openstreetmap.org/copyright"],["Veriden öneriye giden akış","Web arayüzü tarayıcıda çalışır ve yol hesabını isteğe bağlı yapar",[["1. Girdi","HTML ve CSS arayüzü. Konum, soket, güç ve kullanıcı önceliği."],["2. Hesap","JavaScript uyumlu kayıtları bulur. Haversine kuş uçuşu mesafesini hesaplar."],["3. Sonuç","Leaflet haritada gösterir. OSRM, istenirse yol mesafesi ve süresi döndürür."]],"","Aynur | 02:30–03:30. Node.js veri hazırlama ve yerel sunucuda kullanılır. Leaflet görselleştirir, OpenStreetMap altlığı sağlar; OSRM rota ölçer."],["Sürücü önerisi nasıl hesaplanır?","Tarife, seçilen sokete göre AC veya DC kaydından alınır",[["Dengeli sıralama","Mesafe ve birim fiyat iki eşit ağırlıklı bileşen olarak puanlanır."],["Tahmini şarj ücreti","Birim tarife × seçilen enerji miktarı. Tarife yoksa fiyat sıralamasına girmez."]],"const score=({km,cost})=>\n  0.5*(minKm+1)/(km+1)+0.5*minCost/cost;","Aynur | 03:30–05:00. Kodda minKm ve minCost, fiyatı bulunan karşılaştırılabilir adayların en küçük değerleridir. Aynı kWh tüm adaylara uygulandığından fiyat sırası değişmez.","dist/driver.js — rankCandidates() ve showRecommendation()"],["Yapay zekâ dersindeki kapsam","Kullanıcı tercihini uygulayan kural tabanlı öneri",[["Karar kuralları","Uyumsuz kayıtları ele. Önceliğe göre sırala. Öneriyi gerekçesiyle göster."],["Makine öğrenmesi kapsamı","Ağırlıklar kodda tanımlıdır. Bu projede model eğitimi veya veriden öğrenilen parametre bulunmaz."]],"","Tuğçe | 05:00–06:15. Aynı veri ve girişler aynı sonucu üretir. Veri almak tek başına öğrenme değildir. Gerekçe kullanıcıya açıkça metin olarak gösterilir."],["Canlı demo • Sürücü ekranı","Aynı başlangıç konumuyla üç farklı önceliği deneyin",[["Başlangıç noktası","İstanbul → haritadan konum seç → CCS2 → 50 kW → 30 kWh."],["Öncelik karşılaştırması","En yakın → en düşük tahmini şarj ücreti → fiyat ve mesafe dengeli."],["Yol ağı","Bağlantı varsa sürüş hesabını açın ve gösterilen mesafe türünü karşılaştırın."]],"","Tuğçe | 06:15–08:30. Aynı istasyon iki seçenekte de çıkarsa, iki ölçütte öne çıkabildiğini açıkla. Yol isteği ilk 16 adayı ölçer. Ardından yatırım sekmesine geç."],["İlçelerin erişim açığı nasıl ölçülür?","İlçe merkezinden en yakın uygun CCS2 kaydına kuş uçuşu mesafe",[["22,06 km  |  Kavaklıdere","50 kW / CCS2 senaryosu. 15 km hedefini yaklaşık 7,06 km aşıyor."],["2,98 km  |  Ortaca","Aynı güç, soket ve mesafe yöntemi. 15 km hedefi içinde."]],"","Tuğçe | 08:30–10:00. İki ilçeyi aynı koşulla karşılaştır. 15 km bir proje eşiğidir. 7,06 km = 22,064 − 15. Yol mesafesi ayrı ölçülür.","Proje verisi — dist/district-coverage.csv, Muğla satırları"],["Canlı demo • Yatırım paneli","Muğla’da güç filtresini ve erişim hedefini değiştirin",[["İlçeyi seç","50 kW ve 15 km ile Kavaklıdere’yi açın. Hedefi 25 km yapıp durumun değişimini gösterin."],["Aday tablosunu incele","Tesis, sürüş süresi, mesafe kazanımı ve kaynak kaydını gösterin. Bağlantı varsa yol hesabını çalıştırın."]],"const score=road ? .55*distanceBenefit+\n  .30*timeBenefit+.15*ease : .85*distanceBenefit+.15*ease;","Sümeyye | 10:00–12:30. Ağırlık ifadesi province.js dosyasından. 25 km yalnızca senaryo eşiğini değiştirir. Yol hesabından önce hedefi 15 km’ye döndür. Kazanım mevcut en yakın uygun istasyona göre hesaplanır.","dist/province.js — render() ve OSRM yol hesabı"],["Koridor çalışmasında TOPSİS","Pilot çalışmada açık kalan şarj aralıklarına aday eklendi",[["Adayı dene","Adayı en az ek uğrama gerektiren aralığa yerleştirip kapsama kazanımını hesapladık."],["Adayı sırala","TOPSİS kapsama, erişim ve mevcutsa kullanıcı girişli trafik ölçütlerini birlikte değerlendirir."]],"return p+n ? n/(p+n) : .5;","Sümeyye | 12:30–14:00. p ideal en iyi noktaya, n ideal en kötü noktaya uzaklık. Puan büyüdükçe aday ideal çözüme göre daha iyi konumdadır. Önceki pilot analizinin kodudur.","dist/app.js — topsis() ve rank()"],["Sonuç ve kullanım sınırları","İki ekran, hangi seçeneğin neden öne çıktığını gösterir",[["Sürücü","Önerilen istasyonu seçmeden önce güncel fiyatı ve müsaitliği işletmeciden kontrol eder."],["Yatırım planlayıcısı","Aday tesisi gerçek talep, mülkiyet, şebeke kapasitesi ve saha koşullarıyla doğrular."]],"","Sümeyye | 14:00–15:00. Kapanışta sürücü önceliği ile yatırım eşiğinin farklı sonuçlara neden olduğunu hatırlat. Ardından sorulara geç."]];
const cases=[[3,"Uyumluluk filtresi","driver.js:26–29","function matching() {\n  return stationRows.filter(station=>\n    station.power>=Number(power.value)\n    && (!socket.value || station.sockets.includes(socket.value)));\n}","CCS2 + en az 50 kW","75 kW CCS2 → kalır\n22 kW Type 2 → elenir","Soket ve güç koşulları birlikte sağlanır."],[4,"Mesafe ve fiyat puanı","driver.js:113–116","  const minKm=Math.min(...comparable.map(candidate=>candidate.km));\n  const minCost=Math.min(...comparable.map(candidate=>candidate.cost));\n  const score=({km,cost})=>\n    0.5*(minKm+1)/(km+1)+0.5*minCost/cost;\n  return comparable.sort((a,b)=>score(b)-score(a) || a.km-b.km);","Dengeli  →  A","A  2 km  |  12 TL/kWh  |  0,833\nB  5 km  |    8 TL/kWh  |  0,750","En düşük ücret seçilirse B öne çıkar."],[7,"Bir ilçenin erişim açığı","driver.js:20–25  /  district-coverage.csv","function distance(a,b) {\n  const rad = value => value*Math.PI/180;\n  const h = Math.sin(rad(b[0]-a[0])/2)**2\n    + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))\n      *Math.sin(rad(b[1]-a[1])/2)**2;\n  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));\n}","Kavaklıdere  22,06 km","15 km hedef → aşıyor\n25 km hedef → içinde","Mesafe kuş uçuşudur. Eşik ayrı uygulanır."],[8,"Tesis adayının puanı","province.js:115–122","const score=road\n  ? .55*distanceBenefit+.30*timeBenefit+.15*ease\n  : .85*distanceBenefit+.15*ease;","0,37  |  Yol puanı","%40 mesafe kazanımı\n%25 süre kazanımı\n0,50 kullanım puanı","Örnek: 0,55 × 0,40 + 0,30 × 0,25 + 0,15 × 0,50."],[9,"TOPSİS ile aday sıralama","app.js:67–76","const p = Math.hypot(...row.map((v,j)=>v-best[j]));\n    const n = Math.hypot(...row.map((v,j)=>v-worst[j]));\n    return p+n ? n/(p+n) : .5;","0,75  |  Örnek aday","İdeal en iyiye uzaklık  p = 0,2\nİdeal en kötüye uzaklık  n = 0,6","Puan = 0,6 ÷ (0,2 + 0,6). Yüksek puan daha iyi."]];
const p=Presentation.create({slideSize:{width:1280,height:720}});
const c={paper:"#F1F5F0",ink:"#142F2B",muted:"#425A55",green:"#126955",dark:"#103A32",mint:"#C7F27E",white:"#FFFFFF"};
const noLine={style:"solid",fill:"none",width:0};
function box(s,name,x,y,w,h,fill="none"){
 return s.shapes.add({name,geometry:fill==="none"?"textbox":"rect",position:{left:x,top:y,width:w,height:h},fill,line:noLine});
}
function text(s,name,value,x,y,w,h,pt,color=c.ink,bold=false){
 const sh=box(s,name,x,y,w,h);sh.text=value;
 sh.text.style={typeface:"Arial",fontSize:pt+"pt",color,bold,insets:{left:0,right:0,top:0,bottom:0},verticalAlignment:"top"};
 return sh;
}
for(const [i,[title,sub,items,code,notes,src]] of data.entries()){
 const s=p.slides.add(); const dark=i===0 || i===6 || i===8;
 s.background.fill=dark?c.dark:c.paper;
 const ink=dark?c.white:c.ink, mute=dark?"#D8E8DE":c.muted, accent=dark?c.mint:c.green;
 s.speakerNotes.text=makeSpeakerNotesParagraphs({cues:[notes],sources:src?src.split("\n"):[]});
 if(i===0){
   box(s,"Vertical rule",72,140,8,370,c.mint);
   text(s,"Course","YAPAY ZEKÂ VE KARAR DESTEK SİSTEMLERİ",110,157,1050,33,16,c.mint,true);
   text(s,"Title",title,110,234,1050,108,62,c.white,true);
   text(s,"Subtitle",sub,113,354,1010,75,24,mute);
   text(s,"Presenters",code.replaceAll(" · ","     "),113,500,1050,47,20,c.white,true);
   continue;
 }
 text(s,"Title",(cases.find(row=>row[0]===i)?.[1]??title),72,65,1136,68,37,ink,true);
 text(s,"Subtitle",(({3:"Kural tabanlı öneride ilk adım uyumlu kayıtları seçmek",7:"Haversine, iki koordinattan kuş uçuşu mesafeyi hesaplar",8:"Muğla demosunda aday tablosunu açın ve yol hesabını karşılaştırın",9:"Pilot koridor çalışmasında kullanılan çok ölçütlü karar yöntemi"})[i]??sub),74,147,1120,66,20,mute);
 const item=cases.find(row=>row[0]===i);
 if(item){
   const [,method,locator,excerpt,result,detail,meaning]=item;
   box(s,"Code panel",74,227,734,330,"#123831");
   text(s,"Code locator",locator,98,247,694,35,14,c.mint,true);
   text(s,"Code excerpt",excerpt,98,305,695,236,15,c.white);
   box(s,"Result panel",830,227,374,330,dark?"#225449":"#DEEBE2");
   text(s,"Result label",i===7?"PROJE VERİSİ":"HESAP ÖRNEĞİ",852,249,325,31,12,accent,true);
   text(s,"Result headline",result,852,300,333,92,26,ink,true);
   text(s,"Result inputs",detail,852,397,333,130,17,ink);
   text(s,"Explanation",meaning,74,578,1110,50,17,mute);
   text(s,"Slide number",String(i+1),1151,640,54,28,13,accent,true);
   continue;
 }
 const start=223, step=items.length===3?121:125;
 for(const [j,[label,value]] of items.entries()){
   const y=start+j*step;
   box(s,"Row separator",74,y,1132,1,dark?"#6A9081":"#B8CBC1");
   text(s,"Panel heading",label,74,y+22,333,77,19,accent,true);
   text(s,"Explanation",value,420,y+22,786,80,20,ink);
 }
 if(code){
   box(s,"Code background",74,481,1132,137,dark?"#1D5045":"#DFEBE3");
   text(s,"Code locator",i===4?"driver.js   /   rankCandidates()":i===8?"province.js   /   render()":"app.js   /   topsis()",96,492,1085,25,13,accent,true);
   text(s,"Code excerpt",code,96,527,1085,78,18,ink);
 }
 if(i===7) text(s,"Source","Kaynak   Proje ilçe kapsama tablosu, Muğla kayıtları",74,637,1030,30,12,mute);
 text(s,"Slide number",String(i+1),1151,640,54,28,13,accent,true);
}
await fs.mkdir(".sunum-build",{recursive:true});
for(const [i,s] of p.slides.items.entries()){
 const b=await p.export({slide:s,format:"png",scale:0.7});
 await fs.writeFile(".sunum-build/slide-"+String(i+1).padStart(2,"0")+".png",new Uint8Array(await b.arrayBuffer()));
}
await (await PresentationFile.exportPptx(p)).save("Sunum/Şarj Ağı Planlama - Kodlu Sunum.pptx");

