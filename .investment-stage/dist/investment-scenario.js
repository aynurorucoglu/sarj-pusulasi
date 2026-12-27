"use strict";

const scenarioLimit = $("scenario-limit");
const scenarioSite = $("scenario-site");
const scenarioAdd = $("scenario-add");
const scenarioSuggest = $("scenario-suggest");
const scenarioClear = $("scenario-clear");
const scenarioPool = new Map();
let scenarioSelection = [];
let scenarioNotice = "";

for (const row of rows) {
  for (const site of candidateSites(row)) {
    if (!scenarioPool.has(site.id)) scenarioPool.set(site.id, {...site, district:row.name});
  }
}

const scenarioOptions = [...scenarioPool.values()].sort((a,b)=>
  a.district.localeCompare(b.district,"tr") || a.name.localeCompare(b.name,"tr"));
const scenarioDistances = new Map(scenarioOptions.map(site=>[
  site.id, new Map(rows.map(row=>[row.name,distance(row.coords,point(site))]))
]));
const scenarioLabel = site => site.district+" · "+site.name;

function evaluateInvestment(sites, target) {
  const districts = rows.map(row=>{
    const before = row.nearest?.km ?? Infinity;
    const after = Math.min(before,...sites.map(site=>scenarioDistances.get(site.id).get(row.name)));
    return {
      name:row.name,before,after,
      gain:Number.isFinite(before) ? before-after : null,
      newlyCovered:before>target && after<=target
    };
  });
  return {
    districts,
    before:districts.filter(row=>row.before<=target).length,
    newlyCovered:districts.filter(row=>row.newlyCovered).length,
    gain:districts.reduce((sum,row)=>sum+(row.gain??0),0)
  };
}

function rankInvestments(base, target) {
  return scenarioOptions.filter(site=>!base.includes(site))
    .map(site=>({site,...evaluateInvestment([...base,site],target)}))
    .sort((a,b)=>b.newlyCovered-a.newlyCovered || b.gain-a.gain ||
      scenarioLabel(a.site).localeCompare(scenarioLabel(b.site),"tr"));
}

function renderInvestment() {
  const target = threshold();
  const result = evaluateInvestment(scenarioSelection,target);
  const remaining = scenarioOptions.filter(site=>!scenarioSelection.includes(site));
  const previousChoice = scenarioSite.value;
  scenarioSite.innerHTML = remaining.map(site=>
    '<option value="'+escapeHtml(site.id)+'">'+escapeHtml(scenarioLabel(site))+'</option>').join("");
  if (remaining.some(site=>site.id===previousChoice)) scenarioSite.value=previousChoice;
  scenarioSite.disabled = !remaining.length;
  scenarioAdd.disabled = !remaining.length || scenarioSelection.length>=+scenarioLimit.value;
  scenarioSuggest.disabled = !scenarioOptions.length;
  scenarioClear.disabled = !scenarioSelection.length;
  $("scenario-selected").innerHTML = scenarioSelection.map(site=>
    '<li>'+escapeHtml(scenarioLabel(site))+' <button type="button" data-remove-site="'+
    escapeHtml(site.id)+'">Çıkar</button></li>').join("");
  $("scenario-status").textContent = scenarioOptions.length
    ? scenarioNotice || scenarioSelection.length+" / "+scenarioLimit.value+" kurulum seçildi. Hedef: "+target+" km."
    : "Bu ilde senaryoya eklenebilecek taranmış tesis bulunmuyor. Mevcut ağ sonuçları aşağıda.";
  $("scenario-before").textContent=result.before+" / "+rows.length;
  $("scenario-after").textContent=(result.before+result.newlyCovered)+" / "+rows.length;
  $("scenario-new").textContent=result.newlyCovered;
  $("scenario-gain").textContent=km(result.gain);
  $("scenario-rows").innerHTML=result.districts
    .sort((a,b)=>Number(b.newlyCovered)-Number(a.newlyCovered) || (b.gain??0)-(a.gain??0))
    .map(row=>'<tr><td>'+escapeHtml(row.name)+'</td><td>'+km(row.before)+'</td><td>'+km(row.after)+
      '</td><td>'+(row.gain===null?"—":km(row.gain))+'</td><td>'+
      (row.newlyCovered?"Yeni hedef içinde":summaryStatus(row.after,target))+'</td></tr>').join("");
  $("scenario-alternatives").innerHTML=rankInvestments([],target).map(({site,newlyCovered,gain})=>
    '<tr><td>'+escapeHtml(scenarioLabel(site))+'</td><td>'+newlyCovered+'</td><td>'+km(gain)+'</td></tr>').join("") ||
    '<tr><td colspan="3">Karşılaştırılabilir aday bulunmuyor.</td></tr>';
}

scenarioAdd.addEventListener("click",()=>{
  const site = scenarioPool.get(scenarioSite.value);
  if (!site || scenarioSelection.includes(site) || scenarioSelection.length>=+scenarioLimit.value) return;
  scenarioSelection.push(site);
  scenarioNotice="";
  renderInvestment();
});
scenarioSuggest.addEventListener("click",()=>{
  const target=threshold();
  scenarioSelection=[];
  while (scenarioSelection.length<+scenarioLimit.value) {
    const currentResult=evaluateInvestment(scenarioSelection,target);
    const next=rankInvestments(scenarioSelection,target)[0];
    if (!next || (next.newlyCovered===currentResult.newlyCovered && next.gain<=currentResult.gain)) break;
    scenarioSelection.push(next.site);
  }
  scenarioNotice=scenarioSelection.length
    ? scenarioSelection.length+" tesis önerildi. Her adımda önce hedef içine giren ilçe sayısına, eşitlikte toplam mesafe kazanımına bakıldı. Bu yöntem tüm kombinasyonları sınamaz."
    : "Bu ayarlarda erişimi iyileştiren aday bulunamadı.";
  renderInvestment();
});
scenarioClear.addEventListener("click",()=>{
  scenarioSelection=[];
  scenarioNotice="";
  renderInvestment();
});
$("scenario-selected").addEventListener("click",event=>{
  const id=event.target.closest("[data-remove-site]")?.dataset.removeSite;
  if (!id) return;
  scenarioSelection=scenarioSelection.filter(site=>site.id!==id);
  scenarioNotice="";
  renderInvestment();
});
scenarioLimit.addEventListener("change",()=>{
  const limit=+scenarioLimit.value;
  scenarioNotice=scenarioSelection.length>limit ? "Yeni sınıra göre son eklenen tesisler çıkarıldı." : "";
  scenarioSelection=scenarioSelection.slice(0,limit);
  renderInvestment();
});
for (const [input,event] of [[power,"change"],[radius,"input"]]) {
  input.addEventListener(event,()=>{
    scenarioNotice="";
    renderInvestment();
  });
}
renderInvestment();

