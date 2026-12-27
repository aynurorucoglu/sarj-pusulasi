"use strict";
const query=new URLSearchParams(location.search);
const city=query.get("il");
if (/^[a-z0-9-]{1,40}$/.test(city??"")) {
  document.querySelector("form").action="/yatirimci-girisi?il="+encodeURIComponent(city);
}
const status=document.getElementById("login-status");
const messages={hata:"Kullanıcı adı veya parola hatalı.",bekle:"Çok fazla başarısız deneme. Bir dakika sonra tekrar deneyin."};
const result=query.get("durum");
if (Object.hasOwn(messages,result)) {
  status.textContent=messages[result];
  status.hidden=false;
}
