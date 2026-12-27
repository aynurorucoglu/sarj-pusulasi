const fs=require("node:fs");
const path=require("node:path");
const { randomBytes,scryptSync }=require("node:crypto");
const readline=require("node:readline/promises");

async function main() {
  const prompt=readline.createInterface({input:process.stdin,output:process.stdout});
  let username;
  try {
    username=(process.argv[2] ?? await prompt.question("Yatirimci kullanici adi: ")).trim().toLowerCase();
  } finally { prompt.close(); }
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) {
    throw new Error("3-32 karakter kullanin: harf, rakam, nokta, tire veya alt cizgi.");
  }
  const file=path.join(__dirname,".investor-accounts.json");
  const accounts=fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,"utf8")) : {};
  const password=randomBytes(15).toString("base64url");
  const salt=randomBytes(16).toString("hex");
  accounts[username]={role:"investor",salt,hash:scryptSync(password,salt,64).toString("hex")};
  const temporary=file+"."+process.pid+".tmp";
  fs.writeFileSync(temporary,JSON.stringify(accounts,null,2)+"\n",{flag:"wx",mode:0o600});
  fs.renameSync(temporary,file);
  console.log("Kullanici adi:",username);
  console.log("Parola (yalnizca simdi gosterilir):",password);
}
main().catch(error=>{ console.error(error.message); process.exitCode=1; });

