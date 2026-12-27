const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const dir = process.argv[2] || os.tmpdir();

const read = name => JSON.parse(fs.readFileSync(path.join(dir,name),"utf8").replace(/^\uFEFF/,""));
const districts = read("kds-districts.json");
const cities = read("iller.json").iller;
if (cities.length !== 81 || new Set(cities.map(city => city.slug)).size !== 81) {
  throw new Error("81 benzersiz il kaydı gerekli.");
}
const data = {};
const finiteCoord = (lat,lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat>=35 && lat<=43 && lon>=25 && lon<=46;
for (const {slug:key,ad:name} of cities) {
  const source = read("kds-recommend-"+key+".json");
  if (source.il !== name) throw new Error("İl adı eşleşmedi: "+key);
  const centers = districts.filter(row=>row.il===name && finiteCoord(+row.lat,+row.lon)).map(row=>[row.ilce,+row.lat,+row.lon]);
  const stations = source.istasyonlar.filter(row=>finiteCoord(row.enlem,row.boylam)).map(row=>[
    row.epdkNo,row.ad,row.enlem,row.boylam,row.gucKw || 0,row.soketler || []
  ]);
  if (!centers.length || !stations.length) throw Error("Eksik veri: "+name);
  data[key]={name,date:source.guncellendi,centers,stations};
  console.log(name,centers.length,stations.length);
}
if (Object.values(data).reduce((count,city)=>count+city.centers.length,0) !== districts.length) {
  throw new Error("Tüm ilçe koordinatları il kayıtlarına eşleşmedi.");
}
fs.writeFileSync(path.join(__dirname,"dist","province-data.js"),"window.provinceData = "+JSON.stringify(data)+";\n");

