"use strict";
const muglaStations = [
  ["17526","IRZ Petrol Gökova","Ula",37.051038,28.355752,400,6],
  ["10069","Shell Gökova","Ula",37.0412,28.3802,180,2],
  ["10073","Shell Gökova Ataköy","Ula",37.039858,28.385353,180,2],
  ["23064","IRZ Petrol Kızılyaka","Ula",37.017077,28.452024,400,4],
  ["13749","Arif Sevinç","Ula",37.014636,28.468178,240,4],
  ["21231","Aytemiz Merpez Petrol","Köyceğiz",36.984854,28.613067,200,2],
  ["10071","Shell Köyceğiz","Köyceğiz",36.9663,28.7116,180,4],
  ["15416","Temiz Grup Akaryakıt","Köyceğiz",36.946588,28.735165,120,2],
  ["16906","Grand Özalp Airport Hotel","Ortaca",36.82325,28.792646,180,2],
  ["10359","Hastalya Dalaman","Dalaman",36.81209,28.807072,120,2],
  ["13942","Ramada Dalaman","Dalaman",36.756918,28.800927,180,2]
];
window.stationCorridors = {
  antalya: {
    province: "Antalya", road: "D400", places: ["Aksu","Serik","Manavgat"],
    source: "antalya",
    stations: [
      ["16894","Shell Altıntaş","Aksu",36.891857,30.821316,180,2],
      ["23525","Shell Silyon","Serik",36.935572,30.955956,180,2],
      ["14341","Shell Serik Çıkışı","Serik",36.917692,31.066824,180,2],
      ["17239","PO Serik Abdullah Ege","Serik",36.912342,31.101872,120,2],
      ["3381","Alva Donna Beach Resort","Manavgat",36.820361,31.291333,120,2],
      ["14266","Azim Han Ticaret","Manavgat",36.810344,31.379283,120,2],
      ["15866","Shell Karacalar","Manavgat",36.72937,31.546788,180,2]
    ]
  },
  izmir: {
    province: "İzmir", road: "Batı İzmir", places: ["Güzelbahçe","Urla","Çeşme"],
    source: "izmir",
    stations: [
      ["23398","Atatürk Kültür Merkezi Otoparkı","Güzelbahçe",38.376006,26.892717,180,2],
      ["9223","Shell Yelki","Güzelbahçe",38.34246,26.86347,180,2],
      ["7611","Urla Sahne","Urla",38.33084,26.758061,180,2],
      ["16112","Shell Gülbahçe","Urla",38.328178,26.644588,180,2],
      ["16467","Yeni Hanedan","Urla",38.289627,26.556034,120,2],
      ["11766","Shell Çeşme Şifne","Çeşme",38.299181,26.383411,180,4],
      ["8392","Medicana Çeşme Tıp Merkezi","Çeşme",38.305968,26.356595,120,3]
    ]
  },
  isparta: {
    province: "Isparta", road: "Doğu Isparta", places: ["Isparta Merkez","Eğirdir","Şarkikaraağaç"],
    source: "isparta",
    stations: [
      ["664","Iyaş Bulvar AVM","Merkez",37.798294,30.538185,180,4],
      ["663","Isparta Centrum Garden","Merkez",37.782429,30.564396,180,3],
      ["13536","Eğirdir GO","Merkez",37.866637,30.63976,120,4],
      ["22807","Şarkikaraağaç Kültür Parkı","Şarkikaraağaç",38.086458,31.375019,160,3],
      ["9358","Gülal Tarım","Şarkikaraağaç",38.08204,31.384216,180,2]
    ]
  },
  mugla: {
    province: "Muğla", road: "D400", places: ["Gökova","Köyceğiz","Dalaman"],
    stations: muglaStations, source: "mugla"
  },
  burdur: {
    province: "Burdur", road: "D650", places: ["Burdur","Çeltikçi","Bucak"],
    source: "burdur",
    stations: [
      ["22111","Kurtlar Petrol Ofisi","Merkez",37.755508,30.338137,180,2],
      ["24214","Long Güneş Petrol","Merkez",37.610109,30.51365,180,2],
      ["10703","Shell Çeltikçi","Çeltikçi",37.5276,30.5002,180,2],
      ["12296","Yılmaz Mayış Opet","Çeltikçi",37.518298,30.526724,400,8],
      ["10473","Shell Dağarcık","Bucak",37.5145,30.534,180,4],
      ["15269","Sönmez Opet Petrol","Bucak",37.465487,30.569983,140,2],
      ["10701","Shell Bucak","Bucak",37.4579,30.5659,180,2],
      ["1722","Sönmez Park","Bucak",37.4093,30.54329,180,2]
    ]
  },
  aydin: {
    province: "Aydın", road: "D550 ve bağlantısı", places: ["Efeler","Germencik","Söke"],
    source: "aydin",
    stations: [
      ["5851","Aydın Valiliği","Efeler",37.85316,27.84422,180,2],
      ["8495","Aydın Auto King","Efeler",37.8465,27.81,180,2],
      ["20618","Sultan Çöp Şiş","Germencik",37.833097,27.515677,240,4],
      ["20124","TotalEnergies Argavlı","Söke",37.820229,27.487761,360,2],
      ["19645","Özce Akaryakıt İstasyonu","Söke",37.7986,27.4695,240,12],
      ["7849","Novada Söke","Söke",37.768233,27.426224,400,14],
      ["5853","Söke Ticaret Borsası","Söke",37.75406,27.416729,180,2]
    ]
  },
  afyon: {
    province: "Afyonkarahisar", road: "D650", places: ["Afyonkarahisar","Sandıklı","Dinar"],
    source: "afyonkarahisar",
    stations: [
      ["7275","Watermall AVM","Merkez",38.789717,30.459062,400,15],
      ["23826","Kolaylı Cumhuriyet Tesisleri","Sinanpaşa",38.794428,30.388813,400,14],
      ["22139","Köfteci Yusuf Sandıklı","Sandıklı",38.43478,30.25003,240,4],
      ["21420","Shell Sandıklı","Sandıklı",38.40575,30.227089,180,4],
      ["14574","Iyaş Dinar AVM","Dinar",38.056471,30.144561,400,6]
    ]
  }
};
