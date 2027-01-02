const { useState, useEffect, useMemo, useContext, createContext, useRef } = React;
const DarkCtx = createContext(false);
const DemoCtx = createContext(false);
const MachinesCtx = createContext(null);
const FinancesCtx = createContext(null);
const RentalsCtx = createContext(null);
const StockCtx = createContext(null);
const SecCtx = createContext(null);   // stan i operacje szyfrowania/kopii (dla Ustawień)
const DurCtx = createContext({visit:60,delivery:30,pickup:10,event:60});   // domyślny czas trwania wpisów w kalendarzu (minuty), z Ustawień
// Tryb demo: znacznik czytany raz, przy starcie. Wymyślone dane i udawana baza są w demo.js.
const FZ_DEMO_KEY="fizjo-demo";
const FZ_DEMO=(()=>{try{return localStorage.getItem(FZ_DEMO_KEY)==="1";}catch(e){return false;}})();

// drobne ustawienia widoku w przeglądarce (np. widok kalendarza): w demo osobne, w pamięci
const _demoMem=new Map();
const fzStore=FZ_DEMO
  ?{getItem:k=>_demoMem.has(k)?_demoMem.get(k):null,setItem:(k,v)=>{_demoMem.set(k,String(v));}}
  :{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};

// kopie, hasło i klucz szyfrowania dotyczą prawdziwych danych, więc w demo są wyłączone (żeby nie pomylić kopii demo z prawdziwą)
const demoStop=()=>window.alert("To dotyczy prawdziwych danych. Najpierw wyłącz tryb demo.");
const demoName=(name,idx)=>name?`Pacjent ${idx+1}`:"—";
const demoPhone=()=>"***-***-***";
const demoAddr=()=>"*** **";
const demoAmt=()=>"****";
const useDemo=()=>useContext(DemoCtx);
const maskName=(demo,name,idx)=>demo?demoName(name,idx||0):name;
const maskPhone=(demo,phone)=>demo?demoPhone():phone;
const maskAddr=(demo,addr)=>demo?demoAddr():addr;
const maskEmail=(demo,email)=>demo&&email?"***@***":email;
// łagodna kontrola adresu e-mail (ostrzeżenie, nie blokada): coś@coś.coś bez spacji
// adresy e-mail pacjenta: lista emails [{id,address,label}] albo (starsze dane) pojedyncze pole email; pierwszy adres jest też w pat.email
const getEmails=pat=>{
  const list=pat&&Array.isArray(pat.emails)?pat.emails.filter(x=>x&&typeof x==="object"&&String(x.address||"").trim()):[];
  if(list.length)return list;
  const one=pat&&typeof pat.email==="string"?pat.email.trim():"";
  return one?[{id:"legacy",address:one,label:""}]:[];
};
const emailOk=e=>{const s=String(e==null?"":e).trim();return !s||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);};
const maskAmt=(demo,amt)=>demo?demoAmt():amt;
// diagnozy, notatki, opisy numerów (np. "córka"), daty urodzin: w trybie demo zamiast treści same kropki
const demoText=()=>"••••••";
const maskText=(demo,t)=>demo&&t?demoText():t;

const SUPA_URL = "https://xqjrlzsdfyjeajfkathx.supabase.co";
const SUPA_ANON = "sb_publishable_6Q2bmq1SJzctGwY401UloQ_KMEJUMBC";   // klucz publiczny (nie JWT): tylko w nagłówku apikey, Bearer wyłącznie z tokenem zalogowanego użytkownika

// Token sesji — ustawiany po zalogowaniu przez Supabase Auth
let _supaToken = null;
let _lastAuthTs = 0;       // kiedy token był ostatnio odnowiony/pobrany (0 = nieznane, odnowimy wkrótce po starcie)
let _refreshPromise = null;
const getHeaders = () => {
  const h = {"apikey": SUPA_ANON, "Content-Type": "application/json"};
  if(_supaToken) h["Authorization"] = `Bearer ${_supaToken}`;   // nowy klucz publishable nie jest JWT: bez tokenu użytkownika nagłówka Authorization nie wysyłamy
  return h;
};

// Supabase Auth
async function supaSignIn(email, password) {
  const r = await fetch(`${SUPA_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {"apikey": SUPA_ANON, "Content-Type": "application/json"},
    body: JSON.stringify({email, password})
  });
  const d = await r.json();
  if(d.access_token) {
    _supaToken = d.access_token;
    // Zapisz refresh token w sessionStorage (znika po zamknięciu przeglądarki)
    sessionStorage.setItem("fizjo-refresh", d.refresh_token);
    sessionStorage.setItem("fizjo-token", d.access_token);
    _lastAuthTs = Date.now();
    return {ok: true};
  }
  return {ok: false, error: d.error_description || d.msg || "Błąd logowania"};
}

async function supaRefresh() {
  const refresh = sessionStorage.getItem("fizjo-refresh");
  if(!refresh) return false;
  try {
    const r = await fetch(`${SUPA_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {"apikey": SUPA_ANON, "Content-Type": "application/json"},
      body: JSON.stringify({refresh_token: refresh})
    });
    const d = await r.json();
    if(d.access_token) {
      _supaToken = d.access_token;
      sessionStorage.setItem("fizjo-token", d.access_token);
      sessionStorage.setItem("fizjo-refresh", d.refresh_token);
      _lastAuthTs = Date.now();
      return true;
    }
    // Serwer odrzucił odnowienie (a nie brak internetu): sesja naprawdę wygasła, trzeba się zalogować ponownie
    if(r.status>=400&&r.status<500) window.dispatchEvent(new CustomEvent("fizjo-session-expired"));
    return false;
  } catch { return false; } // brak internetu: spróbujemy później
}
// Jedno odnowienie naraz (11 kluczy danych może dostać odmowę w tej samej chwili, a token odświeżający jest jednorazowy)
function supaRefreshOnce() {
  if(!_refreshPromise) _refreshPromise = supaRefresh().finally(()=>{_refreshPromise=null;});
  return _refreshPromise;
}
// Zapytanie do bazy: po odmowie 401 (wygasła przepustka) odnawia logowanie i ponawia zapytanie raz
async function apiFetch(url, mk) {
  if(FZ_DEMO) return demoFetch(url, mk());   // tryb demo: wymyślone dane z pamięci, nic nie idzie do bazy ani z bazy
  let r = await fetch(url, mk());
  if(r.status === 401 && await supaRefreshOnce()) r = await fetch(url, mk());
  return r;
}
// Cicho odnawia logowanie, zanim wygaśnie (co kilka minut sprawdza wiek tokenu; odnawia po 40 min i po powrocie do apki)
function startAuthKeepAlive() {
  const tick = () => { if(Date.now()-_lastAuthTs > 40*60*1000) supaRefreshOnce(); };
  const iv = setInterval(tick, 5*60*1000);
  const vis = () => { if(document.visibilityState==="visible") tick(); };
  document.addEventListener("visibilitychange", vis);
  return () => { clearInterval(iv); document.removeEventListener("visibilitychange", vis); };
}

async function supaSignOut() {
  sessionStorage.removeItem("fizjo-token");
  sessionStorage.removeItem("fizjo-refresh");
  _supaToken = null;
}

async function dbGet(key) {
  try {
    const r = await apiFetch(`${SUPA_URL}/rest/v1/app_data?key=eq.${key}&select=value`,
      ()=>({headers: getHeaders()}));
    if(!r.ok) return {data: null, ts: 0, error: true};
    const d = await r.json();
    if(!Array.isArray(d)) return {data: null, ts: 0, error: true};
    const raw = d[0]?.value ?? null;
    if(raw === null) return {data: null, ts: 0, error: false};
    // Zaszyfrowany wiersz: bez klucza NIE udajemy, że danych nie ma (to byłby błąd wczytania), ze złym kluczem też błąd
    if(raw && typeof raw === 'object' && raw._e){
      if(!FZ_CRYPTO.dek){
        if(FZ_CRYPTO.state==="off") window.dispatchEvent(new CustomEvent("fizjo-crypto-changed"));
        return {data: null, ts: 0, error: true};
      }
      try{ return {data: await czDecrypt(key, raw._e), ts: raw._ts||0, error: false}; }
      catch{ return {data: null, ts: 0, error: true}; }
    }
    if(raw && typeof raw === 'object' && '_ts' in raw) return {data: raw._d, ts: raw._ts, error: false};
    return {data: raw, ts: 0, error: false};
  } catch { return {data: null, ts: 0, error: true}; }
}
async function dbSet(key, value, keepalive=false) {
  try {
    // Gdy dane są szyfrowane (albo jeszcze nie wiemy), NIGDY nie zapisujemy jawnego tekstu ani niczego nie nadpisujemy
    const st=FZ_CRYPTO.state;
    if(st==="locked"||st==="checking"||st==="error") return false;
    if(st==="on"&&!FZ_CRYPTO.dek) return false;
    let stored={_d: value, _ts: Date.now()}, hist=value;
    if(st==="on"){
      const env=await czEncrypt(key, value);
      stored={_e: env, _ts: Date.now()}; hist={_e: env};
    }
    const r=await apiFetch(`${SUPA_URL}/rest/v1/app_data`, ()=>({method: "POST",
      headers: {...getHeaders(), "Prefer": "resolution=merge-duplicates"},
      body: JSON.stringify({key, value: stored}),
      keepalive}));
    if(r.ok&&!FZ_DEMO){
      // Cichy zapis historii — nie blokuje ani nie wpływa na wynik głównego zapisu.
      // Przycinanie do ostatnich N wersji per klucz robi trigger w bazie (patrz SQL do wdrożenia w Supabase).
      fetch(`${SUPA_URL}/rest/v1/app_data_history`, {method:"POST",
        headers: getHeaders(),
        body: JSON.stringify({key, value: hist}),
        keepalive}).catch(()=>{});
    }
    return r.ok;
  } catch { return false; }
}
let _savingCount=0;
const _failingKeys=new Set();
const _notifySave=()=>window.dispatchEvent(new CustomEvent("fizjo-save",{detail:_savingCount>0}));
const _notifySaveError=()=>window.dispatchEvent(new CustomEvent("fizjo-save-error",{detail:_failingKeys.size>0}));
// Klucze, których nie udało się wczytać z bazy (apka ponawia próbę i niczego wtedy nie zapisuje)
const _loadFailKeys=new Set();
const _notifyLoadError=()=>window.dispatchEvent(new CustomEvent("fizjo-load-error",{detail:[..._loadFailKeys]}));
// Bezpiecznik: zapis, który skraca listę o połowę (albo do zera), wymaga potwierdzenia.
// Świadome operacje masowe (np. wczytanie kopii po potwierdzeniu) wyłączają go na chwilę.
let _allowShrinkUntil=0;
const allowShrinkFor=ms=>{_allowShrinkUntil=Date.now()+ms;};
const SHRINK_LABELS={"fizjo-visits":"wizyty","fizjo-patients":"pacjenci","fizjo-rentals":"wypożyczenia","fizjo-finances":"wpisy w finansach","fizjo-nfz":"sprawy wózków","fizjo-todos":"zadania","fizjo-events":"wydarzenia","fizjo-machines":"sztuki sprzętu"};
const _shrinks=(prev,cur)=>Array.isArray(cur)&&(prev>=10?cur.length<=prev/2:prev>=3?cur.length===0:false);

// ── USZKODZONE WPISY: jeden zły rekord nie może wywalać całej apki ────────────────
// Czyścimy tylko w pamięci, przy wczytaniu z bazy i przy wczytaniu kopii: pusty wpis (null, {}, tekst) znika z listy,
// a listy wpłat/cykli/przedłużeń i nazwisko pacjenta dostają bezpieczną wartość. Baza zmienia się dopiero przy
// następnym zapisie tej listy przez użytkownika. Gdy cały zbiór nie jest listą, NIE zgadujemy (ok:false → apka
// nic nie zapisuje i pokazuje ekran "Nie udało się wczytać danych").
const FZ_LIST_KEYS=["fizjo-visits","fizjo-patients","fizjo-rentals","fizjo-finances","fizjo-nfz","fizjo-todos","fizjo-events","fizjo-machines"];
const _isRec=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const _recs=a=>{const f=a.filter(x=>_isRec(x)&&Object.keys(x).length>0);return f.length===a.length?a:f;};
const _fixRental=r=>{
  let o=r;
  for(const k of ["payments","cycles","extensions"]){
    if(!(k in r)||r[k]==null)continue;
    const v=r[k],f=Array.isArray(v)?_recs(v):[];
    if(f!==v){if(o===r)o={...r};o[k]=f;}
  }
  return o;
};
const _fixPatient=p=>typeof p.name==="string"?p:{...p,name:p.name==null?"":String(p.name)};
function fzClean(key,v){
  if(!FZ_LIST_KEYS.includes(key))return {ok:true,value:v};
  if(!Array.isArray(v))return {ok:false};
  let a=_recs(v);
  const fix=key==="fizjo-rentals"?_fixRental:key==="fizjo-patients"?_fixPatient:null;
  if(fix){let ch=false;const m=a.map(x=>{const y=fix(x);if(y!==x)ch=true;return y;});if(ch)a=m;}
  return {ok:true,value:a};
}

function usePersistedState(key, initial, ready=true) {
  const [state, setState] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  const userChanged = React.useRef(false);
  const stateRef = React.useRef(state);
  const loadedTsRef = React.useRef(0);
  const initialLoadOk = React.useRef(false);
  const savingRef = React.useRef(false);
  const [retry,setRetry] = useState(0);
  const baseLenRef = React.useRef(0);        // ile wpisów miała lista przy ostatnim wczytaniu/zapisie
  const lastGoodRef = React.useRef(initial); // ostatnia wersja znana jako zgodna z bazą (do cofnięcia odrzuconej zmiany)
  const shrinkOkRef = React.useRef(null);    // wersja, którą użytkownik już potwierdził mimo skrócenia listy
  stateRef.current = state;

  // Initial load
  useEffect(()=>{
    if(!ready){setLoaded(false);userChanged.current=false;initialLoadOk.current=false;return;}
    setLoaded(false);
    userChanged.current=false;
    initialLoadOk.current=false;
    let dead=false,timer=null;
    dbGet(key).then(({data:raw,ts,error})=>{
      if(dead)return;
      let v=raw,bad=error;
      if(!bad&&raw!==null){const c=fzClean(key,raw);if(c.ok)v=c.value;else bad=true;}
      if(bad){
        // Nie udało się wczytać (albo zbiór ma nieznany kształt): nie udajemy, że danych nie ma, niczego nie zapisujemy i próbujemy ponownie
        if(!_loadFailKeys.has(key)){_loadFailKeys.add(key);_notifyLoadError();}
        timer=setTimeout(()=>setRetry(n=>n+1),4000);
        return;
      }
      if(_loadFailKeys.delete(key))_notifyLoadError();
      initialLoadOk.current=true;
      if(!userChanged.current&&v!==null){setState(v);loadedTsRef.current=ts;lastGoodRef.current=v;baseLenRef.current=Array.isArray(v)?v.length:0;}
      setLoaded(true);
    });
    return()=>{dead=true;clearTimeout(timer);};
  },[ready,retry]);

  // Próba zapisu — NIE czyści flagi "do zapisania" jeśli zapis się nie powiódł (np. brak internetu),
  // dzięki czemu polling (niżej) nigdy nie nadpisze lokalnej, jeszcze niezapisanej zmiany danymi z serwera
  const attemptSave=React.useCallback(()=>{
    if(!loaded||!ready||!userChanged.current||!initialLoadOk.current||savingRef.current)return;
    const cur=stateRef.current;
    if(_shrinks(baseLenRef.current,cur)&&Date.now()>_allowShrinkUntil&&shrinkOkRef.current!==cur){
      const ok=window.confirm('Ta zmiana zmniejsza listę "'+(SHRINK_LABELS[key]||key)+'" z '+baseLenRef.current+' do '+cur.length+' wpisów.\n\nOK = zapisz zmianę, Anuluj = cofnij zmianę.');
      if(!ok){userChanged.current=false;setState(lastGoodRef.current);return;}
      shrinkOkRef.current=cur;
    }
    savingRef.current=true;
    _savingCount++;_notifySave();
    const saveTs=Date.now();
    dbSet(key,cur).then(ok=>{
      if(ok){
        userChanged.current=false;
        loadedTsRef.current=saveTs;
        lastGoodRef.current=cur;baseLenRef.current=Array.isArray(cur)?cur.length:0;
        if(_failingKeys.delete(key))_notifySaveError();
      } else if(!_failingKeys.has(key)){
        _failingKeys.add(key);_notifySaveError();
      }
    }).finally(()=>{savingRef.current=false;_savingCount--;_notifySave();});
  },[key,loaded,ready]);

  // Save on user changes (debounced 300ms)
  useEffect(()=>{
    if(!loaded||!ready||!userChanged.current||!initialLoadOk.current)return;
    const t=setTimeout(attemptSave,300);
    return()=>clearTimeout(t);
  },[state,loaded,ready,attemptSave]);

  // Retry co 5s dopóki jest niezapisana zmiana — łapie przypadki gdy zapis nie powiódł się
  // z powodu chwilowego braku internetu, bez czekania na kolejną zmianę/zamknięcie karty
  useEffect(()=>{
    if(!loaded||!ready)return;
    const id=setInterval(()=>{if(userChanged.current)attemptSave();},5000);
    return()=>clearInterval(id);
  },[loaded,ready,attemptSave]);

  // Zapis gdy apka schodzi w tło (visibilitychange) lub strona się zamyka (pagehide)
  // pagehide używa keepalive=true — przeglądarka nie anuluje requestu przy zamknięciu karty
  useEffect(()=>{
    const flushBg=()=>{
      // Tylko przy schodzeniu w tło, nie przy powrocie — przy powrocie działa conflict check
      if(document.visibilityState!=="hidden")return;
      attemptSave();
    };
    const flushClose=()=>{
      if(loaded&&ready&&userChanged.current&&initialLoadOk.current){
        const cur=stateRef.current;
        if(_shrinks(baseLenRef.current,cur)&&Date.now()>_allowShrinkUntil&&shrinkOkRef.current!==cur)return;
        dbSet(key,cur,true);
      }
    };
    document.addEventListener("visibilitychange",flushBg);
    window.addEventListener("pagehide",flushClose);
    return()=>{
      document.removeEventListener("visibilitychange",flushBg);
      window.removeEventListener("pagehide",flushClose);
    };
  },[loaded,ready,attemptSave]);

  // Ostrzeżenie przeglądarki przy próbie zamknięcia karty z niezapisaną zmianą
  useEffect(()=>{
    const onBeforeUnload=e=>{
      if(userChanged.current){e.preventDefault();e.returnValue="";}
    };
    window.addEventListener("beforeunload",onBeforeUnload);
    return()=>window.removeEventListener("beforeunload",onBeforeUnload);
  },[]);

  // Wspólna funkcja: pobierz dane z serwera i zastosuj lokalnie jeśli inne — ale tylko gdy
  // nie mamy lokalnej niezapisanej zmiany (nigdy nie nadpisuje czegoś co czeka na zapis)
  const pullFromServer=React.useCallback(()=>{
    if(userChanged.current)return;
    dbGet(key).then(({data:raw,ts})=>{
      if(raw===null||userChanged.current)return;
      const c=fzClean(key,raw);
      if(!c.ok)return;
      const v=c.value;
      try{
        if(JSON.stringify(v)!==JSON.stringify(stateRef.current)){
          setState(v);
          loadedTsRef.current=ts;
          lastGoodRef.current=v;baseLenRef.current=Array.isArray(v)?v.length:0;
        }
      }catch{}
    });
  },[key]);

  // Polling co 30s — synchronizacja między urządzeniami
  useEffect(()=>{
    if(!loaded||!ready)return;
    const interval=setInterval(pullFromServer,30000);
    return()=>clearInterval(interval);
  },[loaded,ready,pullFromServer]);

  // Natychmiastowe odświeżenie po powrocie do karty/apki (nie czekaj do 30s) — ważne przy
  // używaniu apki na 2 urządzeniach (np. telefon + laptop): po powrocie do urządzenia, które
  // długo stało w tle, dociągamy najnowsze dane ZANIM zdążysz coś na nim wpisać na nieaktualnej wersji
  useEffect(()=>{
    if(!loaded||!ready)return;
    const onResume=()=>{if(document.visibilityState==="visible")pullFromServer();};
    document.addEventListener("visibilitychange",onResume);
    return()=>document.removeEventListener("visibilitychange",onResume);
  },[loaded,ready,pullFromServer]);

  // Wykrywanie konfliktu: gdy karta staje się aktywna, sprawdź czy serwer ma nowsze dane
  useEffect(()=>{
    if(!loaded||!ready)return;
    const onVisible=()=>{
      if(document.visibilityState!=="visible"||!userChanged.current)return;
      dbGet(key).then(({ts})=>{
        if(ts>loadedTsRef.current+2000&&userChanged.current){
          window.dispatchEvent(new CustomEvent("fizjo-conflict",{detail:{key}}));
        }
      });
    };
    document.addEventListener("visibilitychange",onVisible);
    return()=>document.removeEventListener("visibilitychange",onVisible);
  },[loaded,ready]);

  // Wartość podana wprost (np. z wczytanej kopii) przechodzi przez to samo czyszczenie co dane z bazy;
  // zbiór o złym kształcie jest ignorowany (lepiej nic nie zmienić niż wywalić apkę)
  const setStateUser = React.useCallback((v)=>{
    if(typeof v!=="function"){
      const c=fzClean(key,v);
      if(!c.ok){try{console.warn("Pominięto zbiór o nieznanym kształcie:",key);}catch{}return;}
      v=c.value;
    }
    userChanged.current=true;setState(v);
  },[key]);
  return [state,setStateUser,loaded];
}

// ── UTILS ─────────────────────────────────────────────────────────────────
const todayLocal = () => { const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
// tygodnie → miesiąc: 52/12 (≈4,33), a nie 4
const WEEKS_PER_MONTH = 52/12;
const dateDiff = (a,b) => { const [ay,am,ad]=a.split("-").map(Number),[by,bm,bd]=b.split("-").map(Number); return Math.round((Date.UTC(by,bm-1,bd)-Date.UTC(ay,am-1,ad))/86400000); };
const visitStatus = v => {
  if(v.status==="zakończona") return "zakończona";
  if(v.status==="anulowana") return "anulowana";
  if(!v.date) return "zaplanowana";
  return new Date(v.date+"T"+(v.time||"00:00")+":00") <= new Date() ? "zakończona" : "zaplanowana";
};
const emptyVisit = () => ({date:todayLocal(),time:"15:00",type:"Rehabilitacja domowa",price:"150",status:"zaplanowana",patientName:"",patientId:null,notes:""});
// kopia wizyty ("Powiel"): bez numeru, znacznika pominięcia w Finansach i pól pomocniczych listy
const visitCopy = v => {
  const c={...v};
  ["id","skipFinance","_t","_d","_time"].forEach(k=>delete c[k]);
  return {...c,date:todayLocal(),status:"zaplanowana",price:String(v.price)};
};
// wizyty bez numeru dostają numer, a te z tym samym numerem (dawne "Powiel") dostają osobne. Nic nie jest kasowane.
// Stary numer zostaje przy wizycie pasującej do wiersza w Finansach, a gdy takiej nie ma, przy najstarszej.
const uniqueVisitIds = (visits,finances) => {
  const list=visits||[], byId=new Map(), keep=new Set();
  list.forEach((v,i)=>{if(v&&v.id)byId.set(v.id,[...(byId.get(v.id)||[]),i]);});
  byId.forEach((idx,id)=>{
    const row=(finances||[]).find(f=>f.sourceId==="visit-"+id);
    const match=row?idx.find(i=>list[i].date===row.date&&+list[i].price===+row.amount):undefined;
    keep.add(match===undefined?idx.reduce((a,b)=>(list[b].date||"")<(list[a].date||"")?b:a):match);
  });
  if(!list.some((v,i)=>v&&!keep.has(i)))return visits;
  const taken=new Set(byId.keys());
  return list.map((v,i)=>{
    if(!v||keep.has(i))return v;
    if(!v.id)return {...v,id:Date.now()+Math.random()};
    // zdublowany numer: nowy wynika ze starego, więc dwa urządzenia otwarte naraz nadadzą ten sam i przychód nie dopisze się dwa razy
    let id=+v.id||Date.now();do{id+=1/1024;}while(taken.has(id));
    taken.add(id);
    return {...v,id};
  });
};
// ── URODZINY W KALENDARZU ─────────────────────────────────────────────────
// Liczone na bieżąco z kart pacjentów (birthday: "RRRR-MM-DD" albo "MM-DD"), nigdzie niezapisywane. Archiwum pomijamy, 29 lutego w zwykłym roku wypada 28 lutego.
const birthdayMap = patients => {
  const m=new Map();
  (patients||[]).forEach(p=>{
    const x=p&&!p.archived&&/^(?:(\d{4})-)?(\d\d-\d\d)$/.exec(p.birthday||"");if(!x)return;
    if(!m.has(x[2]))m.set(x[2],[]);
    m.get(x[2]).push({p,year:+x[1]||0});
  });
  m.forEach(l=>l.sort((a,b)=>(a.p.name||"").localeCompare(b.p.name||"","pl")));
  return m;
};
const birthdaysOn = (map,ds) => {
  const y=+ds.slice(0,4),md=ds.slice(5),leap=y%4===0&&(y%100!==0||y%400===0);
  return [...(map.get(md)||[]),...(md==="02-28"&&!leap?map.get("02-29")||[]:[])].filter(x=>x.year<=y).map(x=>({p:x.p,age:x.year&&x.year<y?y-x.year:null}));
};
const yearsPl = n => n===1?"1 rok":n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?n+" lata":n+" lat";

// ── OSOBA BEZ NAZWISKA ────────────────────────────────────────────────────
// Dostawa z SMS-a bez nazwiska: w miejscu nazwiska stoi nazwa tymczasowa (adres, potem telefon), a pole noName pamięta tę nazwę.
// Znacznik działa tylko, dopóki nazwa się nie zmieni, więc nazwisko wpisane gdziekolwiek (także w /nowa/) samo go gasi.
const isXXX = n => /^x{2,}\d*$/i.test(String(n==null?"":n).replace(/[\s.,?_()-]/g,""));
const isNoName = o => {
  if(!o)return false;
  const n=String((o.patientName!==undefined?o.patientName:o.name)||"").trim();
  return !!n&&(o.noName===n||isXXX(n)||n===String(o.address||"").trim());
};
const takenNames = (patients,rentals,nfzCases,skip) => new Set([...(patients||[]).filter(p=>p&&!(skip&&skip(p,"p"))).map(p=>p.name),...(rentals||[]).filter(r=>r&&!(skip&&skip(r,"r"))).map(r=>r.patientName),...(nfzCases||[]).filter(c=>c&&!(skip&&skip(c,"n"))).map(c=>c.patientName)].filter(Boolean));
// powtórzona nazwa dostaje numer, żeby nic, co szuka osoby po nazwie, nie trafiło na kogoś innego
const tempPersonName = (address,phone,taken) => {
  const base=String(address||"").trim()||String(phone||"").trim()||"Bez nazwiska";
  let n=base,i=2;while(taken.has(n))n=base+" ("+(i++)+")";
  return n;
};
// karta tymczasowa t znika na rzecz karty p: to, co ktoś na niej zapisał (e-mail, notatki, ustawienia szyny), przechodzi dalej
const joinCards = (p,t) => {
  if(!t)return p;
  const have=getEmails(p),add=getEmails(t).filter(e=>!have.some(x=>x.address.trim().toLowerCase()===e.address.trim().toLowerCase()));
  const o={...p};
  if(add.length){o.emails=[...have,...add].map((x,i)=>x.id==="legacy"?{...x,id:Date.now()+i}:x);o.email=o.emails[0].address;}
  if(String(t.notes||"").trim())o.notes=[p.notes,t.notes].filter(x=>String(x||"").trim()).join("\n");
  if(!p.diagnosis&&t.diagnosis)o.diagnosis=t.diagnosis;
  if(Array.isArray(t.cpmLog)&&t.cpmLog.length)o.cpmLog=[...(Array.isArray(p.cpmLog)?p.cpmLog:[]),...t.cpmLog];
  return o;
};
// Do kogo należy wpis (wypożyczenie, wizyta, wózek): po numerze karty, a wpis bez numeru tylko wtedy, gdy kartę o tej nazwie ma jedna osoba.
const personKeyer = patients => {
  const ids=new Set(),byN=new Map();
  (patients||[]).forEach(p=>{if(!p)return;ids.add(p.id);byN.set(p.name,byN.has(p.name)?null:p.id);});
  const cardOf=x=>{if(!x)return null;if(x.patientId!=null&&ids.has(x.patientId))return x.patientId;const c=byN.get(x.patientName);return c==null?null:c;};
  return {ids,cardOf,key:x=>{const c=cardOf(x);return c!=null?"c"+c:"n"+((x&&x.patientName)||"");}};
};
const sameName = (a,b) => String(a||"").trim().toLowerCase()===String(b||"").trim().toLowerCase();
const mapSame = (l,fn) => {let ch=false;const o=l.map(x=>{const y=fn(x);if(y!==x)ch=true;return y;});return ch?o:l;};
// JEDYNE miejsce, w którym wpis dostaje osobę (nowe i edytowane wypożyczenia, wózki, wizyty). Nigdy nie zgaduje po samej nazwie.
// Przygotowuje zmiany we wszystkich zbiorach naraz (każda jako funkcja na liście, do setX); recId=null: wpis dopiero powstaje, jego pola są w rec.
// d: name (puste = nazwiska nadal nie ma), pickedId (istniejąca karta tej osoby), rename (poprawka nazwiska tej samej osoby), phone, address,
//    apart (to ktoś inny niż klient bez karty o tym samym nazwisku: tamten dostaje wtedy swoją kartę).
// newId = numer ewentualnej nowej karty. Karta „XXX” z wpisami kilku osób nie jest przemianowywana: ten wpis dostaje własną.
function personPlan(S,recId,d,newId,kind="rental") {
  const P=S.patients||[],L={rental:S.rentals||[],nfz:S.nfzCases||[],visit:S.visits||[]},KINDS=["rental","visit","nfz"];
  const r=recId==null?null:L[kind].find(x=>x.id===recId);if(recId!=null&&!r)return null;
  const K=personKeyer(P),tid=r?K.cardOf(r):null,T=tid==null?null:P.find(p=>p.id===tid);
  const ofT=x=>!!T&&K.cardOf(x)===T.id;
  const others=KINDS.reduce((n,k)=>n+L[k].filter(x=>!(k===kind&&x.id===recId)&&ofT(x)).length,0);
  const tmpT=!!T&&isNoName(T)&&!(isXXX(T.name)&&others>0);   // karta tymczasowa tylko tej jednej osoby
  const E=d.pickedId!=null?P.find(p=>p.id===d.pickedId&&!(tmpT&&p.id===T.id)):null;
  const whole=!!T&&(tmpT||(!E&&!!d.rename));                  // zmiana dotyczy całej karty, nie tylko tego wpisu
  const mine=(k,x)=>(r&&k===kind&&x.id===recId)||(whole&&ofT(x));
  const phone=String(d.phone||"").trim(),address=String(d.address||"").trim(),typed=String(d.name||"").trim();
  const temp=!E&&(!typed||isXXX(typed));
  const name=E?E.name:temp?tempPersonName(address,phone,takenNames(P,L.rental,L.nfz,(x,k)=>k==="p"?whole&&x.id===T.id:mine(k==="r"?"rental":"nfz",x))):typed;
  const noName=E?(isNoName(E)?E.name:undefined):temp?name:undefined;
  const cardId=E?E.id:whole?T.id:newId;
  const link=x=>({...x,patientId:cardId,patientName:name,noName});
  // imiennik: starsze wpisy bez numeru przypinamy do dotychczasowej karty o tej nazwie, zanim pojawi się druga taka sama
  const twins=E||temp?[]:P.filter(p=>p.name===name&&!(whole&&p.id===T.id)),loose=(k,x)=>!!x&&x.patientName===name&&!K.ids.has(x.patientId)&&!mine(k,x);
  const alone=d.apart&&!E&&!temp&&!P.some(p=>p.name===name)?["rental","nfz","visit"].flatMap(k=>L[k].filter(x=>loose(k,x))):[];
  const first=k=>(alone.find(x=>x[k])||{})[k]||"";
  const bindTo=twins.length===1?twins[0].id:alone.length?newId+9:null;
  const addAlone=l=>alone.length?[...l,{id:bindTo,name,phone:first("phone"),address:first("address"),diagnosis:"",notes:"",defaultPrice:"",birthday:""}]:l;
  const move=k=>x=>mine(k,x)?(k!=="visit"&&r&&k===kind&&x.id===recId?{...link(x),phone,address}:link(x))
    :bindTo!=null&&loose(k,x)?{...x,patientId:bindTo}:x;
  // opisy w Finansach: wiersze tych wypożyczeń, wizyt i wózków
  const rows=[];
  L.rental.filter(x=>mine("rental",x)).forEach(x=>rows.push([x.patientName,s=>(x.payments||[]).some(q=>s==="payment-"+q.id)||s==="transport-"+x.id||s.startsWith("cycle-"+x.id+"-")||s.startsWith("extend-"+x.id+"-")]));
  L.visit.filter(x=>mine("visit",x)).forEach(x=>rows.push([x.patientName,s=>s==="visit-"+x.id]));
  L.nfz.filter(x=>mine("nfz",x)).forEach(x=>rows.push([x.patientName,s=>s==="wozek-"+x.id]));
  const reDesc=f=>{
    const sid=String((f&&f.sourceId)||""),ds=f&&f.description;if(!sid||!ds)return f;
    const row=rows.find(q=>q[1](sid)),old=row&&row[0];
    if(!old||old===name||!ds.includes(old)||(name.includes(old)&&ds.includes(name)))return f;
    return {...f,description:ds.split(old).join(name)};
  };
  const withPhone=p=>{
    if(!phone||p.phone===phone)return p;
    const l=Array.isArray(p.phones)?p.phones:[];
    return {...p,phone,phones:l.length?l.map((q,i)=>i===0?{...q,number:phone}:q):l};
  };
  // na istniejącej karcie dopisujemy tylko to, czego brakuje
  const fill=p=>{let o=!p.phone&&phone?withPhone(p):p;if(!p.address&&address)o={...o,address};return o;};
  return {cardId,name,noName,mode:E?"pick":whole?"rename":"new",rec:{patientId:cardId,patientName:name,noName},
    patients:ps=>{
      const o=ps||[];
      if(E){
        const t=tmpT?o.find(p=>p.id===T.id):null;   // karta tymczasowa znika, bo wszystko z niej przeszło na kartę tej osoby
        return mapSame(tmpT?o.filter(p=>p.id!==T.id):o,p=>p.id===E.id?joinCards(fill(p),t):p);
      }
      if(whole)return addAlone(o).map(p=>p.id===T.id?(tmpT?{...withPhone(p),name,noName,address:address||p.address||""}:{...fill(p),name,noName}):p);
      return [...addAlone(o),{id:cardId,name,...(noName?{noName}:{}),phone,address,diagnosis:"",notes:"",defaultPrice:"",birthday:""}];
    },
    rentals:l=>mapSame(l||[],move("rental")),
    visits:l=>mapSame(l||[],move("visit")),
    nfzCases:l=>mapSame(l||[],move("nfz")),
    finances:l=>mapSame(l||[],reDesc)};
}
// zapisuje przygotowane zmiany; zbiorów, w których nic się nie zmienia, nie rusza. set: {patients:setPatients,...}
const applyPerson = (S,pl,set) => ["patients","rentals","visits","nfzCases","finances"].forEach(k=>{if(set[k]&&(!S[k]||pl[k](S[k])!==S[k]))set[k](pl[k]);});
// Karta „XXX”, na której leżą wypożyczenia różnych osób: każde dostaje własną kartę (ten sam telefon i adres = ta sama osoba).
const xxxRentals = (S,cardId) => {
  const T=(S.patients||[]).find(p=>p.id===cardId);if(!T||!isXXX(T.name))return [];
  const K=personKeyer(S.patients);
  return (S.rentals||[]).filter(x=>K.cardOf(x)===T.id);
};
function splitXXX(S,cardId,baseId) {
  // najstarsze na końcu: to od niego powstała ta karta, więc ono ją zachowuje (razem z notatkami i e-mailem)
  const list=xxxRentals(S,cardId).slice().sort((a,b)=>(+b.id||0)-(+a.id||0));
  let st={patients:S.patients||[],rentals:S.rentals||[],visits:S.visits||[],nfzCases:S.nfzCases||[],finances:S.finances||[]};
  const seen=new Map(),out=[];
  list.forEach((r,i)=>{
    const ph=String(r.phone||"").replace(/\D/g,""),ad=String(r.address||"").trim().toLowerCase(),key=ph||ad?ph+"|"+ad:"";
    const pl=personPlan(st,r.id,{name:"",pickedId:key&&seen.has(key)?seen.get(key):null,phone:r.phone,address:r.address},baseId+i);
    if(!pl)return;
    st={patients:pl.patients(st.patients),rentals:pl.rentals(st.rentals),visits:pl.visits(st.visits),nfzCases:pl.nfzCases(st.nfzCases),finances:pl.finances(st.finances)};
    if(key)seen.set(key,pl.cardId);
    out.push({rentalId:r.id,equipment:r.equipment,startDate:r.startDate,name:pl.name,cardId:pl.cardId});
  });
  return {next:st,list:out.reverse()};
}
// kwoty wpisywane ręcznie nie mogą być ujemne
const negativeAmount = (...vals) => {
  if(!vals.some(v=>+v<0))return false;
  window.alert("Kwota nie może być ujemna.");
  return true;
};
const emptyRental = () => ({equipment:"",patientName:"",phone:"",address:"",startDate:todayLocal(),startTime:"10:00",startAllDay:false,endDate:"",endTime:"10:00",endAllDay:true,renewable:false,amount:"",amountPaid:"",transport:"",notes:"",source:"",machineId:null});

const VISIT_TYPES = ["Rehabilitacja domowa","Kinezyterapia","Masaż leczniczy","Krioterapia","Elektroterapia","Konsultacja","Inne"];
const EQUIPMENT = ["Artromot K1 2025","Artromot K1 I","Kinetec Spectra","Kinetec Spectra SZ","Optiflex","OrthoRehab","Ambonka Paula","Balkonik ortopedyczny","Wózek inwalidzki Elite Tim","Wózek Vermeiren V500"];
const WOZEK_EQUIPMENT = ["Wózek inwalidzki Elite Tim","Wózek Vermeiren V500"];
// DWIE DATY w wypożyczeniu: endDate = koniec okresu wypożyczenia (to liczą Statystyki), plannedReturn = termin odbioru, gdy jest inny.
// Odbiór później niż koniec to nie jest dłuższe wypożyczenie, więc nie wolno go scalać z endDate.
const pickupDate = r => (r&&(r.plannedReturn||r.endDate))||"";
const EQUIPMENT_GROUPS = [{key:"szyny",label:"Szyny CPM"},{key:"wozki",label:"Wózki"},{key:"balkoniki",label:"Balkoniki"}];

// ── Miasto z adresu ─────────────────────────────────────────────────────────────────────────────────
// Do wspólnego kalendarza rodzinnego idzie z pracy tylko miasto (bez ulicy i nazwiska). Miasto wyłuskujemy z adresu, który już jest w bazie
// (osobnego pola "Miasto" nie ma; jeśli apka go nie widzi w adresie, wystarczy dopisać miasto do adresu).
// conf: "ok" = rozpoznane (znane miasto albo po kodzie pocztowym), "guess" = domysł (do sprawdzenia), "" = nie ma.
const CITIES_BUILTIN = ["Katowice","Sosnowiec","Gliwice","Zabrze","Bytom","Bielsko-Biała","Rybnik","Ruda Śląska","Tychy","Dąbrowa Górnicza","Chorzów","Jaworzno","Jastrzębie-Zdrój","Mysłowice","Siemianowice Śląskie","Tarnowskie Góry","Piekary Śląskie","Świętochłowice","Knurów","Racibórz","Żory","Mikołów","Czeladź","Będzin","Zawiercie","Cieszyn","Częstochowa","Lubliniec","Pszczyna","Wodzisław Śląski","Czechowice-Dziedzice","Żywiec","Bieruń","Łaziska Górne","Orzesze","Radzionków","Rydułtowy","Pyskowice","Wojkowice","Siewierz","Czerwionka-Leszczyny","Imielin","Kobiór","Ożarowice","Psary","Bobrowniki","Sławków","Szczyrk","Wisła","Ustroń","Skoczów","Strumień","Pawłowice","Suszec","Chybie","Radlin","Pszów","Gierałtowice","Sośnicowice","Kuźnia Raciborska","Gaszowice","Mszana","Godów","Gorzyce","Tworóg","Kalety","Koszęcin","Miasteczko Śląskie","Zbrosławice","Świerklaniec","Kochanowice","Blachownia","Myszków","Kłobuck","Łazy","Poręba","Oświęcim","Brzeszcze","Libiąż","Chrzanów","Trzebinia","Olkusz","Bukowno","Kęty","Wadowice","Bochnia","Kraków","Warszawa","Łódź","Wrocław","Poznań","Gdańsk","Gdynia","Sopot","Szczecin","Bydgoszcz","Lublin","Białystok","Opole","Kielce","Rzeszów","Toruń","Olsztyn","Radom","Płock","Kalisz","Legnica","Wałbrzych","Zakopane","Nowy Sącz","Tarnów","Nysa","Kędzierzyn-Koźle","Strzelce Opolskie"];
const cityNorm = s => String(s==null?"":s).toLowerCase().replace(/ł/g,"l").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\- ]/g," ").replace(/\s+/g," ").trim();
const cityTitle = s => { s=String(s||"").trim(); if(s&&(s===s.toUpperCase()||s===s.toLowerCase()))return s.toLowerCase().replace(/(^|[ \-])(\S)/g,(m,a,b)=>a+b.toUpperCase()); return s; };
// słownik znanych miast: wbudowana lista + miasta już zapisane w bazie (extra = lista nazw); klucz = nazwa bez ogonków i wielkości liter
function cityKnown(extra){ const m=new Map(); CITIES_BUILTIN.concat(extra||[]).forEach(c=>{const n=cityNorm(c);if(n&&!m.has(n))m.set(n,String(c).trim());}); return m; }
// miasto na końcu fragmentu adresu: okna 3,2,1 słów od końca; "Katowice-Ligota" daje "Katowice"
function cityMatchSeg(seg,K){
  const t=cityNorm(String(seg||"").replace(/\b\d{2}-\d{3}\b/g," ")).split(" ").filter(Boolean);
  for(let w=Math.min(3,t.length);w>=1;w--){
    for(let end=t.length;end>=w;end--){
      const ph=t.slice(end-w,end).join(" ");
      if(K.has(ph))return K.get(ph);
      if(w===1&&ph.includes("-")){const pre=ph.split("-")[0];if(K.has(pre))return K.get(pre);}
    }
  }
  return "";
}
// odrzuca coś, co wygląda na ulicę/numer; zwraca ładną nazwę albo ""
function cityClean(str){
  const c=String(str||"").replace(/\b\d{2}-\d{3}\b/g," ").replace(/\s+/g," ").trim();
  if(!c||c.length>40||/\d/.test(c)||/(^|\s)(ul|ulica|al|aleja|os|osiedle|pl|plac|m|lok|lokal|bl|blok)\.?(\s|$)/i.test(c)||c.split(" ").length>3)return "";
  return cityTitle(c);
}
function cityFromAddress(addr,known){
  const raw=String(addr==null?"":addr).replace(/[\r\n]+/g,", ").trim();
  if(!raw)return {city:"",conf:""};
  const K=known||cityKnown([]);
  const segs=raw.split(/[,;]/).map(x=>x.trim()).filter(Boolean);
  for(let i=segs.length-1;i>=0;i--){const c=cityMatchSeg(segs[i],K);if(c)return {city:c,conf:"ok"};}
  for(let i=segs.length-1;i>=0;i--){const m=/\b\d{2}-\d{3}\b\s*(.+)$/.exec(segs[i]);if(m){const c=cityClean(m[1]);if(c)return {city:c,conf:"ok"};}}
  if(segs.length>1){const last=segs[segs.length-1];if(!/\d/.test(last)){const c=cityClean(last);if(c)return {city:c,conf:"guess"};}}
  const tk=raw.split(/\s+/);let k=-1;tk.forEach((w,i)=>{if(/\d/.test(w))k=i;});
  if(k>=0&&k<tk.length-1){const c=cityClean(tk.slice(k+1).join(" "));if(c)return {city:c,conf:"guess"};}
  return {city:"",conf:""};
}
// starsze, ręcznie zapisane pole "city" (z krótkiego okresu, gdy istniało w formularzach) działa tylko wtedy, gdy adres nie zawiera miasta
const cityStored = o => (o&&typeof o.city==="string"&&o.city.trim())?o.city.trim():"";
// miasto pacjenta: z jego adresu
const cityOfPatient = (p,K) => { const d=cityFromAddress(p&&p.address,K); if(d.city)return {city:d.city,conf:d.conf}; const c=cityStored(p); return c?{city:c,conf:"ok"}:{city:"",conf:""}; };
// miasto wypożyczenia: z adresu wypożyczenia, a gdy go nie ma lub nie ma w nim miasta, z adresu pacjenta
function cityOfRental(r,patients,K){
  const d=cityFromAddress(r&&r.address,K); if(d.city)return {city:d.city,conf:d.conf};
  const pat=r&&((patients||[]).find(p=>r.patientId!=null&&p.id===r.patientId)||(patients||[]).find(p=>r.patientName&&p.name===r.patientName));
  if(pat)return cityOfPatient(pat,K);
  const c=cityStored(r); return c?{city:c,conf:"ok"}:{city:"",conf:""};
}
// miasto wizyty: z karty pacjenta (wizyty nie mają własnego adresu)
function cityOfVisit(v,patients,K){
  const pat=(patients||[]).find(p=>v&&((v.patientId!=null&&p.id===v.patientId)||(!v.patientId&&v.patientName&&p.name===v.patientName)));
  return pat?cityOfPatient(pat,K):{city:"",conf:""};
}

// ── Czas trwania wpisów w kalendarzu: każdy wpis ma godzinę początku i końca ──────────────────────────
// Domyślne czasy (minuty) są w Ustawieniach; w każdym wpisie można je zmienić. Wizyta: time + endTime,
// wydarzenie: time + endTime, wypożyczenie: dowóz startTime + startUntil, odbiór endTime + endUntil, planowany odbiór plannedReturnTime + plannedReturnUntil.
// Stare wpisy bez godziny końca liczą ją z bieżącego domyślnego czasu.
const DUR_DEFAULTS = {visit:60,delivery:30,pickup:10,event:60};
const DUR_LABELS = {visit:"Wizyta",delivery:"Dowóz / początek wypożyczenia",pickup:"Odbiór sprzętu",event:"Zwykłe wydarzenie"};
const durClamp = v => { const n=Math.round((+v||0)/5)*5; return n>=5&&n<=480?n:null; };
const durFromSettings = st => { const d=(st&&st.durations&&typeof st.durations==="object")?st.durations:{}; const o={}; Object.keys(DUR_DEFAULTS).forEach(k=>{o[k]=durClamp(d[k])||DUR_DEFAULTS[k];}); return o; };
const hmToMin = t => { const m=/^(\d{1,2}):(\d{2})$/.exec(t||""); return m&&+m[1]<24&&+m[2]<60?(+m[1])*60+(+m[2]):null; };
const minToHm = m => { m=Math.max(0,Math.min(Math.round(m),23*60+59)); return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"); };
// godzina końca: zapisana (gdy późniejsza niż początek), a bez niej początek + domyślny czas dla rodzaju (visit|delivery|pickup|event)
const calEnd = (durs,kind,start,end) => { const s=hmToMin(start); if(s===null)return ""; const e=hmToMin(end); return e!==null&&e>s?end:minToHm(s+((durs&&durs[kind])||DUR_DEFAULTS[kind])); };
// "16:00–17:00" (albo sama godzina początku, gdy nie ma godziny)
const calRange = (durs,kind,start,end) => hmToMin(start)===null?(start||""):start+"–"+calEnd(durs,kind,start,end);

// ── Ustawienia szyny CPM: udo i podudzie (pełne cm), osobno dla każdej marki (inna skala) ──────────────
// Historia zamiast nadpisywania. Wpis przy wypożyczeniu = rental.cpm {brand,thigh,shank} (data = początek wypożyczenia),
// wpis ręczny z karty pacjenta = patient.cpmLog [{id,date,brand,thigh,shank}]. "Ostatnie" = najnowszy wpis danej marki.
const CPM_BRANDS = ["Artromot","Kinetec"];
const cpmBrandOf = name => { const n=String(name||"").trim().toLowerCase(); return CPM_BRANDS.find(b=>n.startsWith(b.toLowerCase()))||null; };
// pełne centymetry: 1–999, wszystko inne to brak wartości
const cpmInt = v => { const n=parseInt(String(v==null?"":v).replace(/\D/g,""),10); return n>0&&n<1000?n:null; };
// tekst wpisany w polu: tylko cyfry (przecinek/kropka ucina ułamek, żeby wklejone "45,5" nie zamieniło się w 455)
const cpmDigits = v => String(v==null?"":v).split(/[.,]/)[0].replace(/\D/g,"").slice(0,3);
const cpmHas = c => !!c && typeof c==="object" && !Array.isArray(c) && !!(cpmInt(c.thigh)||cpmInt(c.shank));
// to, co zapisujemy: {brand,thigh,shank} albo null, gdy nic nie wpisano
const cpmPack = (c,equipment) => cpmHas(c) ? {brand:cpmBrandOf(equipment)||(CPM_BRANDS.includes(c.brand)?c.brand:null),thigh:cpmInt(c.thigh),shank:cpmInt(c.shank)} : null;
const cpmDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d||"") ? d.slice(8,10)+"."+d.slice(5,7)+"."+d.slice(0,4) : (d||"");
const cpmText = (e,demo) => demo ? "udo •• · podudzie ••" : [e.thigh?"udo "+e.thigh+" cm":null,e.shank?"podudzie "+e.shank+" cm":null].filter(Boolean).join(" · ");
// wszystkie wpisy pacjenta (z wypożyczeń i z karty), najnowsze pierwsze; excludeRentalId pomija wpis z danego wypożyczenia
// cardIds: numery wszystkich kart; wypożyczenie z numerem innej karty to imiennik, nie ta osoba
function cpmEntries(pat, rentals, excludeRentalId, cardIds){
  if(!pat)return [];
  const out=[];
  (Array.isArray(pat.cpmLog)?pat.cpmLog:[]).forEach(e=>{
    if(e&&cpmHas(e)&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||""))out.push({key:"c"+e.id,order:+e.id||0,id:e.id,date:e.date,brand:e.brand||null,thigh:cpmInt(e.thigh),shank:cpmInt(e.shank),src:"karta"});
  });
  (rentals||[]).forEach(r=>{
    if(!r||r.id===excludeRentalId||!cpmHas(r.cpm)||!/^\d{4}-\d{2}-\d{2}$/.test(r.startDate||""))return;
    if(!(r.patientId!=null&&r.patientId===pat.id)&&!(pat.name&&r.patientName===pat.name&&!(cardIds&&cardIds.has(r.patientId))))return;
    out.push({key:"r"+r.id,order:+r.id||0,rentalId:r.id,date:r.startDate,brand:r.cpm.brand||cpmBrandOf(r.equipment),thigh:cpmInt(r.cpm.thigh),shank:cpmInt(r.cpm.shank),src:"wypożyczenie",equipment:r.equipment||""});
  });
  return out.sort((a,b)=>b.date.localeCompare(a.date)||b.order-a.order);
}
const cpmLast = (entries,brand) => entries.find(e=>e.brand===brand)||null;
// ustawienia szyny pokazujemy tylko dla marek z listy CPM_BRANDS (rozpoznanych po nazwie sprzętu)
const cpmApplies = equipment => cpmBrandOf(equipment)!==null;
const getActiveEquipmentNames = stock => {
  const base = (stock&&stock.equipment&&stock.equipment.length) ? [...new Set([...EQUIPMENT,...stock.equipment.map(e=>e.name)])].filter(n=>{const e=(stock.equipment||[]).find(x=>x.name===n);return !e||!e.hidden;}) : EQUIPMENT;
  const ord = stock && stock.order;
  if(!ord) return base;
  // własna kolejność w obrębie grupy (Magazyn): elementy grupy zamieniają się miejscami tylko między sobą, reszta zostaje na swoich pozycjach
  const catOf = {}; ((stock&&stock.equipment)||[]).forEach(e=>{catOf[e.name]=e.category;});
  let out = base.slice();
  Object.keys(ord).forEach(g=>{
    const list = ord[g]||[];
    const members = out.filter(n=>catOf[n]===g);
    if(members.length<2) return;
    const rank = n=>{const i=list.indexOf(n);return i<0?1e6:i;};
    const sorted = members.map((n,i)=>({n,i})).sort((a,b)=>rank(a.n)-rank(b.n)||a.i-b.i).map(x=>x.n);
    let k=0; out = out.map(n=>catOf[n]===g?sorted[k++]:n);
  });
  return out;
};
const addDays = (d,n) => { const dt=new Date(d+"T12:00:00"); dt.setDate(dt.getDate()+n); return dt.toISOString().slice(0,10); };
// Jedyne miejsce definiujące "kolejny okres" dla cyklicznych wypożyczeń (auto-generacja, "+ Dodaj okres", widżet Nadchodzące) — celowo +30 dni, nie kalendarzowy miesiąc
const nextCycleDueDate = fromDate => addDays(fromDate,30);
const parseCycleSourceId = sid => { const rest=sid.slice(6); const di=rest.indexOf("-"); return {rentalId:+rest.slice(0,di), cycleKey:rest.slice(di+1)}; };
// Marketing (wydatki z budżetu) w miesiącu, w podziale na typ sprzętu. Podkategorie "Marketing szyny/wózki/balkoniki" (w tej samej kategorii co
// marketing: domyślnie Firma) liczą się do swojego typu; reszta (np. stare wpisy "Firma → Marketing") to "ogolne". Suma = dawny wynik.
const MKTG_TYPES = [{k:"szyny",sub:"Marketing szyny",l:"Szyny"},{k:"wozki",sub:"Marketing wózki",l:"Wózki"},{k:"balkoniki",sub:"Marketing balkoniki",l:"Balkoniki"}];
// Typ marketingu po nazwie kategorii/podkategorii: albo dokładnie "Marketing szyny/wózki/balkoniki" w kategorii marketingu (domyślnie Firma),
// albo (luźniej) dowolna kategoria/podkategoria z "marketing"/"reklam" w nazwie, której podkategoria zawiera "szyn" / "wózk|wozk|wózek" / "balkon".
const mktgTypeOf = (stock, cat, sub) => {
  const nm=x=>String(x==null?"":x).trim().toLowerCase();
  const c=nm(cat), s=nm(sub);
  if(c===nm(((stock&&stock.marketingCat)||"")||"firma")){
    const t=MKTG_TYPES.find(x=>nm(x.sub)===s);
    if(t)return t.k;
  }
  if(!/marketing|reklam/.test(c+" "+s))return null;
  if(/szyn/.test(s))return "szyny";
  if(/w[oó]zk|w[oó]zek|wozek/.test(s))return "wozki";
  if(/balkon/.test(s))return "balkoniki";
  return null;
};
const marketingSpendByType = (budget, stock, ym) => {
  const mktgCat=(stock&&stock.marketingCat)||"";
  const mktgSub=(stock&&stock.marketingSub)||"";
  const typeOf=(cat,sub)=>mktgTypeOf(stock,cat,sub);
  const matchCat=(cat,sub)=>{
    if(mktgCat)return cat===mktgCat&&(!mktgSub||sub===mktgSub);
    return (cat||"").toLowerCase()==="firma"&&(sub||"").toLowerCase()==="marketing";
  };
  const out={szyny:0,wozki:0,balkoniki:0,ogolne:0};
  const add=(cat,sub,amt)=>{const t=typeOf(cat,sub);if(t)out[t]+=amt;else if(matchCat(cat,sub))out.ogolne+=amt;};
  const mData=(budget&&budget.months&&budget.months[ym])||{};
  (mData.expenses||[]).forEach(e=>add(e.cat,e.subcat,+e.amount||0));
  ((budget&&budget.recurring)||[]).filter(r=>r.type==="expense").forEach(r=>{
    const rStart=(r.startMonth||"0000-00").slice(0,7);
    const rEnd=(r.endMonth||"9999-99").slice(0,7);
    if(ym>=rStart&&ym<=rEnd){
      const ov=((budget.months||{})[ym]||{}).recurringOverrides||{};
      const amt=ov[r.id]!==undefined?+ov[r.id].amount:(+r.amount||0);
      add(r.cat,r.subcat,amt*(r.cycle==="weekly"?WEEKS_PER_MONTH:1));
    }
  });
  return out;
};
// Pozycje kosztów firmy z budżetu w miesiącu: wszystko z kategorii "Firma" (wydatki jednorazowe i cykliczne), z podkategoriami tak, jak są w Budżecie
// (bez własnych ustawień i bez łączenia). Zwraca [{key,kind:"one"|"rec",id,r?,cat,subcat,desc,amount,date,ym}]; key = podkategoria małymi literami ("inne" = bez podkategorii).
const businessItemsByMonth = (budget, ym) => {
  const isBiz=cat=>String(cat||"").trim().toLowerCase()==="firma";
  const keyOf=sub=>{const sl=String(sub||"").trim().toLowerCase();return sl||"inne";};
  const out=[];
  const mData=(budget&&budget.months&&budget.months[ym])||{};
  (mData.expenses||[]).forEach(e=>{if(isBiz(e.cat)&&(+e.amount||0)!==0)out.push({key:keyOf(e.subcat),kind:"one",id:e.id,cat:e.cat,subcat:e.subcat||"",desc:e.desc||"",amount:+e.amount||0,date:e.date||"",ym});});
  ((budget&&budget.recurring)||[]).filter(r=>r.type==="expense"&&isBiz(r.cat)).forEach(r=>{
    const rStart=(r.startMonth||"0000-00").slice(0,7);
    const rEnd=(r.endMonth||"9999-99").slice(0,7);
    if(ym>=rStart&&ym<=rEnd){
      const ov=((budget.months||{})[ym]||{}).recurringOverrides||{};
      const amt=ov[r.id]!==undefined?+ov[r.id].amount:(+r.amount||0);
      const val=(amt||0)*(r.cycle==="weekly"?WEEKS_PER_MONTH:1);
      if(val!==0)out.push({key:keyOf(r.subcat),kind:"rec",id:r.id,r,cat:r.cat,subcat:r.subcat||"",desc:(ov[r.id]&&ov[r.id].desc)||r.desc||"",amount:val,date:"",ym,overridden:ov[r.id]!==undefined});
    }
  });
  return out;
};
// Sumy kosztów firmy w miesiącu po podkategoriach (klucze małymi literami).
const businessCostsByMonth = (budget, ym) => {
  const out={};
  businessItemsByMonth(budget,ym).forEach(it=>{out[it.key]=(out[it.key]||0)+it.amount;});
  return out;
};
// Budżet "do odczytu" z doliczonymi wpisami serwisu z Magazynu jako wydatki Firma → Serwis (wiersze _srv; NIE są zapisywane w budżecie — źródłem jest Magazyn,
// zapisy idą przez setBudget na prawdziwym stanie). Podkategoria "Serwis" jest dodawana do Firmy tylko w tym widoku.
const budgetWithService = (budget, stock, machines) => {
  const items = (typeof whServiceCostsAll==="function") ? whServiceCostsAll(stock, machines) : [];
  if(!items.length) return budget;
  const b = budget || {};
  const cats = (b.expenseCategories||[]).map(c=>typeof c==="string"?{name:c,subs:[]}:c);
  let fi = cats.findIndex(c=>String(c.name||"").trim().toLowerCase()==="firma");
  let catName = fi>=0 ? cats[fi].name : "Firma";
  let subName = "Serwis";
  let ncats = cats;
  if(fi>=0){
    const ex = (cats[fi].subs||[]).find(x=>String(x).trim().toLowerCase()==="serwis");
    if(ex) subName = ex;
    else ncats = cats.map((c,i)=>i===fi?{...c,subs:[...(c.subs||[]),"Serwis"]}:c);
  } else {
    ncats = [...cats, {name:"Firma", subs:["Serwis"]}];
  }
  const months = {...(b.months||{})};
  items.forEach(x=>{
    const ym = (x.date||"").slice(0,7);
    if(!/^\d{4}-\d{2}$/.test(ym)) return;
    const m = months[ym] || {income:[],expenses:[]};
    months[ym] = {...m, expenses:[...(m.expenses||[]), {id:"srv-"+x.key, cat:catName, subcat:subName, desc:x.desc, amount:x.amount, date:x.date, _srv:true, _srvRef:x}]};
  });
  return {...b, expenseCategories:ncats, months};
};
const marketingSpendForMonth = (budget, stock, ym) => {
  const o=marketingSpendByType(budget,stock,ym);
  return o.szyny+o.wozki+o.balkoniki+o.ogolne;
};
// Transport opłacony (osobna wpłata "transport-<id>"). W wypożyczeniach jednorazowych jest OSOBNO od kwoty (nie wchodzi do Łącznie/Zapłacono/Pozostało),
// w cyklicznych dolicza się do zapłaconego tak jak dotąd.
const calcTransportPaid = r => (r&&r.transportPaid)?(+r.transport||0):0;
// Transport w sumach (Łącznie / Pozostało / "do zapłaty"): doliczany jako osobna pozycja do wypożyczenia.
// Stare wypożyczenia (start przed 9.11.2026), w których transport był wpisany jeszcze w Kwotę i nie został "Opłacony", traktujemy jako wliczone w kwotę - nie doliczamy.
const TRANSPORT_OWN_FROM = "2026-11-09";
const transportCharge = r => { const t=+(r&&r.transport)||0; if(t<=0)return 0; if(r.transportPaid)return t; return (r.startDate&&r.startDate<TRANSPORT_OWN_FROM)?0:t; };
const transportDue = r => (r&&r.transportPaid)?0:transportCharge(r);
// przedłużenia: najstarsze wpisy miały tylko "amount" i "paid", nowsze "amountDue" i "amountPaid"
const extDueOf = e => +e.amountDue||+e.amount||0;
const extPaidOf = e => e.amountPaid!=null ? +e.amountPaid||0 : (e.paid ? +e.amount||0 : 0);
const calcExtDue = r => (r.extensions||[]).reduce((s,e)=>s+extDueOf(e),0);
const calcRentalPaid = r => {
  const tp=r.renewable?calcTransportPaid(r):0;
  if(r.renewable) return tp+(r.cycles||[]).filter(c=>c.paid&&!c.cancelled).reduce((s,c)=>s+(+c.amount||0),0);
  const pp=(r.payments||[]).reduce((s,p)=>s+(+p.amount||0),0);
  const ep=(r.extensions||[]).reduce((s,e)=>s+extPaidOf(e),0);
  return tp+(pp||(+r.amountPaid||0))+ep;
};
const RENTAL_SOURCES = [
  {value:"reklama",label:"📢 Reklama",color:"#7C6AF4"},
  {value:"slawek",label:FZ_DEMO?"🤝 Polecenie":"🤝 Sławek",color:"#3DAA72"},
  {value:"krystian",label:FZ_DEMO?"🤝 Polecenie 2":"🤝 Krystian",color:"#D4699B"},
  {value:"szpital",label:"🏥 Szpital",color:"#3E6FB0"},
  {value:"organicznie",label:"🌱 Organicznie",color:"#F4A261"},
];

// ── SYNC KONTAKTU (telefon/adres tej samej osoby: Pacjenci/Wypożyczenia/Wózki NFZ) ─
const CONTACT_FIELDS = {phone:"Telefon",address:"Adres"};

// Wszystkie miejsca (poza edytowanym rekordem) należące do tej samej osoby:
// po numerze karty, a po samym nazwisku tylko wtedy, gdy nie noszą go dwie karty (imiennicy).
function findContactRefs(patientId, patientName, {patients, rentals, nfzCases}, exclude) {
  const ids = new Set((patients||[]).map(p=>p.id));
  const own = ids.has(patientId) ? patientId : null;
  const namesakes = (patients||[]).filter(p=>p.name===patientName).length>1;
  const belongs = (pid, name) => own && ids.has(pid) ? pid===own : !namesakes && name===patientName;
  const refs = [];
  (patients||[]).forEach(p=>{
    if(exclude.kind==="patient"&&p.id===exclude.id) return;
    if(!belongs(p.id,p.name)) return;
    refs.push({kind:"patient",id:p.id,label:p.name,phone:p.phone||"",address:p.address||""});
  });
  (rentals||[]).forEach(r=>{
    if(exclude.kind==="rental"&&r.id===exclude.id) return;
    if(!belongs(r.patientId,r.patientName)) return;
    refs.push({kind:"rental",id:r.id,label:"Wypożyczenie – "+(r.equipment||"❓")+" ("+(r.startDate||"?")+")",phone:r.phone||"",address:r.address||""});
  });
  (nfzCases||[]).forEach(c=>{
    if(exclude.kind==="nfz"&&c.id===exclude.id) return;
    if(!belongs(c.patientId,c.patientName)) return;
    refs.push({kind:"nfz",id:c.id,label:"Wózek NFZ – "+(c.wheelchairModel||"❓")+" ("+(c.orderDate||"?")+")",phone:c.phone||"",address:c.address||""});
  });
  return refs;
}

// Uruchamiane przy zapisie edycji telefonu/adresu w dowolnym z 3 miejsc.
// Puste pola gdzie indziej wypełnia OD RAZU (efekt uboczny). Zwraca listę
// pozycji z INNĄ wartością — do pokazania w ContactSyncModal, nic tam nie zmienia.
function syncContactOnSave({kind,id,patientId,patientName,original,updated}, collections) {
  const exclude = {kind,id};
  const toFill = [], toConfirm = [];
  Object.keys(CONTACT_FIELDS).forEach(field=>{
    const oldVal=original[field]||"", newVal=updated[field]||"";
    if(!newVal||newVal===oldVal) return;
    findContactRefs(patientId,patientName,collections,exclude).forEach(ref=>{
      const cur=ref[field]||"";
      if(cur===newVal) return;
      if(!cur) toFill.push({...ref,field,value:newVal});
      else toConfirm.push({...ref,field,value:newVal,oldValue:cur});
    });
  });
  if(toFill.length) applyContactUpdates(toFill,collections);
  return toConfirm;
}

function applyContactUpdates(items, {setPatients,setRentals,setNfzCases}) {
  const patch = {patient:{},rental:{},nfz:{}};
  items.forEach(it=>{patch[it.kind][it.id]={...patch[it.kind][it.id],[it.field]:it.value};});
  if(Object.keys(patch.patient).length&&setPatients) setPatients(ps=>ps.map(p=>patch.patient[p.id]?{...p,...patch.patient[p.id]}:p));
  if(Object.keys(patch.rental).length&&setRentals) setRentals(rs=>rs.map(r=>patch.rental[r.id]?{...r,...patch.rental[r.id]}:r));
  if(Object.keys(patch.nfz).length&&setNfzCases) setNfzCases(cs=>cs.map(c=>patch.nfz[c.id]?{...c,...patch.nfz[c.id]}:c));
}

// ── UI ────────────────────────────────────────────────────────────────────
const I = {
  home:"M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  users:"M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75",
  equip:"M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18",
  fin:"M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z",
  mkt:"M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z",
  wrench:"M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z",
  box:"M21 8v13H3V8 M1 3h22v5H1z M10 12h4",
  plus:"M12 5v14 M5 12h14",back:"M19 12H5 M12 19l-7-7 7-7",chk:"M20 6L9 17l-5-5",
  ph:"M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.08 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
  sp:"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
};
const Ico = ({d,s=20,c="#1C2B3A",f="none"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill={f} stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d.split(" M").map((p,i)=><path key={i} d={(i?"M":"")+p}/>)}</svg>;

const Btn = ({children,onClick,variant="primary",small,disabled,style={}}) => {
  const dk=useContext(DarkCtx);
  const v={primary:{background:"#3E6FB0",color:"#fff"},secondary:{background:dk?"#1E2F4A":"#E1E9F5",color:"#3E6FB0"},orange:{background:"#F4A261",color:"#fff"},danger:{background:dk?"#3A1C1C":"#FEE2E2",color:"#E05C5C"}};
  return <button onClick={onClick} disabled={disabled} style={{...v[variant],border:"none",borderRadius:12,padding:small?"10px 18px":"14px 22px",fontSize:small?14:16,fontWeight:600,cursor:disabled?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:6,opacity:disabled?.5:1,fontFamily:"inherit",transition:"opacity .15s, transform .1s",...style}}>{children}</button>;
};
const Card = ({children,onClick,style={}}) => {
  const dk=useContext(DarkCtx);
  return <div onClick={onClick} style={{background:dk?"#18202F":"#fff",borderRadius:16,padding:"18px 20px",marginBottom:12,boxShadow:dk?"0 2px 14px rgba(0,0,0,.22)":"0 2px 14px rgba(16,40,40,.06)",border:dk?"1px solid #24304A":"1px solid rgba(16,40,40,.04)",cursor:onClick?"pointer":"default",...style}}>{children}</div>;
};
const Badge = ({children,color="#3E6FB0"}) => <span style={{background:color+"28",color,borderRadius:8,padding:"4px 10px",fontSize:12,fontWeight:700}}>{children}</span>;
const Empty = ({text}) => <div style={{textAlign:"center",padding:"40px 20px",color:"#7A8FA6",fontSize:14}}>{text}</div>;
const Av = ({name}) => { const i=(name||"?").split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase(); return <div style={{width:44,height:44,borderRadius:12,background:"#E1E9F5",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:15,color:"#3E6FB0",flexShrink:0}}>{i}</div>; };

// Etykieta nagłówka sekcji — zastępuje powtarzany wszędzie inline styl
const SectionLabel = ({children,style={}}) => {
  const dk=useContext(DarkCtx);
  return <div style={{fontSize:11,fontWeight:700,color:dk?"#6B84AC":"#7A8FA6",textTransform:"uppercase",letterSpacing:.5,marginBottom:10,...style}}>{children}</div>;
};

// Karta metryki (etykieta + duża wartość), do rzędów statystyk
const StatCard = ({label,value,accent,style={}}) => {
  const dk=useContext(DarkCtx);
  return <div style={{background:dk?"#18202F":"#fff",borderRadius:16,padding:"16px 18px",boxShadow:dk?"0 2px 14px rgba(0,0,0,.22)":"0 2px 14px rgba(16,40,40,.06)",border:dk?"1px solid #24304A":"1px solid rgba(16,40,40,.04)",...style}}>
    <div style={{fontSize:12,color:dk?"#7AA8A8":"#7A8FA6",marginBottom:6,fontWeight:600}}>{label}</div>
    <div style={{fontSize:22,fontWeight:700,color:accent||(dk?"#E8F5F5":"#1C2B3A")}}>{value}</div>
  </div>;
};

// Wiersz listy: ikona w kolorowym kółku + tytuł + podtytuł + treść na końcu
const ListRow = ({icon,iconBg,iconColor,title,subtitle,trailing,onClick,last,style={}}) => {
  const dk=useContext(DarkCtx);
  return <div onClick={onClick} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 2px",borderBottom:last?"none":`1px solid ${dk?"#20302E":"#F0F3F5"}`,cursor:onClick?"pointer":"default",...style}}>
    {icon&&<div style={{width:34,height:34,borderRadius:10,background:iconBg||(dk?"#1E2F4A":"#E1E9F5"),display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:16,color:iconColor||"#3E6FB0"}}>{icon}</div>}
    <div style={{flex:1,minWidth:0}}>
      <div style={{fontSize:14,color:dk?"#E8F5F5":"#1C2B3A",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{title}</div>
      {subtitle&&<div style={{fontSize:12,marginTop:2,color:dk?"#6A9A9A":"#7A8FA6"}}>{subtitle}</div>}
    </div>
    {trailing&&<div style={{flexShrink:0}}>{trailing}</div>}
  </div>;
};
