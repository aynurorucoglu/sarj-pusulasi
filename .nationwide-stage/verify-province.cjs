const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const dist=path.join(__dirname,"dist");
const read=file=>fs.readFileSync(path.join(dist,file),"utf8");
const html=read("province.html");
const window={};
const shared={window};
vm.runInNewContext(read("province-data.js"),shared);
vm.runInNewContext(read("facility-data.js"),shared);
const data=window.provinceData;
vm.runInNewContext(read("driver-data.js"),shared);
assert.equal(Object.keys(data).length,81);
assert.deepEqual(Object.keys(data),Object.keys(window.driverData));
for (const [key,city] of Object.entries(data)) {
  assert.equal(city.stations.length,window.driverData[key].stations.length,key);
}
const facilities=window.facilityData;
const exportRows=[["İl","İlçe","Merkez enlem","Merkez boylam","En yakın uygun kayıt","Mesafe (km, kuş uçuşu)","50 kW / CCS2","15 km hedefi"]];
const siteRows=[["İl","İlçe","Ad","Tür","Enlem","Boylam","OSM kaydı","Mesafe (km, kuş uçuşu)"]];
const counts={};
for (const [key,province] of Object.entries(data)) {
  const nodes={};
  const get=id=>{
    assert.ok(html.includes('id="'+id+'"'),id);
    return nodes[id]??={value:({radius:"15","province-power":"50"})[id]??"",validity:{valid:true},addEventListener(){}};
  };
  const sandbox={window,URLSearchParams,location:{search:"?il="+key},document:{getElementById:get}};
  vm.runInNewContext(read("province.js"),sandbox);
  const rows=vm.runInNewContext("rows",sandbox);
  assert.equal(rows.length,province.centers.length);
  assert.equal(nodes["province-links"].value,key);
  assert.equal((nodes["province-links"].innerHTML.match(/<option /g)||[]).length,81);
  assert.equal(new Set(rows.map(r=>r.name)).size,rows.length);
  assert.ok(rows.every(row=>row.nearest&&row.nearest.station[4]>=50&&row.nearest.station[5].includes("CCS2")));
  assert.ok(rows.every((row,index)=>index===0||rows[index-1].nearest.km>=row.nearest.km));
  for (const row of rows) {
    exportRows.push([province.name,row.name,...row.coords,row.nearest.station[1],row.nearest.km.toFixed(3),"CCS2",row.nearest.km>15?"Aşıyor":"İçinde"]);
    sandbox.districtName=row.name;
    const candidates=vm.runInNewContext("candidateSites(rows.find(row=>row.name===districtName))",sandbox);
    for (const site of candidates) {
      assert.match(site.id,/^(node|way)\/\d+$/);
      siteRows.push([province.name,row.name,site.name,site.type,site.lat,site.lon,"https://www.openstreetmap.org/"+site.id,site.km.toFixed(3)]);
    }
    counts[key]=(counts[key]??0)+candidates.length;
  }
  if(key==="mugla") {
    for (const name of ["Bodrum","Menteşe","Milas","Kavaklıdere"]) {
      const row=rows.find(item=>item.name===name);
      assert.ok(row,name);
      console.log(name,row.nearest.km.toFixed(3),row.nearest.station[1]);
    }
  }
}
const save=(name,rows)=>fs.writeFileSync(path.join(dist,name),"\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(";")).join("\r\n")+"\r\n");
save("district-coverage.csv",exportRows);
save("candidate-facilities.csv",siteRows);
console.log("İller:",Object.keys(data).length,"İlçeler:",exportRows.length-1,"Adaylar:",siteRows.length-1);

