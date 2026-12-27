# Şarj Ağı Planlama

Uygulama iki sayfadan oluşur.

- dist/index.html ve dist/driver.js — 81 ilde şarj istasyonu önerisi. Konum, soket ve güç filtresi, tahmini şarj ücreti ve isteğe bağlı OSRM sürüş mesafesi.
- dist/province.html ve dist/province.js — yatırım karar destek paneli. 973 ilçe merkezi, erişim açığı ve kaynaklı yeni kurulum adayları.

Sürücü ekranı varsayılan olarak İstanbul'u açar. Seçili ilde araç soketi ve asgari güçle eşleşen istasyonları karşılaştırır. Tahmini şarj ücreti kWh miktarı ile Type2 için AC, CCS2 ve CHAdeMO için DC tarifesinin çarpımıdır. Fiyata göre sıralamalar yalnızca tarifesi bulunan kayıtları kullanır.

Dengeli puan, karşılaştırılan adaylar arasında `0.5 × (en kısa km + 1) / (aday km + 1) + 0.5 × en düşük ücret / aday ücret` olarak hesaplanır. Yol hesabı istendiğinde ilk 16 aday ve başlangıç noktası OSRM'ye gönderilir, yol bilgisi dönen adaylar yeniden sıralanır. En iyi aday için yol tarifi bağlantısı verilir. Canlı müsaitlik ve güncel fiyat işletmeciden kontrol edilir.

`dist/driver-data.js` eŞarjRadar il JSON dosyalarının koordinat ve tarife alanlarını içerir. Veriyi yenilemek için eŞarjRadar `/api/iller.json` listesini `iller.json`, il dosyalarını `kds-recommend-<il-slug>.json` ve AEKHer `cities.json` dosyasını `kds-districts.json` adıyla aynı klasöre kaydedin. Sırasıyla `node build-driver-data.cjs <klasör>`, `node build-province-data.cjs <klasör>` ve `node verify-province.cjs` çalıştırın.

Yönetim ekranında yol hesabı sonrası aday puanı %55 göreli mesafe kazanımı, %30 göreli sürüş süresi kazanımı ve %15 belgelenmiş kullanım kolaylığıdır. Kullanım puanı OSM halka açık erişim ve 24 saat açık kayıtlarından eşit pay alır. Alanların boş olması erişimin doğrulanması gerektiğini ifade eder. Kuş uçuşu modunda mesafe %85, kayıtlı kullanım kolaylığı %15 ağırlıktadır. Varsayılan %55/30/15 ve %85/15 ağırlıkları proje tercihidir. Yönetim ekranı bir karar destek görünümüdür, uygulama içinde ek bir kullanıcı rolü doğrulaması yoktur.

## Önceki koridor çalışması


Bu ders projesi yedi ildeki pilot koridorlarda yeni hızlı şarj istasyonu için öncelikli arama bölgelerini belirler. Antalya, İzmir, Isparta, Muğla, Burdur, Aydın ve Afyonkarahisar dahildir.

## Veri ve aday üretimi

dist/stations.csv, eŞarjRadar il tablolarından alınan 50 gerçek DC kaydını içerir. Bunlar mevcut ağın referans noktalarıdır. Tesis adı, ilçe, koordinat, güç, soket sayısı, kayıt numarası ve kaynak URL satır bazında bulunur.

Varsayılan pilot istasyon sırasındaki ardışık çiftlerin kuş uçuşu mesafesi Haversine formülüyle ölçülür. En uzun üç farklı aralığın koordinat orta noktalarından A1–A3 arama bölgeleri üretilir. Haritada bu yaklaşık merkezler işaretlenir. Aday bölge mevcut istasyon kaydı veya belirlenmiş bir parsel değildir. Koordinat, karayolunun üzerinde olmayabilir. Yol bağlantısı, mevcut tesis durumu, mülkiyet, şebeke uygunluğu ve maliyet saha çalışması gerektirir. Seçili pilot istasyonlar tam il envanterini kapsamaz.

## Karar modeli

Her aday tek başına değerlendirilir. Sistem adayı en az ek uğrama maliyetine sahip istasyon aralığına ekler ve en uzun aralığın değişimini, hedef eşiği aşan toplam mesafenin değişimini ve ek uğrama maliyetini hesaplar. TOPSİS varsayılan olarak %70 kapsama ve %30 erişim kullanır. Eşik aşımı varsa kapsama ağırlığı iki kapsama ölçütüne eşit dağılır. KGM yıllık ortalama günlük trafik değerleri bütün adaylar için girilip trafik ağırlığı artırılırsa bu ölçüt de analize katılır.

Kuş uçuşu, ön tarama yöntemidir. OSRM seçeneği noktaları yol ağına bağlayarak yol mesafesi ve tahmini ek sürüş süresi hesaplar. OSRM güzergâhı belirli bir devlet yoluna sabitlemez. OSRM hesabı aday koordinatının parsel uygunluğunu doğrulamaz.

60 km, AB AFIR Madde 3 doğrultusunda TEN-T çekirdek ağı için karşılaştırma eşiğidir. 40 km bir proje senaryosudur. Araç modülünde kullanıcı batarya, tüketim, pil payı ve hız değerlerini girebilir. %80–20 menzili, batarya kapasitesinin %60’ına karşılık gelen enerjinin tüketim değerine bölünmesiyle bulunur ve planlama eşiği olarak uygulanabilir. Togg T10X’in 180 kW DC koşulunda %20–80 için 28 dakika örneği üretici referansıdır. Bu süre aday puanına doğrudan girmez.

## Kaynak ve çıktı dosyaları

- corridor-study.html — önceki koridor çalışmasının arayüz şablonu
- dist/stations.js — referans istasyonların uygulama verisi
- dist/app.js — aday üretimi, Leaflet, OSRM, menzil ve TOPSİS
- dist/stations.csv — mevcut ağ referans verisi
- dist/pilot-results.csv — 40 ve 60 km eşiklerinde 42 aday-senaryo sonucu ve yaklaşık koordinatları
- verify-and-export.cjs — doğrulama ve CSV üretimi

Ana uygulama dist/index.html dosyasından bir tarayıcıda açılabilir. Harita altlığı ve OSRM hesabı için internet gerekir. CSV dosyalarını yeniden üretmek için Node.js ile node verify-and-export.cjs çalıştırılır.

Araştırma kaynakları: https://doi.org/10.3390/en14102756 , https://dergipark.org.tr/en/pub/konjes/article/1709436 , https://www.nrel.gov/docs/fy23osti/87100.pdf ve https://eur-lex.europa.eu/eli/reg/2023/1804/oj/eng .

## İl geneli tarama

province.html ilçe merkezinden mevcut CCS2 istasyonuna erişimi karşılaştırır. 81 ildeki 973 ilçe merkezi yer alır. İl seçimi iki ekranda da aynı envanteri kullanır. İstasyonlar eŞarjRadar il JSON dosyalarından, merkezler AEKHer il-ilçe-koordinat açık veri setinden gelir.

İlçe öncelik tablosu, seçili güç seviyesinde 15 km varsayılan erişim hedefini aşan merkezleri öne çıkarır. Bu eşik değiştirilebilir. İlk tarama Haversine mesafesiyle yapılır. Seçili ilçede OSRM, kuş uçuşu en yakın sekiz referans noktası ve haritada görünen aday tesislerin sürüş mesafesini ölçer. İlçe sıralaması kuş uçuşu özetini korur. Olası sınır etkisini azaltmak için 81 ilin ağı birlikte kullanılır.

Aday tesisler, seçilen öncelikli ilçelerin ve bazı karşılaştırma ilçelerinin çevresinde taranmış OpenStreetMap akaryakıt tesisleri ve otoparklarıdır. İstasyon envanterindeki herhangi bir kayda 200 metreden yakın olan tesisler elenir. 60 metreden yakın tekrarlar birleştirilir. Adayın merkezden uzaklığı ve olası mesafe kazanımı gösterilir. Uygunluk, şebeke kapasitesi, kullanım hakkı, mevcut kurulum durumu ve kapasite ihtiyacı ayrıca doğrulanmalıdır. Tarama yapılmayan ilçeler tabloda belirtilir.

- dist/province-data.js — 81 il için referans ağ ve ilçe merkezleri
- dist/facility-data.js — kaynak kimlikli OSM tesis kayıtları
- dist/district-coverage.csv — 50 kW CCS2 ve 15 km eşikle bütün ilçe merkezlerinin ön taraması
- dist/candidate-facilities.csv — taranan ilçelerde elenmemiş tesis adayları
- dist/province.js — harita, kapsam analizi ve OSRM entegrasyonu
- verify-province.cjs — doğrulama ve iki CSV’nin üretimi

Kaynaklar: https://www.esarjradar.com/veri/ , https://github.com/AEKHer/il-ilce-koordinat ve https://www.openstreetmap.org/copyright .

## Yatırım senaryosu

Yönetim panelinde aday tesisleri elle seçin veya kurulum adedi sınırı altında senaryo önerisi alın. Her ilçe için yatırım sonrası mesafe, mevcut en yakın uygun CCS2 istasyonuyla seçilen tesislerin mesafelerinin minimumudur. Böylece aynı ilçeye yarayan iki tesisin faydası iki kez sayılmaz. Öneri her adımda hedefe giren ilçe sayısını, eşitlikte toplam mesafe kazanımını değerlendirir. Hesap kuş uçuşu mesafeye ve seçili ildeki mevcut pilot tesis kayıtlarına dayanır. Kurulum sayısı, parasal maliyet veya saha uygunluğu tahmini değildir.

## Yatırımcı hesapları

Sürücü ekranı açıktır. Yatırımcı hesabı oluşturmak için proje klasöründeki Yatirimci Hesabi Olustur.cmd dosyasını çalıştırın. Yönetici kullanıcı adını belirler ve ekranda bir kez gösterilen parolayı yetkilendirdiği kişiye verir. Aynı kullanıcı adıyla aracı tekrar çalıştırmak parolayı yeniler ve eski oturumları geçersiz kılar. Parola özeti .investor-accounts.json içinde web kökünün dışında saklanır. Dosyayı paylaşmayın.

Giriş kontrolü yerel Node.js sunucusunda yapılır. Paneli Projeyi Ac.cmd üzerinden açın. Yatırım paneli, yatırım dosyaları ve indirmeleri oturum ister. İnternette gerçek yayın için HTTPS ve sunucu tarafında aynı erişim kontrolü gerekir. Bu projeyi statik dist yüklemesiyle yayımlamak yatırım erişimini korumaz.

