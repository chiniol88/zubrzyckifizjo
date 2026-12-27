/* Zasady i listy przepisane słowo w słowo ze starej apki (core.js, monthclose.js), żeby obie liczyły i podpowiadały to samo. */
const VISIT_TYPES = ["Rehabilitacja domowa","Kinezyterapia","Masaż leczniczy","Krioterapia","Elektroterapia","Konsultacja","Inne"];

/* ustawienia szyny: wpis przy wypożyczeniu (rental.cpm) i ręczny na karcie pacjenta (patient.cpmLog) */
const CPM_BRANDS = ["Artromot","Kinetec"];
const cpmBrandOf = name => { const n=String(name||"").trim().toLowerCase(); return CPM_BRANDS.find(b=>n.startsWith(b.toLowerCase()))||null; };
const cpmInt = v => { const n=parseInt(String(v==null?"":v).replace(/\D/g,""),10); return n>0&&n<1000?n:null; };
const cpmDigits = v => String(v==null?"":v).split(/[.,]/)[0].replace(/\D/g,"").slice(0,3);
const cpmHas = c => !!c && typeof c==="object" && !Array.isArray(c) && !!(cpmInt(c.thigh)||cpmInt(c.shank));
const cpmPack = (c,equipment) => cpmHas(c) ? {brand:cpmBrandOf(equipment)||(CPM_BRANDS.includes(c.brand)?c.brand:null),thigh:cpmInt(c.thigh),shank:cpmInt(c.shank)} : null;
function cpmEntries(pat, rentals, excludeRentalId){
  if(!pat)return [];
  const out=[];
  (Array.isArray(pat.cpmLog)?pat.cpmLog:[]).forEach(e=>{
    if(e&&cpmHas(e)&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||""))out.push({key:"c"+e.id,order:+e.id||0,id:e.id,date:e.date,brand:e.brand||null,thigh:cpmInt(e.thigh),shank:cpmInt(e.shank),src:"karta"});
  });
  (rentals||[]).forEach(r=>{
    if(!r||r.id===excludeRentalId||!cpmHas(r.cpm)||!/^\d{4}-\d{2}-\d{2}$/.test(r.startDate||""))return;
    if(!(r.patientId!=null&&r.patientId===pat.id)&&!(pat.name&&r.patientName===pat.name))return;
    out.push({key:"r"+r.id,order:+r.id||0,rentalId:r.id,date:r.startDate,brand:r.cpm.brand||cpmBrandOf(r.equipment),thigh:cpmInt(r.cpm.thigh),shank:cpmInt(r.cpm.shank),src:"wypożyczenie",equipment:r.equipment||""});
  });
  return out.sort((a,b)=>b.date.localeCompare(a.date)||b.order-a.order);
}
const cpmLast = (entries,brand) => entries.find(e=>e.brand===brand)||null;

/* zamknięcie miesiąca */
const MC_NOTE_S10="Koniec wypożyczenia zostaje taki, jak ustawiony (także przy wcześniejszym zwrocie). Faktyczny dzień odbioru to „Termin odbioru”.";
// dawna podpowiedź kazała skracać datę końca - w zapisanych listach pokazujemy już nową
const mcFix=x=>x&&x.id==="s10"&&String(x.note||"").startsWith("Wypożyczenia zwrócone wcześniej mają skrócić")?{...x,text:"Sprawdzić, czy terminy odbioru szyn są aktualne",note:MC_NOTE_S10}:x;
const MC_SEED=[
  {id:"s1",text:"Wpisać koszty reklamy z Google Ads (szyny / wózki / balkoniki, z VAT)",note:"Budżet → Firma → Marketing szyny / wózki / balkoniki. Przycisk × 1,23 doda VAT do kwoty netto."},
  {id:"s2",text:"Sprawdzić i przypisać faktury kosztowe",note:""},
  {id:"s3",text:"Opłacić wszystkie koszty i zobowiązania",note:""},
  {id:"s4",text:"Porównać raport miesięczny z kasy fiskalnej (Novitus) z przychodem w apce",note:"Raport miesięczny (251) zdejmuje się po zakończeniu miesiąca."},
  {id:"s5",text:"VAT-9M za usługi z Google (import usług z UE)",note:"Zwykle do 25. następnego miesiąca — sprawdź termin u księgowej."},
  {id:"s6",text:"Opłacić składki ZUS i podatek",note:""},
  {id:"s7",text:"Wysłać dokumenty księgowej",note:""},
  {id:"s8",text:"Sprawdzić nieopłacone wypożyczenia i zaległe okresy cykliczne",note:""},
  {id:"s9",text:"Sprawdzić przeglądy i uwagi do szyn w Magazynie",note:""},
  {id:"s10",text:"Sprawdzić, czy terminy odbioru szyn są aktualne",note:MC_NOTE_S10},
  {id:"s11",text:"Dodać migawkę majątku (Finanse → 💼)",note:""},
  {id:"s12",text:"Przejrzeć Statystyki: wynik, koszt klienta, czy reklamę włączyć lub wyłączyć",note:""},
  {id:"s13",text:"Pobrać kopię zapasową (Ustawienia → Dane)",note:""}
];
