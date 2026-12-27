"use strict";
const $=id=>document.getElementById(id);
const data=window.driverData;
const query=new URLSearchParams(location.search);
const requested=query.get("il")??query.get("koridor");
const alias=requested==="afyon"?"afyonkarahisar":requested;
const key=Object.hasOwn(data,alias)?alias:"istanbul";
const province=data[key];
const stationRows=province.stations.map(([id,name,lat,lon,power,sockets,operator,district,ac,dc],index)=>
  ({id,name,coords:[lat,lon],power,sockets,operator,district,ac,dc,index}));
const distanceFormat = value => value.toLocaleString("tr-TR",{maximumFractionDigits:1})+" km";
const costFormat=new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2});
const escapeHtml = value => String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const socket=$("driver-socket"), power=$("driver-power"), roadButton=$("driver-road"), status=$("driver-status");
const locations=$("driver-results");
const priority=$("driver-priority");
const energy=$("driver-energy");
let origin, originMarker, selected, map, layer, markers, road, picking=false, request=0, loadingRoad=false;

function distance(a,b) {
  const rad = value => value*Math.PI/180;
  const h = Math.sin(rad(b[0]-a[0])/2)**2
    + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(b[1]-a[1])/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
function matching() {
  return stationRows.filter(station=>station.power>=Number(power.value)
    && (!socket.value || station.sockets.includes(socket.value)));
}
function directCandidates(stations) {
  return stations.map(station=>({station,km:distance(origin,station.coords)}));
}
function rankCandidatesByDistance(candidates) {
  const closest=candidates.reduce((best,candidate)=>!best||candidate.km<best.km?candidate:best,null);
  return closest && {
    ...closest,
    cost:socket.value==="Type2"?closest.station.ac:closest.station.dc
  };
}
function setOrigin(coords) {
  origin=coords;
  picking=false;
  $("driver-pick").setAttribute("aria-pressed","false");
  if (map) {
    originMarker?.remove();
    originMarker=window.L.circleMarker(coords,{radius:8,color:"white",weight:3,fillColor:"#1674bd",fillOpacity:1})
      .bindTooltip("Başlangıç noktanız").addTo(map);
  }
  resetRoad();
}
function resetRoad() {
  request++;
  loadingRoad=false;
  road=undefined;
  status.textContent=origin?"Kuş uçuşu mesafe hesaplandı.":"Öneri almak için başlangıç noktası seç.";
  render();
}
function selectStation(station) {
  selected=station;
  if (map) {
    map.setView(station.coords,Math.max(map.getZoom(),13));
    markers.get(station.index)?.openPopup();
  }
  highlight();
}
function highlight() {
  if (!markers) return;
  for (const [index,marker] of markers) {
    if (marker.isSelected === (index===selected?.index)) continue;
    marker.isSelected=index===selected?.index;
    marker.setStyle({fillColor:marker.isSelected?"#7138b0":"#087451",radius:marker.isSelected?8:5});
    if (marker.isSelected) marker.bringToFront();
  }
}
function draw(stations) {
  const L=window.L;
  if (!L) {
    $("driver-map").textContent="Harita yüklenemedi. Konum izniyle mesafe listesini kullanabilirsiniz.";
    return;
  }
  if (!map) {
    map=L.map("driver-map",{scrollWheelZoom:false});
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    layer=L.layerGroup().addTo(map);
    const fit=()=>map.fitBounds(L.latLngBounds(stationRows.map(station=>station.coords)),{padding:[30,30],maxZoom:12});
    $("driver-fit").disabled=false;
    $("driver-fit").addEventListener("click",fit);
    $("driver-pick").disabled=false;
    map.on("click",({latlng})=>{if(picking) setOrigin([latlng.lat,latlng.lng]);});
    fit();
  }
  layer.clearLayers();
  markers=new Map();
  for (const station of stations) {
    const details="<strong>"+escapeHtml(station.name)+"</strong><br>"+escapeHtml(station.id)+" · "+
      (station.power?station.power+" kW":"Güç kayıtsız")+"<br>"+escapeHtml(station.sockets.join(", ")||"Soket bilgisi kayıtsız");
    const marker=L.circleMarker(station.coords,{radius:5,color:"#fff",weight:1,fillColor:"#087451",fillOpacity:.9})
      .bindPopup(details).on("click",()=>{selected=station;highlight();}).addTo(layer);
    markers.set(station.index,marker);
  }
  highlight();
}
function rankCandidates(candidates) {
  const priced=candidates.map(candidate=>{
    const tariff=socket.value==="Type2"?candidate.station.ac:candidate.station.dc;
    return {...candidate,cost:tariff};
  });
  if (priority.value==="nearest") return priced.sort((a,b)=>a.km-b.km);
  const comparable=priced.filter(candidate=>candidate.cost!==null);
  if (priority.value==="cost") return comparable.sort((a,b)=>a.cost-b.cost || a.km-b.km);
  const minKm=Math.min(...comparable.map(candidate=>candidate.km));
  const minCost=Math.min(...comparable.map(candidate=>candidate.cost));
  const score=({km,cost})=>0.5*(minKm+1)/(km+1)+0.5*minCost/cost;
  return comparable.sort((a,b)=>score(b)-score(a) || a.km-b.km);
}
function showRecommendation(result,nearest) {
  $("driver-recommendation").hidden=!result;
  if (!result) return;
  const {station,km,cost}=result;
  $("driver-recommended-name").textContent=station.name;
  const distanceLabel=distanceFormat(km)+(road?" sürüş":" kuş uçuşu");
  const reason={
    balanced:"Birim fiyat ve mesafe eşit ağırlıkla değerlendirildi.",
    cost:"Karşılaştırılan adaylar arasında en düşük birim fiyat.",
    nearest:"Karşılaştırılan adaylar arasında en kısa mesafe."
  }[priority.value];
  const costLabel=cost===null?"Tarife bilgisi yok":costFormat.format(cost)+"/kWh";
  const amount=energy.checkValidity()?energy.valueAsNumber:NaN;
  const total=cost!==null && Number.isFinite(amount)?costFormat.format(cost*amount)+" tahmini şarj ücreti":"";
  $("driver-recommended-reason").textContent=[station.district,station.operator,distanceLabel,costLabel,total].filter(Boolean).join(" · ")+". "+reason;
  const comparison=$("driver-comparison");
  if (nearest.station===station) {
    comparison.textContent=road?"Bu istasyon, yol hesabı yapılan adaylar arasında en yakın seçenek.":"Bu istasyon, kuş uçuşu en yakın uyumlu seçenek.";
  } else {
    const extraKm=km-nearest.km;
    const distanceDifference=extraKm<0.1
      ? Math.round(extraKm*1000)+" m"
      : distanceFormat(extraKm);
    const comparisonBasis=road?"Yol hesabındaki en yakın aday":"Kuş uçuşu en yakın istasyon";
    const distanceDetail=extraKm<0.0005?"Aynı mesafede.":distanceDifference+" daha uzakta.";
    const difference=nearest.cost===null || cost===null?null:nearest.cost-cost;
    let priceDetail="Birim fiyat farkı için iki istasyonun da tarifesi gerekir.";
    if (difference!==null) {
      priceDetail=Math.abs(difference)<0.005?"Birim fiyat aynı."
        :costFormat.format(Math.abs(difference))+"/kWh "+(difference>0?"daha ucuz.":"daha pahalı.");
      if (Math.abs(difference)>=0.005 && Number.isFinite(amount)) {
        priceDetail+=" Bu şarjda tahmini "+costFormat.format(Math.abs(difference*amount))+(difference>0?" tasarruf.":" ek şarj ücreti.");
      }
    }
    comparison.textContent=comparisonBasis+" "+nearest.station.name+". "+distanceDetail+" "+priceDetail;
  }
  const directions=new URLSearchParams({api:"1",origin:origin.join(","),destination:station.coords.join(","),travelmode:"driving"});
  $("driver-directions").href="https://www.google.com/maps/dir/?"+directions;
}
function render() {
  const stations=matching();
  const candidates=origin?directCandidates(stations):null;
  const direct=candidates?rankCandidates(candidates):null;
  roadButton.disabled=loadingRoad||!direct?.length;
  $("driver-count").textContent=stations.length+" istasyon kaydı";
  const ranked=road?rankCandidates(road):direct;
  const comparisonCandidates=road??candidates??[];
  const nearest=rankCandidatesByDistance(comparisonCandidates);
  showRecommendation(ranked?.[0],nearest);
  $("driver-energy-note").textContent=energy.checkValidity()?"":"0,1 ile 250 kWh arasında bir değer gir.";
  const empty=stations.length?"Bu filtrelerle eşleşen istasyonlarda fiyat bilgisi bulunamadı. En yakın istasyon önceliğini seçebilirsin."
    :"Filtrelere uygun kayıt bulunamadı.";
  locations.innerHTML=ranked===null?"":ranked.slice(1,8).map(({station,km,minutes,cost})=>
    '<li><div><button type="button" data-station="'+station.index+'">'+escapeHtml(station.name)+'</button><small>'+
    escapeHtml(station.sockets.join(", ")||"Soket kayıtsız")+(station.power?" · "+station.power+" kW":"")+
    '</small></div><div><b>'+distanceFormat(km)+'</b><small>'+(cost===null?"Tarife kayıtsız":costFormat.format(cost)+"/kWh")+
    '</small>'+(minutes==null?"":"<small>"+Math.round(minutes)+" dk</small>")+'</div></li>'
  ).join("") || (ranked.length?"":"<li>"+empty+"</li>");
  selected=ranked?.[0]?.station;
  draw(stations);
}
const citySelect=$("driver-cities");
citySelect.innerHTML=Object.entries(data).sort(([,a],[,b])=>a.name.localeCompare(b.name,"tr"))
  .map(([slug,item])=>'<option value="'+encodeURIComponent(slug)+'">'+escapeHtml(item.name)+'</option>').join("");
citySelect.value=key;
citySelect.addEventListener("change",()=>{location.href="index.html?il="+citySelect.value;});
$("admin-link").href="/yatirimci-girisi?il="+key;
$("driver-map-title").textContent=province.name+" şarj istasyonları";
$("driver-source").href="https://www.esarjradar.com/veri/"+key+"/";
$("driver-source-note").textContent=province.name+" · "+province.date+" tarihli yayımlanmış envanter · "+stationRows.length+" koordinatlı kayıt.";
$("driver-location").addEventListener("click",()=>{
  if (!navigator.geolocation) {status.textContent="Konum servisi kullanılamıyor. Haritadan nokta seçebilirsiniz.";return;}
  const button=$("driver-location");
  button.disabled=true;
  status.textContent="Konum alınıyor…";
  navigator.geolocation.getCurrentPosition(({coords})=>{
    button.disabled=false;
    setOrigin([coords.latitude,coords.longitude]);
  },(error)=>{
    button.disabled=false;
    const reason={
      1:"Konum izni engellendi. Chrome’da adresin solundaki site ayarlarından Konum iznini aç ve sayfayı yenile.",
      2:"Cihaz konum belirleyemedi. Windows’ta Ayarlar → Gizlilik ve güvenlik → Konum bölümünden konum hizmetlerini kontrol et.",
      3:"Konum isteği zaman aşımına uğradı. Tekrar dene."
    }[error.code] || "Tarayıcı konum bilgisi sağlayamadı.";
    status.textContent=reason+" Öneriyi hemen almak için Haritadan seç düğmesini de kullanabilirsin.";
  },{timeout:20000,maximumAge:60000,enableHighAccuracy:false});
});
$("driver-pick").addEventListener("click",()=>{
  picking=!picking;
  $("driver-pick").setAttribute("aria-pressed",String(picking));
  if (picking) {
    status.textContent="Haritada başlangıç noktanızı işaretleyin.";
    $("driver-map").scrollIntoView({block:"nearest"});
  } else {
    status.textContent=origin?"Başlangıç noktası kayıtlı.":"Başlangıç noktası seçin.";
  }
});
for(const field of [socket,power,priority]) field.addEventListener("change",resetRoad);
energy.addEventListener("input",render);
locations.addEventListener("click",({target})=>{
  const index=target.closest("button")?.dataset.station;
  if(index!==undefined) selectStation(stationRows[Number(index)]);
});
roadButton.addEventListener("click",async()=>{
  if (!origin) return;
  const direct=directCandidates(matching());
  const candidates=rankCandidates(direct).slice(0,16);
  if (!candidates.length) return;
  const nearest=rankCandidatesByDistance(direct);
  if (!candidates.some(candidate=>candidate.station===nearest.station)) candidates.splice(15,1,nearest);
  const id=++request;
  loadingRoad=true;
  roadButton.disabled=true;
  status.textContent="Sürüş mesafeleri hesaplanıyor…";
  try {
    const coordinates=[origin,...candidates.map(({station})=>station.coords)].map(([lat,lon])=>lon+","+lat).join(";");
    const response=await fetch("https://router.project-osrm.org/table/v1/driving/"+coordinates+
      "?sources=0&annotations=distance,duration",{signal:AbortSignal.timeout(12000)});
    if(!response.ok) throw Error("OSRM");
    const {code,distances,durations}=await response.json();
    if(code!=="Ok" || distances?.[0]?.length!==candidates.length+1 || durations?.[0]?.length!==candidates.length+1) throw Error("Eksik yanıt");
    const ranked=candidates.map(({station},i)=>({station,km:distances[0][i+1],minutes:durations[0][i+1]}))
      .filter(({km,minutes})=>Number.isFinite(km)&&Number.isFinite(minutes))
      .map(({station,km,minutes})=>({station,km:km/1000,minutes:minutes/60}));
    if(!ranked.length) throw Error("Yol yok");
    if(id!==request) return;
    loadingRoad=false;
    road=ranked;
    status.textContent="OSRM sürüş mesafesi ve tahmini süre · "+ranked.length+" kayıt hesaplandı.";
    render();
  } catch {
    if(id===request) status.textContent="Yol hesabı alınamadı. "+(road?"Önceki yol hesabı":"Kuş uçuşu mesafe")+" gösteriliyor.";
  } finally {
    if(id===request) {
      loadingRoad=false;
      roadButton.disabled=!rankCandidates(directCandidates(matching())).length;
    }
  }
});
render();


