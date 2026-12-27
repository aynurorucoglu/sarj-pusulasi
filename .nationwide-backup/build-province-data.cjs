const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const dir = process.argv[2] || os.tmpdir();
const names = {mugla:"Muğla",antalya:"Antalya",izmir:"İzmir",isparta:"Isparta",burdur:"Burdur",aydin:"Aydın",afyonkarahisar:"Afyonkarahisar"};
const read = name => JSON.parse(fs.readFileSync(path.join(dir,name),"utf8").replace(/^\uFEFF/,""));
const districts = read("kds-districts.json");
const data = {};
const finiteCoord = (lat,lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat>=35 && lat<=43 && lon>=25 && lon<=46;
for (const [key,name] of Object.entries(names)) {
  const source = read("kds-"+key+".json");
  const centers = districts.filter(row=>row.il===name && finiteCoord(+row.lat,+row.lon)).map(row=>[row.ilce,+row.lat,+row.lon]);
  const stations = source.istasyonlar.filter(row=>finiteCoord(row.enlem,row.boylam)).map(row=>[
    row.epdkNo,row.ad,row.enlem,row.boylam,row.gucKw || 0,row.soketler || []
  ]);
  if (!centers.length || !stations.length) throw Error("Eksik veri: "+name);
  data[key]={name,date:source.guncellendi,centers,stations};
  console.log(name,centers.length,stations.length);
}
fs.writeFileSync(path.join(__dirname,"dist","province-data.js"),"window.provinceData = "+JSON.stringify(data)+";\n");

