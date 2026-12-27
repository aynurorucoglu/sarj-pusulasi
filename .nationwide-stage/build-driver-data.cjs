const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const sourceDir = process.argv[2] || os.tmpdir();
const cities = JSON.parse(fs.readFileSync(path.join(sourceDir, "iller.json"), "utf8")).iller;
if (cities.length !== 81 || new Set(cities.map(city => city.slug)).size !== 81) {
  throw new Error("81 benzersiz il kaydı gerekli.");
}
const price = value => Number.isFinite(value) && value > 0 ? value : null;
const data = Object.fromEntries(cities.map(({ slug: city, ad: name }) => {
  const source = JSON.parse(fs.readFileSync(path.join(sourceDir, "kds-recommend-" + city + ".json"), "utf8"));
  if (source.il !== name) throw new Error("İl adı eşleşmedi: " + city);
  const stations = source.istasyonlar
    .filter(row => Number.isFinite(row.enlem) && Number.isFinite(row.boylam)
      && row.enlem >= 35 && row.enlem <= 43 && row.boylam >= 25 && row.boylam <= 46)
    .map(row => [
      row.epdkNo, row.ad, row.enlem, row.boylam, row.gucKw || 0, row.soketler || [],
      row.operator, row.ilce, price(row.fiyat?.ac), price(row.fiyat?.dc)
    ]);
  if (!stations.length) throw new Error("Koordinatlı istasyon bulunamadı: " + city);
  console.log(source.il, source.guncellendi, stations.length);
  return [city, {name: source.il, date: source.guncellendi, stations}];
}));

fs.writeFileSync(path.join(__dirname, "dist", "driver-data.js"), "window.driverData = " + JSON.stringify(data) + ";\n");
