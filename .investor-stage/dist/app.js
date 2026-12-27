"use strict";
const corridors = window.stationCorridors;
const requested = new URLSearchParams(location.search).get("koridor");
const corridorKey = Object.hasOwn(corridors,requested) ? requested : "mugla";
const corridor = corridors[corridorKey];
const {stations,places} = corridor;
const radians = n => n*Math.PI/180;
const candidates = stations.slice(1).map((b,i)=>({a:stations[i],b,d:aerial(stations[i],b)}))
  .sort((a,b)=>b.d-a.d).slice(0,3).map(({a,b},i)=>[
    'A'+(i+1), 'Kurulum bölgesi '+(i+1), a[1]+' – '+b[1],
    (a[3]+b[3])/2,(a[4]+b[4])/2
  ]);
const points = [...stations,...candidates];
const $ = id => document.getElementById(id);
$("city-links").innerHTML = Object.entries(corridors)
  .sort(([,a],[,b])=>a.province.localeCompare(b.province,"tr"))
  .map(([key,item])=>'<a href="?koridor='+key+'#analiz"'+
    (key===corridorKey?' aria-current="page"':'')+'>'+item.province+'</a>')
  .join("");
$("active-corridor").textContent = places.join("–");
$("province-overview").href = "province.html?il="+(corridorKey==="afyon"?"afyonkarahisar":corridorKey);
$("eyebrow").textContent = corridor.road+" / "+corridor.province.toLocaleUpperCase("tr");
$("intro-copy").textContent = places.join("–")+" koridorundaki mevcut şarj ağını inceleyin ve aday konumların kapsama üzerindeki etkisini karşılaştırın.";
$("direction").options[0].textContent = places[0]+" → "+places.at(-1);
$("direction").options[1].textContent = places.at(-1)+" → "+places[0];
$("station-source").href = "https://www.esarjradar.com/veri/"+corridor.source+"/";
const fmt = (n, digits=1) => n.toLocaleString("tr-TR",{maximumFractionDigits:digits});
const km = n => fmt(n) + " km";
const limit = $("limit");
let matrix, routeError = "", selected = "", currentRows = [];
let interactiveMap, mapMarkers, mapLines, mapNetworkKey;

function vehicleScenario() {
  const fields = ["battery","charge","reserve","consumption","speed"].map($);
  if (fields.some(field=>!field.value || !field.validity.valid)) return null;
  const [battery,charge,reserve,consumption,speed] = fields.map(field=>Number(field.value));
  return {
    remaining:battery*Math.max(0,charge-reserve)/consumption,
    betweenStops:battery*60/consumption,
    drivingHours: battery*60/consumption/speed,
    battery
  };
}

function showVehicle() {
  const scenario = vehicleScenario();
  $('vehicle-summary').textContent = scenario ? 'Pil payı sonrası tahmini menzil '+km(scenario.remaining)+'. %80–20 arası '+km(scenario.betweenStops)+' · yaklaşık '+fmt(scenario.drivingHours*60,0)+' dk sürüş.' : 'Geçerli araç değerleri girin.';
  $('use-range').disabled = !scenario;
}
$("use-range").addEventListener("click",()=>{
  const scenario = vehicleScenario();
  if (!scenario) return;
  limit.value = Math.max(1,Math.round(scenario.betweenStops));
  render();
});
const traffic = new Map();
function aerial(a,b) {
  const h = Math.sin(radians(b[3]-a[3])/2)**2 + Math.cos(radians(a[3]))*Math.cos(radians(b[3]))*Math.sin(radians(b[4]-a[4])/2)**2;
  return 12742*Math.asin(Math.sqrt(h));
}
function distance(a,b) {
  return matrix ? matrix.distances[points.indexOf(a)][points.indexOf(b)]/1000 : aerial(a,b);
}
function duration(a,b) {
  return matrix.durations[points.indexOf(a)][points.indexOf(b)]/60;
}
function topsis(values, weights) {
  const norms = weights.map((_,j) => Math.hypot(...values.map(row=>row[j])));
  const weighted = values.map(row=>row.map((v,j)=>norms[j] ? v*weights[j]/norms[j] : 0));
  const best = weights.map((_,j)=>Math.max(...weighted.map(row=>row[j])));
  const worst = weights.map((_,j)=>Math.min(...weighted.map(row=>row[j])));
  return weighted.map(row=>{
    const p = Math.hypot(...row.map((v,j)=>v-best[j]));
    const n = Math.hypot(...row.map((v,j)=>v-worst[j]));
    return p+n ? n/(p+n) : .5;
  });
}
function rank(network, threshold) {
  const legs = network.slice(1).map((b,i)=>({a:network[i],b,d:distance(network[i],b)}));
  const longest = Math.max(...legs.map(l=>l.d));
  const excess = values => values.reduce((sum,d)=>sum+Math.max(0,d-threshold),0);
  const baselineExcess = excess(legs.map(leg=>leg.d));
  const entries = candidates.map(point=>{
    const options = legs.map((leg,i)=>{
      const left = distance(leg.a,point), right = distance(point,leg.b);
      const after = legs.map(item=>item.d);
      after.splice(i,1,left,right);
      const detour = matrix ? duration(leg.a,point)+duration(point,leg.b)-duration(leg.a,leg.b) : left+right-leg.d;
      return {point,i,left,right,after,improvement:longest-Math.max(...after),excessReduction:baselineExcess-excess(after),access:Math.max(0,Math.round(detour*100)/100),traffic:traffic.get(point[0])};
    });
    return options.sort((a,b)=>a.access-b.access)[0];
  });
  const complete = entries.every(e=>Number.isInteger(e.traffic));
  $("traffic").disabled = !complete;
  const weights = [+$("coverage").value,+$("access").value,complete?+$("traffic").value:0];
  const total = weights.reduce((a,b)=>a+b,0);
  const normalized = total ? weights.map(w=>w/total) : [0,0,0];
  const coverageWeights = baselineExcess>0 ? [normalized[0]*.5,normalized[0]*.5] : [normalized[0],0];
  const scores = topsis(entries.map(e=>[e.improvement,e.excessReduction,-e.access,e.traffic??0]),
    [...coverageWeights,normalized[1],normalized[2]]);
  const rows = entries.map((entry,i)=>({...entry,score:total?scores[i]:null})).sort((a,b)=>b.score-a.score);
  return {legs,longest,rows,normalized,threshold};
}
function drawInteractiveMap(network, focus, legs, threshold) {
  const L = window.L;
  if (!L) return false;

  const coordinates = point => [point[3], point[4]];
  if (!interactiveMap) {
    $("interactive-map").hidden = false;
    $("map").hidden = true;
    $("fit-map").hidden = false;
    interactiveMap = L.map("interactive-map", {scrollWheelZoom:false});
    const bounds = L.latLngBounds(points.map(coordinates));
    const fit = () => interactiveMap.fitBounds(bounds, {padding:[40,40],maxZoom:14});
    fit();
    $("fit-map").addEventListener("click",fit);
    L.control.scale({imperial:false,position:"bottomleft"}).addTo(interactiveMap);
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:19,
      attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(interactiveMap);
    tiles.on("tileerror",()=>{
      $("map-help").textContent="Altlık harita yüklenemedi. İstasyon işaretleri kullanılabilir.";
    });
    tiles.on("tileload",()=>{
      $("map-help").textContent="Haritayı sürükleyin, + / − ile yakınlaşın veya bir işarete dokunun.";
    });
    mapLines = L.layerGroup().addTo(interactiveMap);
    mapMarkers = new Map();
  }

  const networkKey = network.map(point=>point[0]).join(",");
  if (mapNetworkKey !== networkKey) {
    mapNetworkKey = networkKey;
    for (const {marker} of mapMarkers.values()) marker.remove();
    mapMarkers.clear();
    for (const point of candidates) {
      const isCandidate = candidates.includes(point);
      const popup = document.createElement("div");
      popup.className = "station-popup";
      const type = document.createElement("small");
      type.textContent = isCandidate ? "Yeni kurulum için arama bölgesi" : "Referans istasyon";
      const name = document.createElement("strong");
      name.textContent = point[1];
      const details = document.createElement("span");
      details.textContent = point[2];
      const record = document.createElement("span");
      record.textContent = point[3].toFixed(5)+", "+point[4].toFixed(5)+" · yaklaşık merkez";
      popup.append(type,name,details,record);
      const marker = L.marker(coordinates(point),{title:point[1],alt:point[1]})
        .bindPopup(popup)
        .addTo(interactiveMap);
      if (isCandidate) marker.on("click",()=>{
        selected = point[0];
        render();
      });
      mapMarkers.set(point,{marker,isCandidate});
    }
  }
  for (const [point,entry] of mapMarkers) {
    const style = point===focus ? "picked" : entry.isCandidate ? "proposed" : "dc";
    if (entry.style === style) continue;
    entry.style = style;
    entry.marker.setIcon(L.divIcon({
      className:"station-marker "+style,
      html:entry.isCandidate ? "+" : "ϟ",
      iconSize:[28,28],
      iconAnchor:[14,14],
      popupAnchor:[0,-13]
    }));
    entry.marker.setZIndexOffset(style==="picked" ? 500 : entry.isCandidate ? 250 : 0);
  }
  mapLines.clearLayers();
  for (const leg of legs) {
    const exceeds = leg.d > threshold;
    L.polyline([coordinates(leg.a),coordinates(leg.b)],{
      color:exceeds ? "#b35122" : "#346c62",
      opacity:.8,weight:exceeds?4:3,dashArray:"6 7",interactive:false
    }).addTo(mapLines);
  }
  return true;
}

function draw(network, focus, legs, threshold) {
  if (drawInteractiveMap(network,focus,legs,threshold)) return;
  const canvas = $("map"), scale = window.devicePixelRatio || 1;
  const w=canvas.clientWidth, h=canvas.clientHeight;
  canvas.width=w*scale; canvas.height=h*scale;
  const ctx=canvas.getContext("2d");
  ctx.scale(scale,scale);
  const latitudes=points.map(p=>p[3]), longitudes=points.map(p=>p[4]);
  const south=Math.min(...latitudes),north=Math.max(...latitudes);
  const west=Math.min(...longitudes),east=Math.max(...longitudes);
  const midLat=(north+south)/2,midLon=(west+east)/2;
  const stretch=Math.cos(radians(midLat));
  const geoScale=Math.min((w-100)/((east-west)*stretch),(h-80)/(north-south));
  const x=p=>w/2+(p[4]-midLon)*stretch*geoScale;
  const y=p=>h/2-(p[3]-midLat)*geoScale;
  ctx.strokeStyle="#cddfd1"; ctx.lineWidth=1;
  for(let n=22;n<w;n+=34){ctx.beginPath();ctx.moveTo(n,0);ctx.lineTo(n,h);ctx.stroke();}
  for(let n=22;n<h;n+=34){ctx.beginPath();ctx.moveTo(0,n);ctx.lineTo(w,n);ctx.stroke();}
  ctx.strokeStyle="#548575";ctx.lineWidth=3;ctx.setLineDash([5,5]);ctx.beginPath();
  network.forEach((p,i)=>i?ctx.lineTo(x(p),y(p)):ctx.moveTo(x(p),y(p)));
  ctx.stroke();ctx.setLineDash([]);
  for(const p of candidates) {
    ctx.beginPath();ctx.arc(x(p),y(p),p===focus?8:candidates.includes(p)?5:4.5,0,Math.PI*2);
    ctx.fillStyle=p===focus?"#7138b0":candidates.includes(p)?"#91580b":"#087451";ctx.fill();
    ctx.strokeStyle="white";ctx.lineWidth=1.5;ctx.stroke();
  }
  ctx.font="bold 12px system-ui";ctx.fillStyle="#102d27";
  const labelPoints=[stations[0],stations.find(p=>p[2]===places[1]),stations.at(-1)];
  labelPoints.forEach((p,i)=>{
    if(!p) return;
    const name=places[i];
    const labelX=Math.max(5,Math.min(w-ctx.measureText(name).width-5,x(p)+9));
    ctx.fillText(name,labelX,y(p)-8);
  });
  ctx.font="11px system-ui";ctx.fillText("Koordinat görünümü · kesikli çizgi istasyon sırasını gösterir",10,h-10);
}
function render() {
  const network = stations.filter(p=>p[5]>=+$("power").value);
  if($("direction").value==="west") network.reverse();
  const {legs,longest,rows,normalized,threshold}=rank(network,limit.value && limit.validity.valid ? +limit.value : 60);
  currentRows=rows;
  const focus=rows.find(r=>r.point[0]===selected)??rows[0];
  const first=rows[0];
  $("limit-out").value=km(threshold);
  $("count").textContent=network.length;
  $("gap").textContent=km(longest);
  $("exceeded").textContent=legs.filter(l=>l.d>threshold).length;
  $("limit-label").textContent=threshold+" km eşiğini aşan aralık";
  $("route-state").textContent=matrix?"OSRM yol ağı mesafeleri · seçilen seyahat yönü":routeError || "Kuş uçuşu ön tarama · yol ağı hesabını başlatabilirsiniz.";
  const accessName=matrix?"Ek sürüş süresi":"Ek kuş uçuşu mesafe";
  $("access-label").textContent=accessName;
  $("access-th").textContent=accessName;
  ["coverage","access","traffic"].forEach((id,i)=>$(id+"-out").value="%"+fmt(normalized[i]*100,0));
  const tied=rows.filter(row=>Math.abs(row.score-first.score)<1e-10).length;
  $("recommendation").textContent=first.score===null?"Sıralama için en az bir kriterin ağırlığını artırın.":
    (tied>1?"İlk sırada "+tied+" aday eşit puanda. ":"İlk sırada "+first.point[1]+" yer alıyor. ")+
    focus.point[1]+" seçilirse en uzun aralık "+km(longest)+" → "+km(Math.max(...focus.after))+
    " olur. Hedefi aşan toplam mesafedeki azalma "+km(focus.excessReduction)+
    (longest<=threshold?" Mevcut pilot aralıklar hedef içinde. Bu eşikte kapsama kaynaklı kurulum önceliği yok.":"");
  $("rows").innerHTML=rows.map(r=>`<tr class="${r===focus?"active":""}"><td><button data-candidate="${r.point[0]}" aria-pressed="${r===focus}">${r.point[1]}</button><br><small>${r.point[2]}</small></td><td>${r.point[3].toFixed(5)}, ${r.point[4].toFixed(5)}</td><td>${km(r.improvement)}</td><td>${km(r.excessReduction)}</td><td>${fmt(r.access)} ${matrix?"dk":"km"}</td><td>${r.traffic===undefined?"—":fmt(r.traffic,0)}</td><td>${r.score===null?"—":fmt(r.score,3)}</td></tr>`).join("");
  const largest=legs.reduce((a,b)=>a.d>=b.d?a:b);
  const entry=legs[focus.i];
  $("segments").innerHTML=`<li>Mevcut en uzun aralık · <b>${largest.a[1]} → ${largest.b[1]}</b> · <b class="${largest.d>threshold?"warning":""}">${km(largest.d)}</b></li><li>Seçili adayın eklendiği aralık · ${entry.a[1]} → ${entry.b[1]} · ${km(entry.d)} → ${km(focus.left)} + ${km(focus.right)}</li></ul>`;
  draw(network,focus.point,legs,threshold);
}
$("traffic-fields").innerHTML=candidates.map(p=>`<label>${p[1]} <input type="number" min="1" step="1" data-traffic="${p[0]}" placeholder="Taşıt/gün"></label>`).join("");
document.addEventListener("input",event=>{
  const field=event.target;
  if (field.closest("#vehicle")) {
    showVehicle();
    return;
  }
  if(field.dataset.traffic){
    if(field.value && field.validity.valid) traffic.set(field.dataset.traffic,+field.value);
    else traffic.delete(field.dataset.traffic);
  }
  if(field.matches("input,select")) render();
});
document.addEventListener("click",event=>{
  const button=event.target.closest("button");
  if(!button) return;
  if(button.dataset.limit){limit.value=button.dataset.limit;render();}
  if(button.dataset.candidate){
    selected=button.dataset.candidate;
    render();
    const point = candidates.find(candidate=>candidate[0]===selected);
    mapMarkers?.get(point)?.marker.openPopup();
    document.querySelector('[data-candidate="'+selected+'"]').focus();
  }
});
$("route-button").addEventListener("click",async()=>{
  const button=$("route-button");
  button.disabled=true;
  $("route-state").textContent="Yol matrisi hesaplanıyor…";
  try{
    const coords=points.map(p=>p[4]+","+p[3]).join(";");
    const response=await fetch("https://router.project-osrm.org/table/v1/driving/"+coords+"?annotations=distance,duration",{signal:AbortSignal.timeout(12000)});
    if(!response.ok) throw Error("OSRM "+response.status);
    const data=await response.json();
    if(data.code!=="Ok" || ![data.distances,data.durations].every(m=>m?.length===points.length && m.every(row=>row.length===points.length && row.every(Number.isFinite)))) throw Error("Eksik rota");
    matrix=data;
    routeError="";
    button.textContent="Yol ağını yeniden hesapla";
  }catch{
    routeError="Yol servisine erişilemedi · kuş uçuşu ön tarama.";
  }finally{
    button.disabled=false;
    render();
    if(routeError && matrix) $("route-state").textContent="Güncelleme başarısız · önceki yol matrisi kullanılıyor.";
  }
});
$("export").addEventListener("click",()=>{
  const heading="Koridor;Aday kodu;Aday;Referans aralık;Enlem;Boylam;Mesafe yöntemi;Hedef km;Asgari kW;Yön;Kapsama ağırlığı (%);Erişim ağırlığı (%);Trafik ağırlığı (%);En uzun aralıkta azalma (km);Eşik üstü mesafede azalma (km);Ek erişim;Ek erişim birimi;Kullanıcı girişli YOGT;TOPSİS";
  const rows=currentRows.map(r=>[places.join("–"),r.point[0],r.point[1],r.point[2],r.point[3],r.point[4],matrix?"OSRM":"Kuş uçuşu",limit.validity.valid && limit.value ? limit.value : 60,$("power").value,$("direction").selectedOptions[0].textContent,$("coverage-out").value.slice(1),$("access-out").value.slice(1),$("traffic-out").value.slice(1),fmt(r.improvement,3),fmt(r.excessReduction,3),fmt(r.access,3),matrix?"dk":"km",r.traffic??"",r.score===null?"":fmt(r.score,4)].join(";"));
  const url=URL.createObjectURL(new Blob(["\uFEFF"+[heading,...rows].join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const link=document.createElement("a");link.href=url;link.download=corridorKey+"-sarj-adaylari.csv";link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
window.addEventListener("resize",render);
render();
showVehicle();
