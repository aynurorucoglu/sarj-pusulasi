import fs from 'node:fs/promises';
import { Presentation, PresentationFile } from "file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1209-1414-0_26.1209.1414.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";
import { makeSpeakerNotesParagraphs } from "file:///C:/Users/Aynur/.codex/plugins/cache/openai-primary-runtime/presentations/26.1209.12334/skills/presentations/container_tools/artifact_tool_utils.mjs";

const {cases}=JSON.parse(await fs.readFile('.sunum-build/demo-data.json','utf8'));
const p=Presentation.create({slideSize:{width:1280,height:720}});
const C={paper:"#F4F6F1",ink:"#132D28",muted:"#43615A",dark:"#102F29",green:"#11664F",lime:"#D5F78A",white:"#FFFFFF",line:"#B8CBC1",panel:"#E1EEE4",screen:"#173D34"};
const invisible={style:"solid",fill:"none",width:0};
function rect(s,x,y,w,h,fill,name="Panel"){return s.shapes.add({name,geometry:"rect",position:{left:x,top:y,width:w,height:h},fill,line:invisible});}
function txt(s,value,x,y,w,h,pt,opt={}){
 const sh=s.shapes.add({name:opt.name??"Text",geometry:"textbox",position:{left:x,top:y,width:w,height:h},fill:"none",line:invisible});
 sh.text=value;
 sh.text.style={typeface:"Arial",fontSize:pt+"pt",color:opt.color??C.ink,bold:opt.bold??false,insets:{left:0,right:0,top:0,bottom:0},verticalAlignment:"top"};
 return sh;
}
const bold=(s,v,x,y,w,h,pt,color=C.ink,name="Panel heading")=>txt(s,v,x,y,w,h,pt,{bold:true,color,name});
function note(s,cues,sources=[]){const n=p.slides.items.length; const slot=n<=7?"Aynur • 00:00–07:00":n<=14?"Tuğçe • 07:00–14:00":n<=22?"Sümeyye • 14:00–21:00":"Soru-cevap"; s.speakerNotes.text=makeSpeakerNotesParagraphs({cues:[slot,...cues],sources});}
function base(title,tag,sub="",dark=false){
 const s=p.slides.add(),n=p.slides.items.length;
 s.background.fill=dark?C.dark:C.paper;
 const ink=dark?C.white:C.ink, muted=dark?"#BFD8CD":C.muted, accent=dark?C.lime:C.green;
 bold(s,tag,68,47,1050,26,13,accent,"Section");
 bold(s,title,68,83,1144,64,37,ink,"Title");
 if(sub) txt(s,sub,70,152,1130,56,19,{color:muted,name:"Subtitle"});
 rect(s,70,666,1140,1,dark?"#487066":C.line,"Footer rule");
 txt(s,"Şarj Ağı Planlama",70,679,370,24,11,{color:muted});
 bold(s,String(n).padStart(2,"0"),1161,676,50,26,12,accent,"Slide number");
 return s;
}
async function img(s,file,x,y,w,h,alt){
 const bytes=await fs.readFile(".sunum-build/"+file);
 s.images.add({blob:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),contentType:"image/png",alt,fit:"contain",position:{left:x,top:y,width:w,height:h}});
}
function code(s,locator,excerpt,x,y,w,h,pt=18){
 rect(s,x,y,w,h,C.screen,"Source code background");
 bold(s,locator,x+25,y+19,w-50,29,14,C.lime,"Source file");
 txt(s,excerpt,x+25,y+64,w-50,h-73,pt,{color:C.white,name:"Source code"});
}
function ruleList(s,rows,x,y,w,step=94){
 rows.forEach(([label,explanation],i)=>{
  const top=y+step*i;
  rect(s,x,top,w,1,C.line,"Row rule");
  bold(s,label,x,top+12,w,29,17,C.green);
  txt(s,explanation,x,top+43,w,step-43,17);
 });
}
const localMap="Harita altlığı © OpenStreetMap contributors — https://www.openstreetmap.org/copyright";
{
 const s=p.slides.add();s.background.fill=C.dark;
 await img(s,"map-cover.png",610,0,670,720,"Muğla şarj istasyonları, uygulamadaki gerçek harita");
 rect(s,0,0,638,720,C.dark);
 rect(s,63,210,6,215,C.lime);
 bold(s,"YAPAY ZEKÂ VE KARAR DESTEK SİSTEMLERİ",82,100,520,58,15,C.lime,"Course");
 bold(s,"Şarj Ağı\nPlanlama",82,183,510,174,56,C.white,"Title");
 txt(s,"Elektrikli araçlar için istasyon önerisi\nve yatırım karar desteği",85,377,500,83,22,{color:"#D0E4D8",name:"Subtitle"});
 txt(s,"Aynur Oruçoğlu\nTuğçe Yıldız\nSümeyye Demirkıran",85,505,480,124,18,{color:C.white,name:"Presenters"});
 txt(s,"Harita © OpenStreetMap",1032,683,226,25,12,{color:C.white});
 note(s,["Sürücünün seçimi ile yatırımcının yer seçimi sorusunu söyle. Sağdaki harita uygulamanın Muğla ekranından."],[localMap]);
}
{
 const s=base("Neden bu proje?","PROBLEM");
 rect(s,70,215,552,362,C.panel);
 rect(s,650,215,560,362,C.dark);
 bold(s,"Sürücü",98,250,500,48,26,C.green);
 bold(s,"Nerede şarj edebilirim?",98,322,490,90,32);
 txt(s,"Mesafe, soket uyumu, asgari güç ve fiyat arasında seçim yapar.",100,464,465,91,21);
 bold(s,"Yatırım planlayıcısı",678,250,495,48,26,C.lime);
 bold(s,"Yeni istasyonu nerede incelemeliyim?",678,322,480,113,29,C.white);
 txt(s,"İlçe erişim açığını ve aday tesisin sağlayabileceği kazanımı inceler.",680,464,472,90,21,{color:C.white});
 note(s,["Bir sürücüye en yakın noktanın soketi uymayabilir. Yatırımcı için soru, uygun istasyona erişemeyen ilçenin nasıl önceliklendirileceğidir."]);
}
{
 const s=base("Hangi verileri kullandık?","VERİ","81 il, 12.478 koordinatlı istasyon kaydı ve 973 ilçe merkezi");
 const rows=[["eŞarjRadar","İstasyon konumu, soket, güç ve varsa AC/DC tarife","driver-data.js · province-data.js"],["İl-ilçe koordinatları","İlçe merkezlerinin enlem ve boylamı","province-data.js"],["OpenStreetMap","Aday akaryakıt tesisleri, otoparklar ve harita altlığı","facility-data.js"]];
 rows.forEach(([name,meaning,file],i)=>{
  const y=228+i*129;
  rect(s,70,y,1140,1,C.line);
  bold(s,name,70,y+22,332,43,22,C.green);
  txt(s,meaning,420,y+22,780,37,20);
  txt(s,file,421,y+69,775,31,14,{color:C.muted});
 });
 note(s,["Her iki ekran 81 ili kapsar. Aday tesis taraması pilot ilçelerle sınırlıdır. Tarife verisi proje anlık görüntüsüdür. Canlı müsaitlik okunmaz."],["eŞarjRadar — https://www.esarjradar.com/veri/","AEKHer — https://github.com/AEKHer/il-ilce-koordinat",localMap]);
}
{
 const s=base("Uygulamanın çalışma akışı","MİMARİ","Tarayıcı yerel veriyi kullanır ve isteğe bağlı olarak yol ağına başvurur");
 const seq=[["1","Hazırla","Node.js","Kaynak veriyi dönüştür"],["2","Hesapla","JavaScript","Filtrele, mesafeyi bul, sırala"],["3","Göster","HTML · CSS · Leaflet","Form, sonuç ve harita"]];
 seq.forEach(([no,action,tool,details],i)=>{
  const x=70+i*388;
  rect(s,x,257,354,239,i===1?C.dark:C.panel);
  const ink=i===1?C.white:C.ink, accent=i===1?C.lime:C.green;
  bold(s,no,x+22,280,42,45,25,accent);
  bold(s,action,x+75,277,265,48,27,ink);
  txt(s,tool,x+24,363,306,36,19,{color:accent});
  txt(s,details,x+24,423,306,60,18,{color:ink});
  if(i<2) bold(s,"→",x+353,340,38,45,23,C.green);
 });
 txt(s,"İsteğe bağlı yol hesabı  →  OSRM sürüş mesafesi ve süre döndürür.",71,550,1100,59,19,{color:C.muted});
 note(s,["Tarayıcı hesaplamaları yürütür. Node.js veri hazırlamayı ve yerel sunucuyu sağlar. Harita altlığı ve isteğe bağlı yol hesabı internete bağlıdır."]);
}
{
 const s=base("Yatırım kararı nasıl destekleniyor?","KDS / KARAR MODELİ","Karar verici hedefi, asgari gücü ve kurulabilecek istasyon sayısını seçer");
 ruleList(s,[["Problemi belirle","Mevcut ağa göre hedefi aşan ilçe merkezlerini bul."],["Alternatifleri geliştir","Taranmış tesislerden aday seç ve 1–5 kurulumluk senaryo oluştur."],["Sonuçları karşılaştır","Hedefe yeni giren ilçeleri ve toplam mesafe kazanımını incele. Son kararı planlayıcı verir."]],70,216,1140,123);
 note(s,["KDS akışı, problemi tanımlama, alternatif geliştirme ve karşılaştırma adımlarını kapsar. Bu sunumdaki kurulum sınırı parasal bütçeyi temsil etmez."]);
}
{
 const s=base("Sürücü ekranı","UYGULAMA","Muğla için başlangıç noktası seçilmiş gerçek uygulama görüntüsü");
 await img(s,"driver-slide.png",69,198,735,448,"Muğla sürücü ekranı, harita ve öneri formu");
 ruleList(s,[["Konum","Başlangıç noktasını haritadan veya tarayıcı konumuyla seç."],["Uyumluluk","Soket ve asgari güç tercihini gir."],["Öneri","Önceliği seç ve sonucun gerekçesini oku."]],836,224,368,126);
 note(s,["Yeşil işaretleri, başlangıç ve seçilen istasyon işaretlerini göster. Görüntüde CCS2, 30 kWh ve dengeli tercih seçilmiş."],[localMap,"Yerel uygulama — dist/index.html ve dist/driver.js"]);
}
{
 const s=base("Soket ve güç filtresi","KOD / SÜRÜCÜ","İki koşul birlikte sağlandığında kayıt aday listesine girer");
 code(s,cases[0][2],cases[0][3],70,220,1140,228,20);
 rect(s,70,485,555,109,C.panel);rect(s,651,485,559,109,"#EAE1D7");
 bold(s,"75 kW / CCS2   →   Uygun",92,521,507,50,22,C.green);
 bold(s,"22 kW / Type 2   →   Elenir",673,521,510,50,22,C.ink);
 note(s,["filter her istasyon için bir doğru/yanlış sonucu değerlendirir. İlk karşılaştırma asgari gücü, includes soket listesini kontrol eder. Kod Demosu’nda 50 kW → 100 kW değişimini göster ve Tuğçe’ye geç."],["dist/driver.js — matching()"]);
}
{
 const s=base("Dengeli önerinin formülü","KOD / PUANLAMA","Mesafe ve tarife, kendi ölçütündeki en iyi değere göre oranlanır");
 code(s,cases[1][2],cases[1][3],70,220,1140,243,19);
 bold(s,"Mesafe bileşeni",72,490,531,37,20,C.green);
 txt(s,"(En kısa km + 1) / (aday km + 1)",72,536,530,59,18);
 bold(s,"Fiyat bileşeni",657,490,520,37,20,C.green);
 txt(s,"En düşük tarife / aday tarifesi",658,536,530,59,18);
 txt(s,"Kural tabanlı öneri. İki ağırlık kodda belirlenir ve model eğitimi yapılmaz.",72,608,1120,35,15,{color:C.muted});
 note(s,["minKm ve minCost karşılaştırılabilir adaylardan gelir. Her terimin katsayısı 0,5. Sort yüksek puanı önce verir. Model eğitimi yapılmaz ve ağırlıklar kodda belirlenir."],["dist/driver.js — rankCandidates()"]);
}
{
 const s=base("Öneriyi ekranda nasıl okuruz?","UYGULAMA SONUCU","Muğla örneğinde 30 kWh için gösterilen tahmini ücret");
 rect(s,70,226,496,342,C.white);
 await img(s,"recommendation.png",78,233,480,326,"MİGROS 5M MUĞLA öneri kartı ve tahmini ücret");
 bold(s,"375 TL",630,233,554,109,66,C.green,"Computed amount");
 txt(s,"30 kWh × 12,50 TL/kWh",634,360,550,58,25);
 txt(s,"4,1 km kuş uçuşu mesafe.\nKart, seçilen önceliği ve önerinin gerekçesini gösteriyor.",634,456,552,112,21,{color:C.muted});
 note(s,["kWh enerji, kW güç demektir. Bu ücret ekran görüntüsündeki kayıtlı birim tarifeden hesaplandı. Güncel ücret ve müsaitlik işletmeciden teyit edilir."],["Yerel ekran görüntüsü — Muğla, sürücü ekranı; dist/driver.js — showRecommendation()"]);
}
{
 const s=base("Kuş uçuşu mesafe ve yol ağı","YÖNTEM / MESAFE","Haversine iki koordinat kullanır. OSRM yol ağına göre mesafe ve süre hesaplar");
 code(s,cases[2][2].split("  /")[0],cases[2][3],70,220,724,360,18);
 ruleList(s,[["Haversine","Enlem ve boylam farkı radyana çevrilir. Sonuç kilometredir."],["OSRM","Yol modu, sürücü ekranında ön sıralamadaki ilk 16 adaya kadar ölçer."]],834,229,370,143);
 note(s,["Düz koordinat farkı yerine küresel mesafe kullanılıyor. 12.742 yaklaşık Dünya çapıdır. Yol ağı ölçümü farklı sonuç verebilir. Kod demosunda örnek 8,83 km hesabı gösterilebilir."],["dist/driver.js — distance() ve yol hesabı; dist/province.js — distance()"]);
}
{
 const s=base("Canlı deney: Önceliği değiştir","DEMO / SÜRÜCÜ","Aynı konum, soket ve güçle önerinin sırasını ve gerekçesini karşılaştır",true);
 const xs=[70,459,848];
 ["En yakın","En düşük ücret","Dengeli"].forEach((v,i)=>{
  rect(s,xs[i],235,360,206,i===1?C.lime:"#225448");
  bold(s,v,xs[i]+24,259,310,42,23,i===1?C.ink:C.lime);
  bold(s,i===1?"B istasyonu":"A istasyonu",xs[i]+24,338,315,52,26,i===1?C.ink:C.white);
 });
 txt(s,"Örnek girdi  |  A: 2 km ve 12 TL/kWh   ·   B: 5 km ve 8 TL/kWh",73,496,1130,49,21,{color:C.white});
 txt(s,"Uygulama: Muğla sürücü ekranı  /  Çevrimdışı: Kod Demosu → Dengeli öneri",73,568,1130,54,17,{color:C.lime});
 note(s,["Projede önceliği değiştir, gerçek adayların gerekçesini oku. A ve B, slayttaki kontrollü örnektir. Gerçek aday aynı kalırsa çevrimdışı demoda değişimi göster."]);
}
{
 const s=base("Yatırım paneline kim girebilir?","MİMARİ / YETKİ","Sürücü ekranı açık. Yatırım paneli, yöneticinin hesabını oluşturduğu kişilere açık");
 await img(s,"login-slide.png",70,222,490,360,"Yatırımcı giriş formu");
 ruleList(s,[["Hesap oluşturma","configure-investor.cjs parola özeti ve yatırımcı rolünü saklar."],["Oturum kontrolü","serve-local.cjs paneli ve yatırım dosyalarını geçerli oturumda sunar."],["Çıkış","Sunucu oturumu siler. Panel yeniden giriş ister."]],605,221,600,123);
 note(s,["Yatırımcı bir uygulama rolüdür. Yönetici kullanıcı adını belirler. Sunucu salt ile scrypt parola özeti hesaplar ve HttpOnly çerezle oturumu tanır. Giriş ekranını gösterirken gerçek parolayı yansıtmayın."],["serve-local.cjs, configure-investor.cjs, dist/investor-login.html"]);
}
{
 const s=base("Yatırım paneli","UYGULAMA","Muğla’da ilçe merkezlerinin uygun şarj ağına erişimi");
 await img(s,"province-slide.png",70,199,640,451,"Muğla yatırım paneli ve ilçe senaryosu");
 const measures=[["13","İncelenen ilçe merkezi"],["215","Bu ildeki uygun DC kaydı"],["1","15 km hedefini aşan ilçe merkezi"]];
 measures.forEach(([value,label],i)=>{
  const y=218+i*141;
  bold(s,value,761,y,160,76,49,C.green,"Value");
  txt(s,label,920,y+17,287,65,19);
  if(i<2) rect(s,761,y+101,447,1,C.line);
 });
 note(s,["Sayılar görüntüdeki Muğla senaryosuna ait. 50 kW ve CCS2 ön taramasında 15 km eşiği kullanılıyor."],[localMap,"Yerel uygulama — dist/province.html?il=mugla"]);
}
{
 const s=base("15 km hedefi hangi ilçeyi öne çıkarıyor?","PROJE VERİSİ","Muğla, 50 kW ve CCS2 filtresi, kuş uçuşu mesafe");
 const x=270, y=255,w=800, unit=w/25;
 rect(s,x+unit*15,y-14,3,278,C.green,"15 km threshold");
 bold(s,"15 km hedef",x+unit*15-50,y-55,210,36,16,C.green);
 for(const [i,name,v,color] of [[0,"Kavaklıdere",22.064,"#986015"],[1,"Ortaca",2.984,C.green]]){
  const yy=y+46+i*127;
  bold(s,name,70,yy+10,192,42,20);
  rect(s,x,yy,unit*v,58,color,"Distance bar");
  bold(s,v.toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+" km",x+unit*v+14,yy+10,145,42,19,C.ink,"Distance label");
 }
 txt(s,"Kavaklıdere’nin mesafesi 22,06 km. Hedef 25 km olursa sınıflandırma değişir.",72,563,1100,60,19,{color:C.muted});
 note(s,["İki ilçe aynı koşulla karşılaştırılıyor. 15 km sabit yasal sınır değil, proje senaryosu. Mesafe aynı kalırken hedef değişebilir. Sümeyye’ye geç."],["dist/district-coverage.csv — Muğla, Kavaklıdere ve Ortaca satırları"]);
}
{
 const s=base("Aday tesis sonuç tablosu","UYGULAMA SONUCU","Kavaklıdere’deki ön taramada bir akaryakıt tesisi incelemeye çıkıyor");
 await img(s,"facilities-slide.png",70,202,1140,281,"Kavaklıdere yeni kurulum adayları tablosu");
 bold(s,"22,1 km",80,508,325,67,35,C.ink,"Existing distance");
 bold(s,"3,9 km",445,508,325,67,35,C.ink,"Candidate distance");
 bold(s,"18,2 km",811,508,330,67,35,C.green,"Distance gain");
 txt(s,"Mevcut istasyona mesafe",81,584,340,46,17,{color:C.muted});
 txt(s,"Aday tesise mesafe",446,584,340,46,17,{color:C.muted});
 txt(s,"Potansiyel kazanım",813,584,340,46,17,{color:C.muted});
 note(s,["Tabloda aday tesisin türünü, OSM kaydını ve saha doğrulaması uyarısını göster. Bu örnek bir kurulum kararı değildir. Değerler arayüzün tek ondalıklı gösteriminden alınmıştır."],["Yerel yatırım ekranı — Kavaklıdere, 50 kW, 15 km, kuş uçuşu"]);
}
{
 const s=base("Aday puanında hangi ölçütler var?","KOD / YATIRIM","Yol ağı ve kuş uçuşu modları farklı ağırlıklar kullanır");
 code(s,cases[3][2],cases[3][3],70,213,1140,195,21);
 const weights=[["%55","Mesafe kazanımı"],["%30","Süre kazanımı"],["%15","Kullanım bilgisi"]];
 weights.forEach(([pct,label],i)=>{
  const x=72+i*384;
  bold(s,pct,x,447,335,62,40,C.green,"Weight");
  txt(s,label,x,522,355,48,20);
 });
 txt(s,"Yol ağı ağırlıkları yukarıda. Kuş uçuşunda %85 mesafe ve %15 kullanım bilgisi uygulanır.",72,601,1140,40,16,{color:C.muted});
 note(s,["distanceBenefit göreli kazanım, timeBenefit göreli süre kazanımı, ease belgelenmiş kamusal erişim ve 24/7 bilgisinden oluşur. Kod demosunda yol 0,370 ve kuş uçuşu 0,415 değerlerini göster."],["dist/province.js — render()"]);
}
{
 const s=base("Bir kurulumla Kavaklıdere hedefe giriyor","KDS / SENARYO SONUCU","Muğla, 50 kW CCS2 ve 15 km kuş uçuşu hedefi");
 await img(s,"scenario-slide.png",70,211,707,414,"Güncel yatırım senaryosu ekranı, Kavaklıdere seçili");
 bold(s,"12 / 13  →  13 / 13",807,246,395,78,32,C.green);
 txt(s,"Hedef içinde kalan ilçe merkezi",809,325,397,63,18);
 bold(s,"22,1 → 3,9 km",807,417,395,64,31,C.green);
 txt(s,"Kavaklıdere erişim mesafesi",809,483,395,52,19);
 note(s,["Bir kurulum seçin. Kavaklıdere akaryakıt tesisini ekleyin. 18,2 km mesafe kazanımını ve kapsamanın 12’den 13’e çıktığını gösterin. Bunlar senaryo değerleridir, saha onayı ayrı yapılır."],["dist/investment-scenario.js ve Muğla yatırım senaryosu ekran görüntüsü"]);
}
{
 const s=base("Mesafe kazanımı nasıl hesaplanıyor?","KOD / SENARYO","Her ilçe için mevcut istasyon ve senaryodaki tesisler arasından en yakın seçenek alınır");
 code(s,"investment-scenario.js  /  evaluateInvestment()", "const before = row.nearest?.km ?? Infinity;\nconst after = Math.min(before, ...sites.map(site =>\n  scenarioDistances.get(site.id).get(row.name)\n));",70,224,1140,230,20);
 bold(s,"Hedefe yeni giren ilçe",70,483,543,42,21,C.green);
 txt(s,"Önce > hedef ve sonra ≤ hedef",70,536,543,52,19);
 bold(s,"Toplam kazanım",652,483,550,42,21,C.green);
 txt(s,"İlçe başına önce − sonra farklarının toplamı",652,536,550,60,19);
 note(s,["İki tesis aynı ilçeye fayda sağlıyorsa minimum mesafeyi kullanırız. Böylece kazanımlar çifte sayılmaz. Mevcut mesafesi bilinmeyen bir ilçede kilometre farkı toplama eklenmez."],["dist/investment-scenario.js:25–40"]);
}
{
 const s=base("Sistem hangi tesisi önce öneriyor?","KDS / ALTERNATİF SIRALAMA","Her adımda mevcut seçime bir aday eklenir ve senaryo tekrar hesaplanır");
 code(s,"investment-scenario.js  /  rankInvestments()", ".sort((a,b) => b.newlyCovered - a.newlyCovered ||\n  b.gain - a.gain ||\n  scenarioLabel(a.site).localeCompare(scenarioLabel(b.site), \"tr\"))",70,219,1140,210,20);
 ruleList(s,[["Öncelikli ölçüt","Hedef içine yeni giren ilçe sayısı"],["Eşitlik ölçütü","İlçelerin toplam mesafe kazanımı"]],70,455,1140,86);
 note(s,["Bu açgözlü bir sezgiseldir. Seçilen adayları sabit tutup en iyi sıradaki adayı ekler. Bütün tesis kombinasyonlarını denemediği için küresel optimum garantisi vermez. Farklı tercihler için yatırımcı adayları elle seçebilir."],["dist/investment-scenario.js:43–47 ve Senaryo öner düğmesi"]);
}
{
 const s=base("TOPSİS neyi ölçüyor?","KOD / KORİDOR PİLOTU","Adayın ideal çözüme göre konumu, pozitif ve negatif ideale uzaklığıyla ölçülür");
 code(s,cases[4][2],cases[4][3],70,210,725,300,17);
 rect(s,831,210,378,300,C.panel);
 bold(s,"0,75",856,244,325,85,55,C.green,"Worked score");
 txt(s,"p = 0,2   İdeal en iyiye uzaklık\nn = 0,6   İdeal en kötüye uzaklık",858,363,330,91,17);
 txt(s,"Örnek puan  |  0,6 / (0,2 + 0,6). Pilot ölçütleri kapsama, ek uğrama ve varsa trafik.",73,558,1130,68,20,{color:C.muted});
 note(s,["TOPSİS önce normalize eder, ağırlıklar ve ideal noktaları bulur. p ve n bu noktalara uzaklıktır. 0,75, elle hesap örneğidir. Kod Demosu’nun iki adaylı örneği ayrı bir deneydir. Güncel ilçe paneli kendi ağırlıklı toplamını kullanır."],["dist/app.js — topsis() ve rank(); README.md — koridor çalışması"]);
}
{
 const s=base("Canlı deney: Erişim hedefini değiştir","DEMO / YATIRIM","Kavaklıdere için ölçülen mesafe aynı kalırken senaryo sonucu değişir",true);
 bold(s,"15 km",75,252,451,118,66,C.lime,"First threshold");
 bold(s,"25 km",676,252,451,118,66,C.lime,"Second threshold");
 bold(s,"Hedefi aşıyor",80,382,494,60,28,C.white);
 bold(s,"Hedef içinde",680,382,495,60,28,C.white);
 bold(s,"→",510,276,130,77,48,C.white);
 rect(s,80,499,1120,1,"#6A9688");
 txt(s,"Muğla → Kavaklıdere → 50 kW → hedefi 15’ten 25 km’ye çıkar",81,530,1125,53,22,{color:C.white});
 txt(s,"Çevrimdışı gösterim  /  Kod Demosu → Mesafe ve eşik",82,599,1120,29,15,{color:C.lime});
 note(s,["Yatırım sekmesinde önce 15 km’yi göster, 25 km’ye geç, sonra 15 km’ye dön. Yol hesabı zaman alırsa kuş uçuşunda kal. Artan eşiğin coğrafi mesafeyi değiştirmediğini vurgula."]);
}
{
 const s=base("Sonuçları nasıl kullanıyoruz?","KAPANIŞ");
 ruleList(s,[["Sürücü önerisi","Soket, güç, mesafe ve fiyata göre gerekçeli istasyon seçimi."],["Yatırım ön taraması","İlçe erişim açığı ve incelenecek aday tesisler."],["Doğrulama","Güncel fiyat ve müsaitlik işletmeciden, saha uygunluğu ve şebeke kapasitesi yerinde doğrulanır."]],70,206,1140,127);
 note(s,["Projeyi tek cümlede özetle. Model eğitimi yapılmadığını, önerinin kurallar ve ağırlıklı hesaplarla üretildiğini sorulursa söyle. Soruları al."]);
}
{
 const s=base("Teknolojiler ve görevleri","EK / TEKNİK SORULAR");
 ruleList(s,[["HTML, CSS, JavaScript","Formlar ve tablolar, görünüm, tarayıcıdaki filtre ve karar hesapları."],["Node.js ve yerel HTTP sunucusu","Dosyaları sunar, yatırımcı hesabını ve oturumu doğrular. Hesap özeti yerel dosyada tutulur."],["Leaflet, OpenStreetMap, OSRM","Etkileşimli harita, harita altlığı ve tesis verisi, isteğe bağlı yol mesafesi ve süre."],["JSON, CSV ve doğrulama betikleri","Kaynak aktarımı, indirilebilir tablolar ve çıktıların kontrolü."]],70,187,1140,109);
 note(s,["Ek slayt. Uygulama HTML/CSS/JavaScript ve Node.js kullanır. Geliştirme için VS Code, demo için Chrome. Uygulama hesabı ilişkisel veritabanı kullanmaz."]);
}
{
 const s=base("Kodda hangi dosya nerede açılır?","EK / KOD HARİTASI");
 ruleList(s,[["Sürücü  /  driver.js","matching() uyumluluk; rankCandidates() fiyat ve mesafe sırası."],["İlçe analizi  /  province.js","buildRows() yakın istasyonlar; candidateSites() tesis adayları; render() tesis puanı."],["Yatırım senaryosu  /  investment-scenario.js","evaluateInvestment() önce/sonra; rankInvestments() öneri sırası."],["Sunucu ve eski pilot","serve-local.cjs oturum denetimi; configure-investor.cjs hesap; app.js pilot TOPSİS."]],70,187,1140,109);
 note(s,["Ek slayt. Hocanın sorduğu dosya veya fonksiyona doğrudan geçin. build-driver-data.cjs ve build-province-data.cjs veri üretir. verify-province.cjs kapsama ve aday CSV çıktılarını denetler."]);
}
await fs.mkdir(".sunum-build/kds-render",{recursive:true});
for(const [i,s] of p.slides.items.entries()){
 const png=await p.export({slide:s,format:"png",scale:1});
 await fs.writeFile(".sunum-build/kds-render/slide-"+String(i+1).padStart(2,"0")+".png",new Uint8Array(await png.arrayBuffer()));
}
await (await PresentationFile.exportPptx(p)).save("Sunum/Şarj Ağı Planlama - KDS Güncel.pptx");


