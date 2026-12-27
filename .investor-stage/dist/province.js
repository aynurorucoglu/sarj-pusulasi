"use strict";
const $ = id => document.getElementById(id);
const data = window.provinceData;
const requested = new URLSearchParams(location.search).get("il");
const key = Object.hasOwn(data,requested) ? requested : "mugla";
const province = data[key];
const facilities = window.facilityData?.[key] ?? {};
const allStations = Object.values(data).flatMap(item=>item.stations);
const format = (value,digits=1) => value.toLocaleString("tr-TR",{maximumFractionDigits:digits});
const km = value => Number.isFinite(value) ? format(value)+" km" : "—";
const radians = degree => degree*Math.PI/180;
const escapeHtml = value => String(value).replace(/[&<>"']/g, char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const position = station => station.slice(2,4);
const center = district => district.slice(1,3);
const point = facility => [facility.lat,facility.lon];

function distance([lat1,lon1],[lat2,lon2]) {
  const h = Math.sin(radians(lat2-lat1)/2)**2
    + Math.cos(radians(lat1))*Math.cos(radians(lat2))*Math.sin(radians(lon2-lon1)/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
function matchesPower(station,power) {
  return station[4]>=power && station[5].includes("CCS2");
}
function buildRows(centers,stations,power) {
  const eligible = stations.filter(station=>matchesPower(station,power));
  return centers.map(district=>{
    const nearby = eligible.map(station=>({station,km:distance(center(district),position(station))}))
      .sort((a,b)=>a.km-b.km).slice(0,8);
    return {name:district[0],coords:center(district),nearby,nearest:nearby[0]};
  }).sort((a,b)=>(b.nearest?.km??Infinity)-(a.nearest?.km??Infinity));
}
function candidateSites(district) {
  const found = (facilities[district.name]??[]).map(site=>({...site,km:distance(district.coords,point(site))}))
    .filter(site=>Number.isFinite(site.km) && !allStations.some(station=>distance(point(site),position(station))<.2))
    .sort((a,b)=>a.km-b.km);
  return found.filter((site,index)=>!found.slice(0,index).some(other=>distance(point(site),point(other))<.06)).slice(0,8);
}

const power = $("province-power"), radius = $("radius"), districtSelect = $("district");
const roadButton = $("district-road");
const citySelect=$("province-links");
citySelect.innerHTML=Object.entries(data).sort(([,a],[,b])=>a.name.localeCompare(b.name,"tr"))
  .map(([slug,item])=>'<option value="'+encodeURIComponent(slug)+'">'+escapeHtml(item.name)+'</option>').join("");
citySelect.value=key;
citySelect.addEventListener("change",()=>{location.href="province.html?il="+citySelect.value;});
$("driver-link").href = "index.html?il="+key;
$("province-title").textContent = province.name+" ilçe kapsama haritası";
$("province-source").href = "https://www.esarjradar.com/veri/"+key+"/";
$("inventory-source").textContent = province.date+" tarihli yayımlanmış envanterde "+province.stations.length+" koordinatlı kayıt var.";

let rows, road, selected, requestId=0, map, districtLayer, facilityLayer, referenceLayer;
const threshold = () => radius.validity.valid && radius.value ? +radius.value : 15;
const current = () => rows.find(row=>row.name===selected);
const summaryStatus = (km,target) => Number.isFinite(km) && km>target ? "Hedefi aşıyor" : Number.isFinite(km) ? "Hedef içinde" : "Veri yok";

function updateNetwork() {
  rows=buildRows(province.centers,allStations,+power.value);
  if (!selected) selected=rows[0].name;
  districtSelect.innerHTML = [...rows].sort((a,b)=>a.name.localeCompare(b.name,"tr"))
    .map(row=>'<option>'+escapeHtml(row.name)+'</option>').join("");
  districtSelect.value=selected;
  resetRoad();
}
function resetRoad() {
  requestId++;
  road=undefined;
  roadButton.disabled=false;
  $("district-method").textContent="İl geneli ön tarama kuş uçuşu mesafelerle yapılır.";
  render();
}
function selectDistrict(name) {
  selected=name;
  districtSelect.value=name;
  resetRoad();
  if (map && !map.getBounds().contains(current().coords)) map.panTo(current().coords);
}
function updateMap(candidates) {
  const L=window.L;
  if (!L) {
    $("province-map").textContent="Harita yüklenemedi. İlçe ve aday tabloları kullanılabilir.";
    return;
  }
  if (!map) {
    map=L.map("province-map",{scrollWheelZoom:false});
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    districtLayer=L.layerGroup().addTo(map);
    facilityLayer=L.layerGroup().addTo(map);
    referenceLayer=L.layerGroup().addTo(map);
    const fit=()=>map.fitBounds(L.latLngBounds(province.centers.map(center)),{padding:[20,20],maxZoom:11});
    $("fit-province").addEventListener("click",fit);
    fit();
  }
  districtLayer.clearLayers();
  facilityLayer.clearLayers();
  referenceLayer.clearLayers();
  rows.forEach(row=>{
    const gap=row.nearest?.km>threshold();
    L.circleMarker(row.coords,{radius:row.name===selected?10:7,weight:2,color:"#fff",fillColor:gap?"#91580b":"#087451",fillOpacity:1})
      .bindTooltip(escapeHtml(row.name)+" · "+km(row.nearest?.km)).on("click",()=>selectDistrict(row.name)).addTo(districtLayer);
  });
  candidates.forEach(site=>{
    L.marker(point(site),{title:site.name,icon:L.divIcon({className:"station-marker picked",html:"+",iconSize:[28,28],iconAnchor:[14,14]})})
      .bindPopup("<strong>"+escapeHtml(site.name)+"</strong><br>Yeni kurulum için aday tesis<br>"+km(site.km))
      .addTo(facilityLayer);
  });
  if ($("show-reference").checked) {
    province.stations.filter(station=>matchesPower(station,+power.value)).forEach(station=>{
      L.circleMarker(position(station),{radius:3,weight:1,color:"#2478ae",fillOpacity:.4})
        .bindTooltip(escapeHtml(station[1])+" · "+station[4]+" kW").addTo(referenceLayer);
    });
  }
}
function render() {
  const target=threshold(), district=current(), nearest=road?.nearest??district.nearest;
  const list=(road?.candidates??candidateSites(district)).filter(site=>Number.isFinite(site.km)).map(site=>{
    const gain=nearest ? Math.max(0,nearest.km-site.km) : 0;
    const distanceBenefit=nearest?.km ? gain/nearest.km : 0;
    const timeBenefit=nearest?.minutes && Number.isFinite(site.minutes) ? Math.max(0,1-site.minutes/nearest.minutes) : 0;
    const ease=(["yes","public"].includes(site.access)?0.5:0)+(site.hours==="24/7"?0.5:0);
    const score=road ? .55*distanceBenefit+.30*timeBenefit+.15*ease : .85*distanceBenefit+.15*ease;
    return {...site,gain,score};
  }).sort((a,b)=>b.score-a.score || a.km-b.km);
  const gapCount=rows.filter(row=>row.nearest?.km>target).length;
  $("district-count").textContent=rows.length;
  $("station-count").textContent=province.stations.filter(station=>matchesPower(station,+power.value)).length;
  $("gap-count").textContent=gapCount;
  $("district-summary").textContent=district.name+" · "+km(nearest?.km)+
    (Number.isFinite(nearest?.minutes)?" · "+Math.round(nearest.minutes)+" dk":"")+" · "+summaryStatus(nearest?.km,target);
  $("facility-context").textContent=district.name+" · "+(road?"yol mesafesi":"kuş uçuşu ön tarama")+
    (nearest?.km<=target?" · Mesafe hedefi zaten karşılanıyor.": " · Kapsama açığı öncelikli inceleme.")+
    (nearest?.km>target && list[0]?.gain>0 ? " İlk inceleme adayı: "+list[0].name+"." : "");
  $("district-rows").innerHTML=rows.map(row=>'<tr class="'+(row.name===selected?"active":"")+'"><td><button type="button" data-district="'+
    escapeHtml(row.name)+'">'+escapeHtml(row.name)+'</button></td><td>'+escapeHtml(row.nearest?.station[1]??"—")+
    '</td><td>'+km(row.nearest?.km)+'</td><td>'+summaryStatus(row.nearest?.km,target)+'</td></tr>').join("");
  $("facility-rows").innerHTML=list.map((site,i)=>'<tr><td><button type="button" data-facility="'+i+'">'+escapeHtml(site.name)+
    '</button></td><td>'+(site.type==="fuel"?"Akaryakıt tesisi":"Otopark")+'</td><td>'+km(site.km)+
    '</td><td>'+(Number.isFinite(site.minutes)?Math.round(site.minutes)+" dk":"—")+'</td><td>'+km(site.gain)+
    '</td><td>'+escapeHtml([["yes","public"].includes(site.access)?"Halka açık erişim":"",
    site.hours,site.fee==="no"?"Ücretsiz kayıtlı":site.fee==="yes"?"Ücretli kayıtlı":""].filter(Boolean).join(" · ")||"Saha doğrulaması gerekli")+
    '</td><td><a href="https://www.openstreetmap.org/'+
    site.id+'" target="_blank" rel="noopener">OSM kaydı</a></td></tr>').join("") ||
    '<tr><td colspan="7">'+(Object.hasOwn(facilities,district.name)?"Taranan çevrede uygun kayıt bulunamadı.":"Bu ilçede tesis taraması henüz yapılmadı.")+'</td></tr>';
  updateMap(list);
  $("facility-rows").onclick=event=>{
    const index=event.target.closest("button")?.dataset.facility;
    if (index===undefined || !map) return;
    map.setView(point(list[index]),14);
    $("province-map").scrollIntoView({block:"center"});
  };
}

districtSelect.addEventListener("change",()=>selectDistrict(districtSelect.value));
$("district-rows").addEventListener("click",event=>{
  const name=event.target.closest("button")?.dataset.district;
  if (name) selectDistrict(name);
});
power.addEventListener("change",updateNetwork);
radius.addEventListener("input",render);
$("show-reference").addEventListener("change",render);
roadButton.addEventListener("click",async()=>{
  const id=++requestId, district=current(), candidates=candidateSites(district);
  if (!district.nearby.length) return;
  const coordinates=[district.coords,...district.nearby.map(record=>position(record.station)),...candidates.map(point)];
  if (coordinates.length<2) return;
  roadButton.disabled=true;
  $("district-method").textContent="Yol mesafeleri hesaplanıyor…";
  try {
    const locations=coordinates.map(([lat,lon])=>lon+","+lat).join(";");
    const response=await fetch("https://router.project-osrm.org/table/v1/driving/"+locations+"?sources=0&annotations=distance,duration",{signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw Error("OSRM");
    const {code,distances,durations}=await response.json();
    const distancesKm=distances?.[0]?.map(value=>Number.isFinite(value)?value/1000:null);
    const minutes=durations?.[0]?.map(value=>Number.isFinite(value)?value/60:null);
    if (code!=="Ok" || distancesKm?.length!==coordinates.length || minutes?.length!==coordinates.length) throw Error("Eksik yol hesabı");
    const nearest=district.nearby.map((record,index)=>({...record,km:distancesKm[index+1],minutes:minutes[index+1]}))
      .filter(record=>Number.isFinite(record.km)).sort((a,b)=>a.km-b.km)[0];
    if (!nearest) throw Error("Erişilebilir referans bulunamadı");
    if (id!==requestId) return;
    road={nearest,candidates:candidates.map((site,index)=>({...site,km:distancesKm[index+1+district.nearby.length],minutes:minutes[index+1+district.nearby.length]}))
      .filter(site=>Number.isFinite(site.km)).sort((a,b)=>a.km-b.km)};
    $("district-method").textContent="Seçili ilçe OSRM yol mesafesiyle ölçüldü. İlçe öncelik tablosu kuş uçuşu taramasını gösterir.";
    render();
  } catch {
    if (id===requestId) $("district-method").textContent="Yol mesafesi alınamadı. "+(road?"Önceki yol verisi":"Kuş uçuşu ön taraması")+" gösteriliyor.";
  } finally {
    if (id===requestId) roadButton.disabled=false;
  }
});
$("province-export").addEventListener("click",()=>{
  const heading=["İl","İlçe","Merkez enlem","Merkez boylam","Referans","Mesafe (km)","Hedef (km)","Asgari güç (kW)","Yöntem"];
  const csvRows=[heading,...rows.map(row=>[province.name,row.name,...row.coords,row.nearest?.station[1]??"",
    Number.isFinite(row.nearest?.km)?format(row.nearest.km,3):"",threshold(),power.value,"Kuş uçuşu"])];
  const csv=csvRows.map(row=>row.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(";")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;
  link.download=key+"-ilce-kapsama.csv";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
updateNetwork();

