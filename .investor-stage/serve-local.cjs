const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");

const host = "127.0.0.1";
const port = Number(process.env.KDS_PORT || 8765);
const origin = "http://" + host + ":" + port;
const root = path.join(__dirname, "dist");
const accountsFile = path.join(__dirname, ".investor-accounts.json");
const sessionDuration = 4 * 60 * 60 * 1000;
const sessions = new Map();
const publicFiles = new Set(["index.html","style.css","driver.js","driver-data.js","investor-login.html","investor-login.js"]);
const protectedFiles = new Set(["province.html","province.js","province-data.js","facility-data.js",
  "investment-scenario.js","district-coverage.csv","candidate-facilities.csv"]);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".csv": "text/csv; charset=utf-8"
};
const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};
const cookie = (token, seconds) => "kds_investor=" + token +
  "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + seconds;
let failureCount = 0;
let failureReset = 0;

function redirect(res, location, extraHeaders = {}) {
  res.writeHead(303, {...headers, Location:location, ...extraHeaders}).end();
}

function sendFile(res, filename, status = 200) {
  fs.readFile(path.join(root, filename), (error, contents) => {
    if (error) return res.writeHead(error.code === "ENOENT" ? 404 : 500, headers).end();
    res.writeHead(status, {...headers, "Content-Type":types[path.extname(filename)]}).end(contents);
  });
}

function getAccount(username) {
  try {
    const accounts = JSON.parse(fs.readFileSync(accountsFile, "utf8"));
    return Object.hasOwn(accounts, username) ? accounts[username] : undefined;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

function validSession(token) {
  const session = sessions.get(token);
  if (!session) return false;
  const account = getAccount(session.username);
  if (session.expires <= Date.now() || account?.role !== "investor" || account.hash !== session.hash) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function panelPath(city) {
  return "/province.html" + (/^[a-z0-9-]{1,40}$/.test(city ?? "") ? "?il=" + city : "");
}

async function readForm(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) return null;
    chunks.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
}

async function login(req, res, url, token) {
  const form=await readForm(req);
  const now=Date.now();
  if (now>=failureReset) {
    failureCount=0;
    failureReset=now+60_000;
  }
  if (failureCount>=5) return redirect(res,"/yatirimci-girisi?durum=bekle");
  const username=form?.get("username")?.trim().toLowerCase() ?? "";
  const password=form?.get("password") ?? "";
  const account=getAccount(username);
  const hash=scryptSync(password,account?.salt ?? "kds-local-login",64);
  const matches=timingSafeEqual(hash,Buffer.from(account?.hash ?? "0".repeat(128),"hex"));
  if (account?.role!=="investor" || !matches) {
    failureCount++;
    const city=panelPath(url.searchParams.get("il")).split("?")[1];
    return redirect(res,"/yatirimci-girisi?durum=hata"+(city ? "&"+city : ""));
  }
  failureCount=0;
  sessions.delete(token);
  for (const [id,session] of sessions) if (session.expires<=now) sessions.delete(id);
  const sessionToken=randomBytes(32).toString("hex");
  sessions.set(sessionToken,{username,hash:account.hash,expires:now+sessionDuration});
  redirect(res,panelPath(url.searchParams.get("il")),{"Set-Cookie":cookie(sessionToken,sessionDuration/1000)});
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.headers.host !== host+":"+port && req.headers.host !== "localhost:"+port) {
      return res.writeHead(400,headers).end();
    }
    const url = new URL(req.url, origin);
    const pathname = decodeURIComponent(url.pathname);
    const token = req.headers.cookie?.match(/(?:^|;\s*)kds_investor=([a-f0-9]{64})(?:;|$)/)?.[1];
    if (req.method === "POST") {
      const requestOrigin = "http://"+req.headers.host;
      if (req.headers.origin !== requestOrigin) return res.writeHead(403,headers).end();
      if (pathname === "/oturum-kapat") {
        sessions.delete(token);
        return redirect(res,"/",{"Set-Cookie":cookie("",0)});
      }
      if (pathname === "/yatirimci-girisi") return await login(req,res,url,token);
      return res.writeHead(404,headers).end();
    }
    if (req.method !== "GET") return res.writeHead(405,{...headers,Allow:"GET, POST"}).end();
    if (pathname === "/yatirimci-girisi") {
      if (validSession(token)) return redirect(res,panelPath(url.searchParams.get("il")));
      return sendFile(res,"investor-login.html");
    }
    const filename=pathname==="/" ? "index.html" : pathname.slice(1);
    if (protectedFiles.has(filename)) {
      if (validSession(token)) return sendFile(res,filename);
      if (filename === "province.html") {
        const query = panelPath(url.searchParams.get("il")).split("?")[1];
        return redirect(res,"/yatirimci-girisi"+(query ? "?"+query : ""));
      }
      return res.writeHead(401,headers).end();
    }
    if (publicFiles.has(filename)) return sendFile(res,filename);
    res.writeHead(404,headers).end();
  } catch (error) {
    console.error(error.message);
    if (!res.headersSent) res.writeHead(500,headers);
    res.end();
  }
});

server.on("error", error => {
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log(origin);
  if (process.argv.includes("--open")) {
    const chrome = path.join(process.env.ProgramFiles,"Google","Chrome","Application","chrome.exe");
    const browser = fs.existsSync(chrome)
      ? spawn(chrome,[origin],{detached:true,stdio:"ignore"})
      : spawn("rundll32.exe",["url.dll,FileProtocolHandler",origin],{detached:true,stdio:"ignore"});
    browser.unref();
  }
});



