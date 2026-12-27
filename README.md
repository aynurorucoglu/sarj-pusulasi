# Elektrikli Araç Şarj İstasyonu Karar Destek Sistemi

Türkiye’de elektrikli araç sürücülerinin şarj istasyonu seçmesine ve yatırımcıların yeni kurulum bölgelerini önceliklendirmesine yardımcı olan bir ders projesi.

- **Sürücü ekranı** 81 ildeki istasyonları soket tipi ve asgari güce göre filtreler. Tahmini şarj maliyetini ve isteğe bağlı sürüş mesafesini gösterir.
- **Yatırım paneli** 973 ilçe merkezinin CCS2 istasyonlarına erişimini karşılaştırır. Erişim açığı olan ilçeleri, aday tesisleri ve kurulum senaryolarını gösterir.

## İndirme ve çalıştırma

Git ile klonlayın veya GitHub’da **Code → Download ZIP** seçeneğiyle indirip arşivi çıkarın.

```bash
git clone https://github.com/aynurorucoglu/kds-elektrikli-araba-sarj-istasyonu.git
cd kds-elektrikli-araba-sarj-istasyonu
```

Node.js 24 ve güncel bir tarayıcı kullanın. Uygulama paket kurulumu gerektirmez. Proje klasöründe şu komutu çalıştırın ve tarayıcıda [sürücü ekranını](http://127.0.0.1:8765/) açın. Harita ve isteğe bağlı rota hesabı için internet bağlantısı gerekir.

```bash
node .investor-stage/serve-local.cjs
```

Yatırım panelini denemek için ayrı bir terminalde, yine proje klasöründe bir yerel hesap oluşturun.

```bash
node .investor-stage/configure-investor.cjs yatirimci
```

Komutun gösterdiği parolayla [yatırım paneline](http://127.0.0.1:8765/province.html) giriş yapın. Hesap kaydı yerelde oluşturulur ve Git tarafından yok sayılır.

## Proje dosyaları

| Klasör | İçerik |
| --- | --- |
| [`.investor-stage/`](.investor-stage/) | Çalıştırılacak uygulama, yerel sunucu, hesap oluşturma aracı ve test |
| [`.investor-stage/dist/`](.investor-stage/dist/) | Sürücü ve yatırım ekranları, uygulama verileri ve CSV çıktıları |
| [`.nationwide-stage/`](.nationwide-stage/) | Veri üretme ve doğrulama betikleri |
| [`.nationwide-data/`](.nationwide-data/) | İstasyon ve ilçe girdileri |
| [`Sunum/`](Sunum/) | PowerPoint sunumları, kod demosu ve prova rehberleri |

Mevcut yatırımcı giriş testini temiz bir kopyada `node .investor-stage/test.cjs` ile çalıştırabilirsiniz. Test, geçici bir yatırımcı hesabı oluşturur ve sonunda yerel hesap dosyasını siler.

## Veri kaynakları

- Şarj istasyonu konumları ve tarife verileri. [eŞarjRadar](https://www.esarjradar.com/veri/)
- İl ve ilçe merkezi koordinatları. [AEKHer il-ilçe-koordinat](https://github.com/AEKHer/il-ilce-koordinat)
- Aday tesis ve harita verileri. [OpenStreetMap](https://www.openstreetmap.org/copyright)
- İsteğe bağlı sürüş mesafesi ve süresi. [OSRM](https://project-osrm.org/)

Tahmini tarifeleri ve istasyon durumunu işletmeciden doğrulayın. Aday tesislerin şebeke, mülkiyet ve saha uygunluğunu ayrıca değerlendirin. Model ve veri üretimi için [teknik dokümana](.nationwide-stage/README.md) bakın.
