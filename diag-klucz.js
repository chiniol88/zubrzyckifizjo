// TYMCZASOWA strona diagnostyczna (do usunięcia): sprawdza, jak Supabase odpowiada na nowy i stary klucz po zalogowaniu.
const U="https://xqjrlzsdfyjeajfkathx.supabase.co",NEW="sb_publishable_6Q2bmq1SJzctGwY401UloQ_KMEJUMBC",OLD="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxanJsenNkZnlqZWFqZmthdGh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1NjUzMzgsImV4cCI6MjA4ODE0MTMzOH0.sFWfnIV0tpNnwB65du9dNYTMSelrlEpMXxWf4Mcww4g";
const out=document.getElementById("out");const log=t=>{out.textContent+=t+"\n";};
async function call(label,url,opts){try{const r=await fetch(url,opts);const b=(await r.text()).slice(0,160).replace(/eyJ[A-Za-z0-9._-]+/g,"<jwt>");log(label+" -> "+r.status+" "+b);return r;}catch(e){log(label+" -> BŁĄD "+e);}}
document.getElementById("go").onclick=async()=>{
  out.textContent="";const email=document.getElementById("e").value,password=document.getElementById("p").value;
  const r=await call("1 logowanie (nowy klucz)",U+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:NEW,"Content-Type":"application/json"},body:JSON.stringify({email,password})});
  if(!r||!r.ok){log("Koniec: logowanie nie przeszło.");return;}
  const d=await (await fetch(U+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:NEW,"Content-Type":"application/json"},body:JSON.stringify({email,password})})).json();
  const t=d.access_token;log("token: "+(t?("jest, długość "+t.length+", zaczyna się od "+t.slice(0,3)):"BRAK"));
  await call("2 dane: nowy klucz + token",U+"/rest/v1/app_data?select=key&limit=3",{headers:{apikey:NEW,Authorization:"Bearer "+t}});
  await call("3 dane: stary klucz + token",U+"/rest/v1/app_data?select=key&limit=3",{headers:{apikey:OLD,Authorization:"Bearer "+t}});
  await call("4 dane: nowy klucz bez Authorization",U+"/rest/v1/app_data?select=key&limit=3",{headers:{apikey:NEW}});
  await call("5 użytkownik: nowy klucz + token",U+"/auth/v1/user",{headers:{apikey:NEW,Authorization:"Bearer "+t}});
  await call("6 odświeżenie: nowy klucz",U+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:NEW,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:d.refresh_token})});
  log("Koniec.");
};
