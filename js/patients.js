    // ── PATIENTS ──────────────────────────────────────────────────────────────
    function BirthdayInput({value, onChange}) {
      const dk=useContext(DarkCtx);
      const hasYear=value.length===10;
      const knowYear=value===""?true:hasYear;
      const mmdd=hasYear?value.slice(5):value;
      const mm=mmdd?mmdd.slice(0,2):"";
      const dd=mmdd?mmdd.slice(3):"";
      const sel=(extra={})=>({padding:"9px 12px",borderRadius:10,border:`1.5px solid ${dk?"#2A3A56":"#D9E2F0"}`,background:dk?"#111826":"#FAFCFD",color:dk?"#E8F5F5":"#1C2B3A",fontSize:13,fontFamily:"inherit",outline:"none",...extra});
      const months=["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec","Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"];
      const setMM=(v)=>{const d=dd||"01";knowYear?onChange(value.slice(0,5)+v+"-"+d):onChange(v+"-"+d);};
      const setDD=(v)=>{knowYear?onChange(value.slice(0,8)+v):onChange(mm?mm+"-"+v:"");};
      const setYear=(v)=>{if(mm&&dd)onChange(v+"-"+mm+"-"+dd);};
      const toggleKnowYear=(checked)=>{if(checked){onChange(mm&&dd?todayLocal().slice(0,4)+"-"+mm+"-"+dd:"");}else{onChange(mm&&dd?mm+"-"+dd:"");}};
      return <div style={{marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:600,color:dk?"#6B84AC":"#3E5578",marginBottom:6,textTransform:"uppercase",letterSpacing:.5}}>Data urodzin</div>
        <div style={{display:"flex",gap:8,marginBottom:8}}>
          <select value={mm} onChange={e=>setMM(e.target.value)} style={{...sel(),flex:2}}>
            <option value="">Miesiąc</option>
            {months.map((m,i)=><option key={i} value={String(i+1).padStart(2,"0")}>{m}</option>)}
          </select>
          <select value={dd} onChange={e=>setDD(e.target.value)} style={{...sel(),flex:1}}>
            <option value="">Dzień</option>
            {Array.from({length:31},(_,i)=><option key={i} value={String(i+1).padStart(2,"0")}>{i+1}</option>)}
          </select>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:knowYear?8:0}}>
          <input type="checkbox" checked={knowYear} onChange={e=>toggleKnowYear(e.target.checked)} style={{width:15,height:15,cursor:"pointer"}}/>
          <span style={{fontSize:12,color:"#7A8FA6",cursor:"pointer"}} onClick={()=>toggleKnowYear(!knowYear)}>Znam rok urodzenia</span>
        </div>
        {knowYear&&<input type="number" min="1900" max={new Date().getFullYear()} value={hasYear?value.slice(0,4):""} onChange={e=>setYear(e.target.value)} placeholder="Rok (np. 1985)" style={{...sel(),width:"100%",boxSizing:"border-box"}}/>}
      </div>;
    }

    // Ustawienia szyny CPM w karcie pacjenta: ostatnie dla każdej marki + pełna historia (z wypożyczeń i wpisów ręcznych)
    function PatientCpmCard({pat,rentals,patients,setPatients}) {
      const dk=useContext(DarkCtx);
      const demo=useDemo();
      const [adding,setAdding]=useState(false);
      const [showAll,setShowAll]=useState(false);
      const [val,setVal]=useState({});
      const [date,setDate]=useState(todayLocal());
      const entries=cpmEntries(pat,rentals,null,personKeyer(patients).ids);
      const latest=CPM_BRANDS.map(b=>cpmLast(entries,b)).filter(Boolean);
      const save=()=>{
        const packed=cpmPack(val,null);
        if(!packed){alert("Wpisz udo lub podudzie (pełne cm).");return;}
        if(!packed.brand){alert("Wybierz markę szyny (Artromot lub Kinetec).");return;}
        if(!/^\d{4}-\d{2}-\d{2}$/.test(date||"")){alert("Podaj datę pomiaru.");return;}
        setPatients(ps=>ps.map(p=>p.id===pat.id?{...p,cpmLog:[...(Array.isArray(p.cpmLog)?p.cpmLog:[]),{id:Date.now(),date,brand:packed.brand,thigh:packed.thigh,shank:packed.shank}]}:p));
        setAdding(false);setVal({});setDate(todayLocal());
      };
      const del=id=>{
        if(!window.confirm("Usunąć ten wpis z historii ustawień szyny?"))return;
        setPatients(ps=>ps.map(p=>p.id===pat.id?{...p,cpmLog:(Array.isArray(p.cpmLog)?p.cpmLog:[]).filter(e=>!e||e.id!==id)}:p));
      };
      return <Card style={{marginBottom:10,background:dk?"#18202F":"#F7F5FF",border:"1.5px solid #7C6AF430"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:latest.length||adding?8:0}}>
          <div style={{fontSize:11,fontWeight:700,color:"#7C6AF4",textTransform:"uppercase",letterSpacing:.5}}>🦿 Ustawienia szyny CPM</div>
          {!adding&&<button onClick={()=>setAdding(true)} style={{background:"none",border:"none",color:"#7C6AF4",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",padding:0}}>+ Dodaj</button>}
        </div>
        {latest.length===0&&!adding&&<div style={{fontSize:13,color:"#7A8FA6",marginTop:4}}>Brak zapisanych ustawień</div>}
        {latest.map(e=><div key={e.brand} style={{marginBottom:6}}>
          <div style={{fontWeight:700,fontSize:14}}>{e.brand}: <span style={{fontWeight:600}}>{cpmText(e,demo)}</span></div>
          <div style={{fontSize:12,color:"#7A8FA6"}}>ostatnio {cpmDate(e.date)}{e.src==="wypożyczenie"?" · przy wypożyczeniu":" · wpis z karty"}</div>
        </div>)}
        {adding&&<div style={{marginTop:4}}>
          <CpmFields value={val} onChange={setVal} autoBrand={null} entries={entries}/>
          <Inp label="Data pomiaru" value={date} onChange={setDate} type="date"/>
          <div style={{display:"flex",gap:8}}>
            <Btn style={{flex:1,justifyContent:"center"}} onClick={save}>Zapisz</Btn>
            <Btn variant="secondary" style={{flex:1,justifyContent:"center"}} onClick={()=>{setAdding(false);setVal({});}}>Anuluj</Btn>
          </div>
        </div>}
        {entries.length>0&&!adding&&<button onClick={()=>setShowAll(v=>!v)} style={{marginTop:4,background:"none",border:"none",color:"#3E6FB0",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit",padding:0}}>{showAll?"Ukryj historię":"Historia ustawień ("+entries.length+")"}</button>}
        {showAll&&!adding&&<div style={{marginTop:8}}>
          {entries.map(e=><div key={e.key} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"6px 0",borderTop:"1px solid #E3DDFB"}}>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:600}}>{cpmDate(e.date)} · {e.brand||"marka nie podana"}</div>
              <div style={{fontSize:13}}>{cpmText(e,demo)}</div>
              <div style={{fontSize:11,color:"#7A8FA6"}}>{e.src==="wypożyczenie"?"przy wypożyczeniu"+(e.equipment?": "+e.equipment:""):"wpis z karty"}</div>
            </div>
            {e.src==="karta"&&<button onClick={()=>del(e.id)} style={{background:"none",border:"none",color:"#E05C5C",fontSize:18,cursor:"pointer",padding:"0 4px",lineHeight:1}}>×</button>}
          </div>)}
        </div>}
      </Card>;
    }

    function BirthdayCard({birthday, dk}) {
      const demo=useDemo();
      const today = todayLocal();
      const mmdd=birthday.length===5?birthday:birthday.slice(5);
      const hasYear=birthday.length===10;
      const age=hasYear?+today.slice(0,4)-+birthday.slice(0,4)-(mmdd>today.slice(5)?1:0):null;
      const thisYearBd = today.slice(0,4) + "-" + mmdd;
      const bdDate = new Date(thisYearBd + "T12:00:00");
      const todayDate = new Date(today + "T12:00:00");
      if(bdDate < todayDate) bdDate.setFullYear(bdDate.getFullYear() + 1);
      const daysTo = Math.round((bdDate - todayDate) / 86400000);
      return <Card style={{marginBottom:10,background:"#FFF5F0",border:"1.5px solid #F4A26130"}}>
        <div style={{fontSize:11,fontWeight:700,color:"#F4A261",textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>Urodziny</div>
        <div style={{fontSize:14,fontWeight:600,color:dk?"#E0F0F0":"#1A2E35"}}>
          {maskText(demo,hasYear?new Date(birthday+"T12:00:00").toLocaleDateString("pl-PL",{day:"numeric",month:"long",year:"numeric"})+" · "+age+" lat":new Date(today.slice(0,4)+"-"+mmdd+"T12:00:00").toLocaleDateString("pl-PL",{day:"numeric",month:"long"}))}
        </div>
        {daysTo<=7&&<div style={{fontSize:12,color:"#F4A261",fontWeight:700,marginTop:4}}>{daysTo===0?"🎂 Dzisiaj!":daysTo===1?"🎂 Jutro!":"🎂 Za "+daysTo+" dni"}</div>}
      </Card>;
    }

    // Kwoty wypożyczenia na karcie historii pacjenta: cena łączna (pierwotna + przedłużenia) i to, co wpłacono (z przedłużeniami)
    function rentalMoney(r) {
      const exts=(Array.isArray(r.extensions)?r.extensions:[]).filter(e=>e&&typeof e==="object");
      const extDue=exts.reduce((s,e)=>s+extDueOf(e),0);
      return {exts,total:(+r.amount||0)+extDue,paid:calcRentalPaid(r)};
    }

    function getPhones(pat) {
      if(pat.phones&&pat.phones.length)return pat.phones;
      return pat.phone?[{id:"legacy",number:pat.phone,label:""}]:[];
    }

    // Adresy e-mail pacjenta: wiele, z opisem (np. "żona", "córka"), jak telefony. Łagodne ostrzeżenie o literówce, zapis nie jest blokowany.
    function EmailsEditor({emails, onChange}) {
      const dk=useContext(DarkCtx);
      const list=emails||[];
      const inputStyle={padding:"11px 14px",border:`1.5px solid ${dk?"#2A3A56":"#D9E2F0"}`,borderRadius:12,fontSize:15,outline:"none",background:dk?"#111826":"#FAFCFD",color:dk?"#E8F5F5":"#1C2B3A",fontFamily:"inherit"};
      return <div style={{marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:600,color:dk?"#6B84AC":"#3E5578",marginBottom:6,textTransform:"uppercase",letterSpacing:.5}}>E-maile</div>
        {list.map(em=><div key={em.id} style={{marginBottom:8}}>
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            <input type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={em.address} onChange={e=>onChange(list.map(x=>x.id===em.id?{...x,address:e.target.value}:x))} placeholder="jan@example.com" style={{...inputStyle,flex:1.3,minWidth:0,borderColor:emailOk(em.address)?(dk?"#2A3A56":"#D9E2F0"):"#D9822B"}}/>
            <input value={em.label||""} onChange={e=>onChange(list.map(x=>x.id===em.id?{...x,label:e.target.value}:x))} placeholder="np. żona, córka..." style={{...inputStyle,flex:1,minWidth:0}}/>
            <button onClick={()=>onChange(list.filter(x=>x.id!==em.id))} style={{flexShrink:0,background:"none",border:"none",color:"#E05C5C",fontSize:22,cursor:"pointer",padding:"0 4px",lineHeight:1,fontFamily:"inherit"}}>×</button>
          </div>
          {!emailOk(em.address)&&<div style={{fontSize:12,color:"#D9822B",marginTop:3}}>To nie wygląda na adres e-mail. Sprawdź, czy nie ma literówki.</div>}
        </div>)}
        <button onClick={()=>onChange([...list,{id:Date.now()+Math.random(),address:"",label:""}])} style={{width:"100%",padding:"10px",borderRadius:10,border:"1.5px dashed #D9E2F0",background:"none",color:"#3E6FB0",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>+ Dodaj e-mail</button>
      </div>;
    }

    function PhonesEditor({phones, onChange}) {
      const dk=useContext(DarkCtx);
      const list=phones||[];
      const inputStyle={padding:"11px 14px",border:`1.5px solid ${dk?"#2A3A56":"#D9E2F0"}`,borderRadius:12,fontSize:15,outline:"none",background:dk?"#111826":"#FAFCFD",color:dk?"#E8F5F5":"#1C2B3A",fontFamily:"inherit"};
      return <div style={{marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:600,color:dk?"#6B84AC":"#3E5578",marginBottom:6,textTransform:"uppercase",letterSpacing:.5}}>Telefony</div>
        {list.map(ph=><div key={ph.id} style={{display:"flex",gap:6,marginBottom:8,alignItems:"center"}}>
          <input type="tel" value={ph.number} onChange={e=>onChange(list.map(x=>x.id===ph.id?{...x,number:e.target.value}:x))} placeholder="600 000 000" style={{...inputStyle,flex:1.3}}/>
          <input value={ph.label} onChange={e=>onChange(list.map(x=>x.id===ph.id?{...x,label:e.target.value}:x))} placeholder="np. żona, syn, praca..." style={{...inputStyle,flex:1}}/>
          <button onClick={()=>onChange(list.filter(x=>x.id!==ph.id))} style={{flexShrink:0,background:"none",border:"none",color:"#E05C5C",fontSize:22,cursor:"pointer",padding:"0 4px",lineHeight:1,fontFamily:"inherit"}}>×</button>
        </div>)}
        <button onClick={()=>onChange([...list,{id:Date.now()+Math.random(),number:"",label:""}])} style={{width:"100%",padding:"10px",borderRadius:10,border:"1.5px dashed #D9E2F0",background:"none",color:"#3E6FB0",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>+ Dodaj numer</button>
      </div>;
    }

    function Patients({patients,setPatients,visits,setVisits,finances,setFinances,rentals,setRentals,nfzCases,setNfzCases,allClients,priv,initialSel,onSelCleared}) {
      const demo=useDemo();
      const durs=useContext(DurCtx);
      const dk=useContext(DarkCtx);
      const [selId,setSelId]=useState(null);
      // wejście do karty z innego miejsca (np. z Ustawień → Miasta)
      useEffect(()=>{if(initialSel!=null)setSelId(initialSel);},[initialSel]);
      const [showAdd,setShowAdd]=useState(false);
      const [showEdit,setShowEdit]=useState(false);
      const [confirmDelPat,setConfirmDelPat]=useState(false);
      const [editForm,setEditForm]=useState(null);
      const [newForm,setNewForm]=useState({name:"",phone:"",phones:[],emails:[],email:"",address:"",diagnosis:"",notes:"",defaultPrice:"",birthday:""});
      const [showAddV,setShowAddV]=useState(false);
      const [vf,setVf]=useState(emptyVisit);
      const [editV,setEditV]=useState(null);
      const [confirmDelV,setConfirmDelV]=useState(null);
      const [search,setSearch]=useState("");
      const [sort,setSort]=useState("alpha");
      const [histFilter,setHistFilter]=useState("all");
      const [showArchived,setShowArchived]=useState(false);
      const [pTab,setPTab]=useState("fizjo");
      const [toast,setToast]=useState(null);
      // pełny stan zbiorów, w których mogą być dane pacjenta (przekazujemy do privacy.js)
      const privState=()=>({patients,visits,rentals,nfzCases,finances,events:priv&&priv.events,todos:priv&&priv.todos,stock:priv&&priv.stock,machines:priv&&priv.machines,budget:priv&&priv.budget,wealth:priv&&priv.wealth});
      // rekordy należące do pacjenta: po numerze, a po nazwisku tylko gdy rekord nie ma numeru (starsze wpisy)
      const ownerOf=(pid,pn)=>privOwner(pid,pn,new Set((patients||[]).map(x=>x&&x.id)));
      // czy wiersz finansów (po sourceId) pochodzi z wizyty/wypożyczenia/wózka tego pacjenta
      const ownSidMatcher=mineR=>{
        const vids=new Set(visits.filter(mineR).map(v=>"visit-"+v.id));
        const pr=rentals.filter(mineR);
        const pids=new Set(pr.flatMap(r=>(r.payments||[]).map(p=>"payment-"+p.id)));
        const cids=new Set(pr.flatMap(r=>(r.cycles||[]).map(c=>"cycle-"+r.id+"-"+(c.dueDate||c.month))));
        const tids=new Set(pr.map(r=>"transport-"+r.id));
        const xp=pr.map(r=>"extend-"+r.id+"-");
        const nids=new Set((nfzCases||[]).filter(mineR).map(c=>"wozek-"+c.id));
        return sid=>!!sid&&(vids.has(sid)||pids.has(sid)||cids.has(sid)||tids.has(sid)||nids.has(sid)||xp.some(pf=>sid.startsWith(pf)));
      };
      const [splitAsk,setSplitAsk]=useState(null);   // rozdzielanie karty „XXX” z wypożyczeniami różnych osób
      const [showQuickV,setShowQuickV]=useState(false);
      const [quickV,setQuickV]=useState(null);
      const [contactSyncPending,setContactSyncPending]=useState(null);

      const equipClients=useMemo(()=>{
        const K=personKeyer(patients),by={};   // po karcie, więc dwie osoby o tym samym nazwisku to dwa wiersze
        const add=(x,cnt,date)=>{
          if(!x.patientName)return;
          const k=K.key(x),c=by[k]||(by[k]={key:k,cardId:K.cardOf(x),name:x.patientName,phone:"",address:"",rc:0,wc:0,lastDate:""});
          if(x.phone&&!c.phone)c.phone=x.phone;
          if(x.address&&!c.address)c.address=x.address;
          c[cnt]++;
          if((date||"")>c.lastDate)c.lastDate=date||"";
        };
        (rentals||[]).forEach(r=>add(r,"rc",r.startDate));
        (nfzCases||[]).forEach(c=>add(c,"wc",c.orderDate));
        return Object.values(by).sort((a,b)=>a.name.localeCompare(b.name,"pl"));
      },[rentals,nfzCases,patients]);

      const pat = selId ? patients.find(p=>p.id===selId) : null;
      if(selId && !pat) { setSelId(null); return null; }

      const patOwns = pat ? ownerOf(pat.id,pat.name) : null;
      const patVisits = pat ? visits.filter(patOwns) : [];
      const patRentals = pat ? rentals.filter(patOwns) : [];
      const patWozki = pat ? (nfzCases||[]).filter(patOwns) : [];
      const history = [...patVisits.map(v=>({...v,_t:"v",_d:v.date||"",_time:v.time||"00:00"})),...patRentals.map(r=>({...r,_t:"r",_d:r.startDate||"",_time:"00:00"})),...patWozki.map(c=>({...c,_t:"w",_d:c.orderDate||"",_time:"00:00"}))].sort((a,b)=>(b._d||"").localeCompare(a._d||"")||(b._time||"").localeCompare(a._time||""));

      const patTotalVisits = pat ? patVisits.filter(v=>visitStatus(v)==="zakończona").reduce((s,v)=>s+(+v.price||0),0) : 0;
      const patTotalRentals = pat ? patRentals.reduce((s,r)=>s+calcRentalPaid(r)+(r.renewable?0:calcTransportPaid(r)),0) : 0;
      const patTotalWozki = pat ? patWozki.filter(c=>c.realized).reduce((s,c)=>{const fin=(finances||[]).find(f=>f.sourceId==="wozek-"+c.id);return s+(fin?fin.amount:0);},0) : 0;
      const patTotal = patTotalVisits + patTotalRentals + patTotalWozki;
      const patDoneVisits = pat ? patVisits.filter(v=>visitStatus(v)==="zakończona") : [];
      const patAvgPrice = patDoneVisits.length ? Math.round(patDoneVisits.reduce((s,v)=>s+(+v.price||0),0)/patDoneVisits.length) : 0;
      const patFirstDate = pat ? [...patDoneVisits.map(v=>v.date),...patRentals.map(r=>r.startDate||""),...patWozki.map(c=>c.orderDate||"")].filter(Boolean).sort()[0]||null : null;
      const patSinceMonths = patFirstDate ? Math.round((new Date(todayLocal())-new Date(patFirstDate))/2592000000) : 0;

      const syncFinance = (v,isNew) => {
        if(v.skipFinance) return;
        const done = v.status==="zakończona"||new Date(v.date+"T"+(v.time||"00:00")+":00")<=new Date();
        if(!done) return;
        const sid="visit-"+v.id;
        setFinances(fs=>{
          const ex=fs.some(f=>f.sourceId===sid);
          if(isNew&&!ex) return [{id:Date.now()+Math.random(),sourceId:sid,date:v.date,type:"przychód",category:"Wizyta",amount:v.price||0,description:"Wizyta – "+v.patientName},...fs];
          if(!isNew) return ex?fs.map(f=>f.sourceId===sid?{...f,amount:v.price,description:"Wizyta – "+v.patientName,date:v.date}:f):[{id:Date.now()+Math.random(),sourceId:sid,date:v.date,type:"przychód",category:"Wizyta",amount:v.price||0,description:"Wizyta – "+v.patientName},...fs];
          return fs;
        });
      };



      if(pat) {
        const maps=pat.address?`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(pat.address)}`:null;
        const patPhones=getPhones(pat);
        const patEmails=getEmails(pat);
        const xxxMany=isXXX(pat.name)&&patRentals.length>1;
        return <>
          <div>
            <button onClick={()=>{setSelId(null);if(onSelCleared)onSelCleared();}} style={{background:"none",border:"none",display:"flex",alignItems:"center",gap:6,color:"#3E6FB0",fontWeight:600,cursor:"pointer",padding:"20px 20px 0",fontFamily:"inherit",fontSize:14}}>
              <Ico d={I.back} s={18} c="#3E6FB0"/> Pacjenci
            </button>
            <div style={{padding:"16px 20px 0"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <Av name={demo?"Pacjent":pat.name}/>
                  <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800}}>{demo?"Pacjent":pat.name}</div>{isNoName(pat)&&<div style={{margin:"3px 0"}}><NoNameBadge/></div>}<div style={{fontSize:13,color:"#7A8FA6"}}>{maskPhone(demo,pat.phone)}</div></div>
                </div>
                <Btn small variant="secondary" onClick={()=>{setEditForm({...pat,...(isNoName(pat)?{name:""}:{}),phones:getPhones(pat),emails:getEmails(pat)});setConfirmDelPat(false);setShowEdit(true);}}>✏️ Edytuj</Btn>
              </div>

              {xxxMany&&<Card style={{marginBottom:10,background:"#FDECEC",border:"1.5px solid #E05C5C"}}>
                <div style={{fontWeight:700,fontSize:15,color:"#B93838",marginBottom:4}}>Wypożyczenia bez nazwisk na tej karcie: {patRentals.length}</div>
                <div style={{fontSize:13,color:"#5A3A3A",lineHeight:1.5,marginBottom:10}}>Każde może dostać własną kartę ze swoim adresem i telefonem. Wpłaty i daty się nie zmienią.</div>
                <Btn small onClick={()=>setSplitAsk(splitXXX({patients,rentals,visits,nfzCases,finances},pat.id,Date.now()))}>Rozdziel na osobne karty</Btn>
              </Card>}

              <Card style={{marginBottom:10}}>
                {patPhones.length===0&&<div style={{fontSize:14,color:"#7A8FA6",marginBottom:(pat.address||patEmails.length)?10:0}}>Brak telefonu</div>}
                {patPhones.map((ph,i)=><div key={ph.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:(i<patPhones.length-1||patEmails.length||pat.address)?10:0}}>
                  <div style={{fontSize:14,color:"#7A8FA6"}}>{maskPhone(demo,ph.number)}{ph.label&&<span style={{color:"#3E6FB0",fontWeight:600}}> · {maskText(demo,ph.label)}</span>}</div>
                  {!demo&&<div style={{display:"flex",gap:6}}>
                    <a href={`tel:${ph.number.replace(/\s/g,"")}`} style={{textDecoration:"none"}}><Btn small variant="secondary"><Ico d={I.ph} s={15} c="#3E6FB0"/> Zadzwoń</Btn></a>
                    <a href={`sms:${ph.number.replace(/\s/g,"")}`} style={{textDecoration:"none"}}><Btn small variant="secondary"><Ico d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" s={15} c="#3E6FB0"/> SMS</Btn></a>
                  </div>}
                </div>)}
                {patEmails.map((em,i)=><div key={em.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:(i<patEmails.length-1||pat.address)?10:0}}>
                  <div style={{fontSize:14,color:"#7A8FA6",flex:1,paddingRight:8,overflowWrap:"anywhere"}}>✉️ {maskEmail(demo,em.address)}{em.label&&<span style={{color:"#3E6FB0",fontWeight:600}}> · {maskText(demo,em.label)}</span>}</div>
                  {!demo&&<a href={`mailto:${em.address}`} style={{textDecoration:"none",flexShrink:0}}><Btn small variant="secondary">✉️ Napisz</Btn></a>}
                </div>)}
                {pat.address&&<div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{fontSize:14,color:"#7A8FA6",flex:1,paddingRight:8}}>{maskAddr(demo,pat.address)}</div>
                  {maps&&!demo&&<a href={maps} target="_blank" rel="noreferrer" style={{textDecoration:"none",flexShrink:0}}><Btn small variant="secondary">🗺️ Trasa</Btn></a>}
                </div>}
              </Card>
              {pat.diagnosis&&<Card style={{marginBottom:10,background:"#F0EDFF",border:"1.5px solid #7C6AF430"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#7C6AF4",textTransform:"uppercase",letterSpacing:.5,marginBottom:6}}>Diagnoza</div>
                <div style={{fontSize:14,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{maskText(demo,pat.diagnosis)}</div>
              </Card>}
              {pat.notes&&<Card style={{marginBottom:10,background:"#FFFBF5",border:"1.5px solid #F4A26130"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#F4A261",textTransform:"uppercase",letterSpacing:.5,marginBottom:6}}>Notatki</div>
                <div style={{fontSize:14,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{maskText(demo,pat.notes)}</div>
              </Card>}
              {pat.defaultPrice&&<Card style={{marginBottom:10,background:"#F0FFF8",border:"1.5px solid #3DAA7230"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#3DAA72",textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>Domyślna cena wizyty</div>
                <div style={{fontSize:18,fontWeight:800,color:"#3DAA72"}}>{maskAmt(demo,pat.defaultPrice)} zł</div>
              </Card>}
              {pat.birthday&&<BirthdayCard birthday={pat.birthday} dk={dk}/>}
              <PatientCpmCard pat={pat} rentals={rentals} patients={patients} setPatients={setPatients}/>

              {(patDoneVisits.length>0||patRentals.length>0||patWozki.length>0)&&<Card style={{marginBottom:10,background:dk?"#18202F":"#F4F7FC",border:"1.5px solid #D9E2F0"}}>
                <SectionLabel>Statystyki</SectionLabel>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                  {[
                    patDoneVisits.length>0?{l:"Wizyty",v:patDoneVisits.length,c:"#3E6FB0"}:{l:"Wypożyczenia",v:patRentals.length,c:"#7C6AF4"},
                    patDoneVisits.length>0?{l:"Śr. cena",v:maskAmt(demo,patAvgPrice)+" zł",c:"#7C6AF4"}:{l:"Wózki NFZ",v:patWozki.length,c:"#F4A261"},
                    {l:"Klient od",v:patSinceMonths<1?"<1 mies.":patSinceMonths<12?patSinceMonths+" mies.":(patSinceMonths/12).toFixed(1).replace(".0","")+" lat",c:"#F4A261"},
                  ].map((x,i)=><div key={i} style={{background:x.c+"14",borderRadius:12,padding:"10px 8px",textAlign:"center",border:`1.5px solid ${x.c}30`}}>
                    <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:15,color:x.c}}>{x.v}</div>
                    <div style={{fontSize:11,color:"#7A8FA6",marginTop:2}}>{x.l}</div>
                  </div>)}
                </div>
              </Card>}
              {patTotal>0&&<Card style={{marginBottom:10,background:"#E1E9F5",border:"1.5px solid #3E6FB030"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#3E6FB0",textTransform:"uppercase",letterSpacing:.5,marginBottom:10}}>Łącznie zapłacono</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  {[{l:"Wizyty",v:patTotalVisits,c:"#3E6FB0"},{l:"Wypożyczenia",v:patTotalRentals,c:"#7C6AF4"},{l:"Wózki",v:patTotalWozki,c:"#F4A261"},{l:"Razem",v:patTotal,c:"#1C2B3A"}].map((x,i)=>(
                    <div key={i} style={{background:"#fff",borderRadius:12,padding:"10px 8px",textAlign:"center",border:"1.5px solid #D9E2F0"}}>
                      <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color:x.c}}>{maskAmt(demo,x.v)} zł</div>
                      <div style={{fontSize:11,color:"#7A8FA6",marginTop:2}}>{x.l}</div>
                    </div>
                  ))}
                </div>
              </Card>}

              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:700}}>Historia ({history.length})</div>
                <Btn small onClick={()=>{setVf({...emptyVisit(),patientName:pat.name,patientId:pat.id,price:pat.defaultPrice?String(pat.defaultPrice):"150"});setShowAddV(true);}}><Ico d={I.plus} s={15} c="#fff"/> Wizyta</Btn>
              </div>
              <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
                {[{k:"all",l:"Wszystko"},{k:"v",l:"Wizyty"},{k:"r",l:"Wypożyczenia"},{k:"w",l:"Wózki"}].map(x=><button key={x.k} onClick={()=>setHistFilter(x.k)} style={{padding:"6px 12px",borderRadius:16,border:"none",cursor:"pointer",fontWeight:600,fontSize:12,background:histFilter===x.k?"#3E6FB0":"#D9E2F0",color:histFilter===x.k?"#fff":"#7A8FA6",fontFamily:"inherit"}}>{x.l}</button>)}
              </div>
              {history.filter(item=>histFilter==="all"||item._t===histFilter).length===0
                ?<Empty text="Brak wpisów"/>
                :history.filter(item=>histFilter==="all"||item._t===histFilter).map(item=>
                item._t==="v"
                ? <Card key={"v"+item.id} onClick={()=>setEditV({...item,price:String(item.price)})}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div><div style={{fontSize:11,fontWeight:700,color:"#3E6FB0",textTransform:"uppercase",letterSpacing:.5,marginBottom:2}}>Wizyta</div><div style={{fontWeight:600}}>{item.date} · {calRange(durs,"visit",item.time,item.endTime)}</div><div style={{fontSize:13,color:"#7A8FA6"}}>{item.type}</div></div>
                      <div style={{textAlign:"right"}}><div style={{fontWeight:600,marginBottom:4}}>{maskAmt(demo,item.price)} zł</div><Badge color={visitStatus(item)==="zakończona"?"#3DAA72":"#3E6FB0"}>{visitStatus(item)}</Badge></div>
                    </div>
                    {item.notes&&<div style={{fontSize:12,color:"#7A8FA6",marginTop:8,paddingTop:8,borderTop:"1px solid #EFF3FA",fontStyle:"italic",whiteSpace:"pre-wrap"}}>📝 {maskText(demo,item.notes)}</div>}
                  </Card>
                : item._t==="r"
                ? (()=>{
                    const mo=rentalMoney(item);
                    const shown=item.renewable?item.amount:mo.total;
                    return <Card key={"r"+item.id} style={{background:"#F0EDFF"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div><div style={{fontSize:11,fontWeight:700,color:"#7C6AF4",textTransform:"uppercase",letterSpacing:.5,marginBottom:2}}>Wypożyczenie</div><div style={{fontWeight:600}}>{item.equipment}</div><div style={{fontSize:13,color:"#7A8FA6"}}>{item.startDate}{item.endDate?" → "+item.endDate:""}</div></div>
                      <div style={{textAlign:"right"}}><div style={{fontWeight:600,marginBottom:4}}>{maskAmt(demo,shown)} zł</div><Badge color={item.status==="zakończone"?"#7A8FA6":"#7C6AF4"}>{item.status}</Badge></div>
                    </div>
                    {!item.renewable&&mo.exts.length>0&&<div style={{fontSize:12,marginTop:8,paddingTop:8,borderTop:"1px solid #E3DDFB"}}>
                      {mo.exts.map((e,i)=>{const due=extDueOf(e),pd=extPaidOf(e);
                        return <div key={e.id||i} style={{display:"flex",justifyContent:"space-between",gap:8,marginBottom:3}}>
                          <span style={{color:"#7A8FA6"}}>↪ przedłużenie do {e.newEndDate||"?"}</span>
                          <span style={{fontWeight:600,color:pd>0?"#3DAA72":due>0?"#E05C5C":"#7A8FA6",textAlign:"right"}}>{pd>0?"wpłacono "+maskAmt(demo,pd)+" zł":due>0?"do zapłaty "+maskAmt(demo,due)+" zł":"kwota nieznana"}</span>
                        </div>;})}
                      <div style={{display:"flex",justifyContent:"space-between",gap:8,marginTop:4,fontWeight:700}}>
                        <span style={{color:"#1C2B3A"}}>Razem</span>
                        <span style={{color:mo.paid>=mo.total&&mo.total>0?"#3DAA72":"#1C2B3A"}}>wpłacono {maskAmt(demo,mo.paid)} z {maskAmt(demo,mo.total)} zł</span>
                      </div>
                    </div>}
                    {!item.renewable&&transportCharge(item)>0&&<div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:12,marginTop:8,paddingTop:8,borderTop:"1px solid #E3DDFB"}}><span style={{color:"#7A8FA6"}}>🚚 transport</span><span style={{fontWeight:600,color:item.transportPaid?"#3DAA72":"#E05C5C"}}>{item.transportPaid?"wpłacono "+maskAmt(demo,calcTransportPaid(item))+" zł":"do zapłaty "+maskAmt(demo,transportCharge(item))+" zł"}</span></div>}
                    {cpmHas(item.cpm)&&<div style={{fontSize:12,color:"#7C6AF4",marginTop:8,paddingTop:8,borderTop:"1px solid #E3DDFB",fontWeight:600}}>🦿 {item.cpm.brand||cpmBrandOf(item.equipment)||"Szyna"} · {cpmText({thigh:cpmInt(item.cpm.thigh),shank:cpmInt(item.cpm.shank)},demo)}</div>}
                  </Card>;})()
                : <Card key={"w"+item.id} style={{background:"#FFF7ED"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div><div style={{fontSize:11,fontWeight:700,color:"#F4A261",textTransform:"uppercase",letterSpacing:.5,marginBottom:2}}>Wózek NFZ</div><div style={{fontWeight:600}}>{item.wheelchairModel||"Model nieznany"}</div><div style={{fontSize:13,color:"#7A8FA6"}}>{item.orderDate||"Brak daty"}{item.hasDisabilityCert?" · orzeczenie":""}</div></div>
                      <Badge color={item.realized?"#3DAA72":"#F4A261"}>{item.realized?"zrealizowany":"oczekuje"}</Badge>
                    </div>
                    {item.notes&&<div style={{fontSize:12,color:"#7A8FA6",marginTop:8,paddingTop:8,borderTop:"1px solid #EFF3FA",fontStyle:"italic",whiteSpace:"pre-wrap"}}>📝 {maskText(demo,item.notes)}</div>}
                  </Card>
              )}
            </div>
          </div>

          {splitAsk&&<Modal title="Rozdziel na osobne karty" onClose={()=>setSplitAsk(null)}>
            <div style={{fontSize:14,color:"#7A8FA6",marginBottom:12}}>Zamiast jednej karty „{pat.name}” będzie tak:</div>
            {splitAsk.list.map(x=><div key={x.rentalId} style={{background:"#EFF3FA",borderRadius:12,padding:"10px 14px",marginBottom:8,color:"#1C2B3A"}}>
              <div style={{fontWeight:700,fontSize:14}}>{x.name}</div>
              <div style={{fontSize:13,color:"#5A6F86"}}>{x.equipment||"❓ Do ustalenia"} · od {x.startDate||"?"}</div>
            </div>)}
            <div style={{fontSize:12,color:"#7A8FA6",margin:"10px 0 14px",lineHeight:1.5}}>Nazwisko wpiszesz potem w każdym wypożyczeniu przyciskiem „Uzupełnij nazwisko”.{(getEmails(pat).length>0||pat.notes)?" E-mail i notatki z tej karty zostaną przy najstarszym wypożyczeniu.":""}</div>
            <Btn style={{width:"100%",justifyContent:"center"}} onClick={()=>{
              const n=splitAsk.next;
              setPatients(n.patients);setRentals(n.rentals);setVisits(n.visits);if(setNfzCases)setNfzCases(n.nfzCases);setFinances(n.finances);
              setSplitAsk(null);setToast("Rozdzielono na osobne karty");
            }}>Rozdziel</Btn>
          </Modal>}

          {/* Modal: edytuj pacjenta */}
          {showEdit&&editForm&&<Modal title="Edytuj pacjenta" onClose={()=>{setShowEdit(false);setEditForm(null);setConfirmDelPat(false);}}>
            {xxxMany
              ?<div style={{background:"#FDECEC",borderRadius:12,padding:"12px 14px",marginBottom:14,fontSize:13,color:"#B93838",lineHeight:1.5}}>Nazwiska tu nie wpiszesz, bo na tej karcie są wypożyczenia różnych osób. Zamknij okno i kliknij „Rozdziel na osobne karty”.</div>
              :<Inp label="Imię i nazwisko" value={editForm.name||""} onChange={v=>setEditForm(f=>({...f,name:v}))} placeholder={isNoName(pat)?"brak nazwiska, wpisz gdy poznasz":"Jan Kowalski"}/>}
            <PhonesEditor phones={editForm.phones||[]} onChange={phones=>setEditForm(f=>({...f,phones}))}/>
            <EmailsEditor emails={editForm.emails||[]} onChange={emails=>setEditForm(f=>({...f,emails}))}/>
            <Inp label="Adres" value={editForm.address||""} onChange={v=>setEditForm(f=>({...f,address:v}))} placeholder="ul. Przykładowa 1, Gliwice"/>
            <Txa label="Diagnoza" value={editForm.diagnosis||""} onChange={v=>setEditForm(f=>({...f,diagnosis:v}))} rows={2}/>
            <Txa label="Notatki" value={editForm.notes||""} onChange={v=>setEditForm(f=>({...f,notes:v}))} rows={2}/>
            <Inp label="Domyślna cena wizyty (zł)" value={editForm.defaultPrice||""} onChange={v=>setEditForm(f=>({...f,defaultPrice:v}))} type="number" placeholder="np. 150"/>
            <BirthdayInput value={editForm.birthday||""} onChange={v=>setEditForm(f=>({...f,birthday:v}))}/>
            {!confirmDelPat
              ? <>
                  <Btn style={{width:"100%",justifyContent:"center",marginBottom:8}} onClick={()=>{
                    const _pid=editForm.id;
                    const orig=patients.find(p=>p.id===_pid);
                    const _old=orig?.name||editForm.name;
                    const _phones=(editForm.phones||[]).filter(ph=>ph.number.trim());
                    const _phone=_phones[0]?.number||"";
                    // nadal bez nazwiska: nazwa tymczasowa idzie za poprawionym adresem albo telefonem
                    const _tmp=!editForm.name&&isNoName(orig)&&!isXXX(_old);
                    const _own=ownerOf(_pid,_old);
                    const _new=editForm.name||(_tmp?tempPersonName(editForm.address,_phone,takenNames(patients,rentals,nfzCases,(x,k)=>k==="p"?x.id===_pid:_own(x))):_old);
                    const same=_new!==_old?patients.filter(p=>p.id!==_pid&&!p.anonymized&&sameName(p.name,_new)):[];
                    if(same.length&&!window.confirm("W Pacjentach jest już "+same[0].name+".\n\nOK = to dwie różne osoby o tym samym nazwisku.\nAnuluj = to ta sama osoba. Wtedy wejdź w jej wypożyczenie albo wózek, kliknij „Edytuj” i wybierz ją z listy."))return;
                    const _emails=(editForm.emails||[]).map(e=>({...e,address:String(e.address||"").trim(),label:String(e.label||"").trim()})).filter(e=>e.address);
                    setPatients(ps=>ps.map(p=>p.id===_pid?{...p,...editForm,name:_new,noName:_tmp?_new:undefined,phones:_phones,phone:_phone,emails:_emails,email:_emails[0]?.address||""}:p));
                    // rekordy tej karty: po numerze, a bez numeru po starej nazwie, o ile nie nosi jej też druga karta (imiennik)
                    const twin=patients.some(p=>p.id!==_pid&&p.name===_old);
                    const mine=twin?x=>x.patientId===_pid:ownerOf(_pid,_old);
                    const _ids=new Set(patients.map(p=>p.id)),_namesake=patients.filter(p=>p.id!==_pid&&p.name===_new);   // wpisy imiennika bez numeru zostają przy nim
                    const relink=x=>mine(x)?{...x,patientName:_new,patientId:_pid,...(_tmp||x.noName?{noName:_tmp?_new:undefined}:{})}:_new!==_old&&_namesake.length===1&&x.patientName===_new&&!_ids.has(x.patientId)?{...x,patientId:_namesake[0].id}:x;
                    if(_new!==_old){
                      setVisits(vs=>vs.map(relink));
                      const _mineSid=ownSidMatcher(mine);
                      setFinances(fs=>fs.map(f=>(f.description&&_old&&_mineSid(f.sourceId))?{...f,description:f.description.split(_old).join(_new)}:f));
                    }
                    // dowiąż patientId + zaktualizuj nazwę w wypożyczeniach i wózkach
                    setRentals(rs=>rs.map(relink));
                    if(setNfzCases)setNfzCases(cs=>(cs||[]).map(relink));
                    const pending=syncContactOnSave(
                      {kind:"patient",id:_pid,patientId:_pid,patientName:_new,original:{phone:orig?.phone||"",address:orig?.address||""},updated:{phone:_phone,address:editForm.address||""}},
                      {patients,setPatients,rentals,setRentals,nfzCases,setNfzCases}
                    );
                    if(pending.length)setContactSyncPending(pending);
                    setShowEdit(false);
                    setEditForm(null);
                    setToast("Zapisano zmiany");
                  }}>Zapisz zmiany</Btn>
                  <Btn variant="secondary" style={{width:"100%",justifyContent:"center",marginBottom:8}} onClick={()=>{setPatients(ps=>ps.map(p=>p.id===editForm.id?{...p,archived:!p.archived}:p));setShowEdit(false);setEditForm(null);setSelId(null);setToast(editForm.archived?"Pacjent przywrócony":"Pacjent zarchiwizowany");}}>📦 {editForm.archived?"Przywróć pacjenta":"Archiwizuj pacjenta"}</Btn>
                  <Btn variant="danger" style={{width:"100%",justifyContent:"center"}} onClick={()=>setConfirmDelPat(true)}>🗑️ Usuń dane osobowe pacjenta</Btn>
                </>
              : <>
                  {(()=>{
                    const rep=privAnonymize(privState(),editForm.id);
                    const where=rep?privDescribe(rep.stats):"";
                    return <div style={{background:"#FEE2E2",borderRadius:12,padding:14,marginBottom:12,fontSize:14,color:"#E05C5C",textAlign:"center",fontWeight:600}}>
                      Usunąć dane osobowe pacjenta? Imię, telefon, adres, diagnoza i notatki znikną bezpowrotnie. Daty i kwoty zostają, więc raporty finansowe się nie zmienią.
                      {where&&<div style={{fontWeight:500,fontSize:13,marginTop:8}}>Dane pacjenta są też w wolnym tekście ({where}) i tam również zostaną usunięte.</div>}
                    </div>;
                  })()}
                  <div style={{display:"flex",gap:10}}>
                    <Btn variant="secondary" style={{flex:1,justifyContent:"center"}} onClick={()=>setConfirmDelPat(false)}>Anuluj</Btn>
                    <Btn variant="danger" style={{flex:1,justifyContent:"center"}} onClick={()=>{
                      // Anonimizacja zamiast kasowania: jedno miejsce (privacy.js) czyści własne rekordy i wolny tekst we wszystkich zbiorach
                      const res=privAnonymize(privState(),editForm.id);
                      if(!res)return;
                      const n=res.next;
                      if(n.visits!==visits)setVisits(n.visits);
                      if(n.rentals!==rentals)setRentals(n.rentals);
                      if(n.finances!==finances)setFinances(n.finances);
                      if(setNfzCases&&n.nfzCases!==nfzCases)setNfzCases(n.nfzCases);
                      if(n.patients!==patients)setPatients(n.patients);
                      if(priv){
                        if(priv.setEvents&&n.events!==priv.events)priv.setEvents(n.events);
                        if(priv.setTodos&&n.todos!==priv.todos)priv.setTodos(n.todos);
                        if(priv.setStock&&n.stock!==priv.stock)priv.setStock(n.stock);
                        if(priv.setMachines&&n.machines!==priv.machines)priv.setMachines(n.machines);
                        if(priv.setBudget&&n.budget!==priv.budget)priv.setBudget(n.budget);
                        if(priv.setWealth&&n.wealth!==priv.wealth)priv.setWealth(n.wealth);
                      }
                      setShowEdit(false);
                      setEditForm(null);
                      setSelId(null);
                      setToast("Dane osobowe pacjenta usunięte");
                    }}>Tak, usuń dane osobowe</Btn>
                  </div>
                </>
            }
          </Modal>}

          {showAddV&&<Modal title="Nowa wizyta" onClose={()=>setShowAddV(false)}>
            <Inp label="Data" value={vf.date} onChange={v=>setVf(f=>({...f,date:v}))} type="date"/>
            <TimeRange kind="visit" start={vf.time} end={vf.endTime} onChange={(t,e)=>setVf(f=>({...f,time:t,endTime:e}))}/>
            <Sel label="Typ" value={vf.type} onChange={v=>setVf(f=>({...f,type:v}))} options={VISIT_TYPES.map(x=>({value:x,label:x}))}/>
            <Inp label="Cena (zł)" value={vf.price} onChange={v=>setVf(f=>({...f,price:v}))} type="number"/>
            <Sel label="Status" value={vf.status} onChange={v=>setVf(f=>({...f,status:v}))} options={[{value:"zaplanowana",label:"📅 Zaplanowana"},{value:"zakończona",label:"✅ Zakończona"}]}/>
            <Txa label="Notatka" value={vf.notes||""} onChange={v=>setVf(f=>({...f,notes:v}))} rows={2} placeholder="Przebieg wizyty, zalecenia..."/>
            <Btn onClick={()=>{if(negativeAmount(vf.price))return;const nv={...vf,id:Date.now(),patientId:pat.id,patientName:pat.name,price:+vf.price};setVisits(vs=>[...vs,nv]);syncFinance(nv,true);setShowAddV(false);setToast("Wizyta dodana");}} style={{width:"100%",justifyContent:"center"}}>Zapisz wizytę</Btn>
          </Modal>}

          {editV&&<Modal title="Edytuj wizytę" onClose={()=>setEditV(null)}>
            <Inp label="Data" value={editV.date} onChange={v=>setEditV(f=>({...f,date:v}))} type="date"/>
            <TimeRange kind="visit" start={editV.time} end={editV.endTime} onChange={(t,e)=>setEditV(f=>({...f,time:t,endTime:e}))}/>
            <Sel label="Typ" value={editV.type} onChange={v=>setEditV(f=>({...f,type:v}))} options={VISIT_TYPES.map(x=>({value:x,label:x}))}/>
            <Inp label="Cena (zł)" value={editV.price} onChange={v=>setEditV(f=>({...f,price:v}))} type="number"/>
            <Sel label="Status" value={editV.status||"zaplanowana"} onChange={v=>setEditV(f=>({...f,status:v}))} options={[{value:"zaplanowana",label:"📅 Zaplanowana"},{value:"zakończona",label:"✅ Zakończona"}]}/>
            <Txa label="Notatka" value={editV.notes||""} onChange={v=>setEditV(f=>({...f,notes:v}))} rows={2} placeholder="Przebieg wizyty, zalecenia..."/>
            <Btn onClick={()=>{if(negativeAmount(editV.price))return;const u={...editV,price:+editV.price};setVisits(vs=>vs.map(v=>v.id===u.id?{...v,...u}:v));syncFinance(u,false);setEditV(null);setToast("Zmiany zapisane");}} style={{width:"100%",justifyContent:"center",marginBottom:8}}>Zapisz zmiany</Btn>
            <Btn variant="secondary" style={{width:"100%",justifyContent:"center",marginBottom:8}} onClick={()=>{setVf(visitCopy(editV));setEditV(null);setShowAddV(true);}}>📋 Powiel wizytę</Btn>
            <Btn variant="danger" onClick={()=>setConfirmDelV(editV.id||"__DEL__")} style={{width:"100%",justifyContent:"center"}}>🗑️ Usuń wizytę</Btn>
          </Modal>}

          {confirmDelV&&<Modal title="Usuń wizytę" onClose={()=>setConfirmDelV(null)}>
            <div style={{fontSize:15,marginBottom:20}}>Na pewno usunąć tę wizytę?</div>
            <div style={{display:"flex",gap:10}}>
              <Btn variant="secondary" style={{flex:1,justifyContent:"center"}} onClick={()=>setConfirmDelV(null)}>Anuluj</Btn>
              <Btn variant="danger" style={{flex:1,justifyContent:"center"}} onClick={()=>{
                if(confirmDelV && confirmDelV!=="__DEL__"){
                  setVisits(vs=>vs.filter(v=>v.id!==confirmDelV));
                  setFinances(fs=>fs.filter(f=>f.sourceId!=="visit-"+confirmDelV));
                } else if(editV){
                  const {date,time,patientName}=editV;
                  setVisits(vs=>vs.filter(v=>!(v.date===date&&v.time===time&&v.patientName===patientName)));
                }
                setConfirmDelV(null);setEditV(null);}}>Usuń</Btn>
            </div>
          </Modal>}
          {contactSyncPending&&<ContactSyncModal items={contactSyncPending} onClose={()=>setContactSyncPending(null)} onConfirm={items=>{applyContactUpdates(items,{setPatients,setRentals,setNfzCases});setContactSyncPending(null);}}/>}
          {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
        </>;
      }

      // Lista pacjentów
      const sl=search.toLowerCase(),sn=search.replace(/\s/g,"");
      const filtered=patients.filter(p=>(!!p.archived)===showArchived&&(p.name.toLowerCase().includes(sl)||getPhones(p).some(ph=>ph.number.replace(/\s/g,"").includes(sn))||getEmails(p).some(e=>e.address.toLowerCase().includes(sl))||(p.address||"").toLowerCase().includes(sl)||(p.diagnosis||"").toLowerCase().includes(sl)||(p.notes||"").toLowerCase().includes(sl)));
      const lastVisitDate=p=>visits.filter(v=>v.patientId===p.id).map(v=>v.date).sort((a,b)=>b.localeCompare(a))[0]||"";
      const sorted=[...filtered].sort((a,b)=>sort==="alpha"?a.name.localeCompare(b.name,"pl"):lastVisitDate(b).localeCompare(lastVisitDate(a)));

      const equipFiltered=equipClients.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())||(c.phone||"").includes(search));
      return <div>
        <div style={{padding:"28px 20px 16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:800}}>Pacjenci</div>
            <div style={{fontSize:13,color:"#7A8FA6"}}>{patients.filter(p=>!p.archived).length} aktywnych · {patients.filter(p=>p.archived).length} w archiwum</div>
          </div>
          {pTab==="fizjo"&&<Btn small onClick={()=>setShowAdd(true)}><Ico d={I.plus} s={16} c="#fff"/> Nowy</Btn>}
        </div>
        <div style={{display:"flex",gap:6,padding:"0 20px 14px"}}>
          {[{k:"fizjo",l:"Pacjenci"},{k:"sprzet",l:"Klienci sprzętu"}].map(t=><button key={t.k} onClick={()=>{setPTab(t.k);setSearch("");}} style={{padding:"8px 16px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:600,fontSize:13,background:pTab===t.k?"#3E6FB0":"#D9E2F0",color:pTab===t.k?"#fff":"#7A8FA6",fontFamily:"inherit"}}>{t.l}</button>)}
        </div>
        <div style={{padding:"0 20px"}}>
          <Inp value={search} onChange={setSearch} placeholder="🔍 Szukaj..."/>
          {pTab==="fizjo"&&<>
            <div style={{display:"flex",gap:6,marginBottom:12}}>
              {[{k:"alpha",l:"A–Z"},{k:"recent",l:"Ostatnio aktywni"}].map(x=><button key={x.k} onClick={()=>setSort(x.k)} style={{padding:"7px 14px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:600,fontSize:12,background:sort===x.k?"#3E6FB0":"#D9E2F0",color:sort===x.k?"#fff":"#7A8FA6",fontFamily:"inherit"}}>{x.l}</button>)}
              <button onClick={()=>setShowArchived(a=>!a)} style={{padding:"7px 14px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:600,fontSize:12,background:showArchived?"#7A8FA6":"#D9E2F0",color:showArchived?"#fff":"#7A8FA6",fontFamily:"inherit",marginLeft:"auto"}}>📦 {showArchived?"Aktywni":"Archiwum"}</button>
            </div>
            {search&&sorted.length===0&&<Empty text="Nie znaleziono pacjenta"/>}
            {sorted.map((p,pi)=>{const lv=lastVisitDate(p);return(<Card key={p.id} onClick={()=>setSelId(p.id)}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{display:"flex",gap:12,alignItems:"center"}}>
                  <Av name={maskName(demo,p.name,pi)}/>
                  <div>
                    <div style={{fontWeight:600}}>{maskName(demo,p.name,pi)}</div>
                    {isNoName(p)&&<div style={{margin:"2px 0"}}><NoNameBadge/></div>}
                    <div style={{fontSize:13,color:"#7A8FA6"}}>{maskPhone(demo,p.phone)}</div>
                    {sort==="recent"&&lv&&<div style={{fontSize:11,color:"#3E6FB0",marginTop:2}}>ostatnia wizyta: {lv}</div>}
                  </div>
                </div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <button onClick={e=>{e.stopPropagation();setQuickV({...emptyVisit(),patientName:p.name,patientId:p.id,price:p.defaultPrice?String(p.defaultPrice):"150"});setShowQuickV(true);}} style={{width:30,height:30,borderRadius:10,background:"#3E6FB0",border:"none",color:"#fff",fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,lineHeight:1}}>+</button>
                  <Ico d="M9 18l6-6-6-6" s={20} c="#7A8FA6"/>
                </div>
              </div>
              {p.diagnosis&&<div style={{fontSize:12,color:"#7A8FA6",marginTop:8,paddingTop:8,borderTop:"1px solid #D9E2F0",whiteSpace:"pre-wrap"}}>{maskText(demo,p.diagnosis)}</div>}
            </Card>);})}
          </>}
          {pTab==="sprzet"&&<>
            {equipClients.length===0&&<Empty text="Brak klientów sprzętu"/>}
            {search&&equipFiltered.length===0&&equipClients.length>0&&<Empty text="Nie znaleziono"/>}
            {equipFiltered.map((c,ci)=>{
              const ex=patients.find(p=>p.id===c.cardId)||patients.find(p=>p.name===c.name),inBase=!!ex;
              return <Card key={c.key} onClick={()=>{
                if(ex){setSelId(ex.id);}
                else{const nid=Date.now()+ci;setPatients(ps=>[...(ps||[]),{id:nid,name:c.name,phone:c.phone||"",address:c.address||"",diagnosis:"",notes:"",defaultPrice:"",birthday:""}]);setSelId(nid);}
              }}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",gap:12,alignItems:"center"}}>
                    <Av name={demo?"Klient":c.name}/>
                    <div>
                      <div style={{fontWeight:600}}>{demo?"Klient":c.name}</div>
                      <div style={{fontSize:13,color:"#7A8FA6"}}>{demo?"***-***-***":c.phone||"Brak telefonu"}</div>
                    </div>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                    <div style={{display:"flex",gap:4}}>
                      {c.rc>0&&<span style={{fontSize:11,fontWeight:700,background:"#F0EDFF",color:"#7C6AF4",borderRadius:8,padding:"2px 7px"}}>🦾 {c.rc}</span>}
                      {c.wc>0&&<span style={{fontSize:11,fontWeight:700,background:"#FFF7ED",color:"#F4A261",borderRadius:8,padding:"2px 7px"}}>🦽 {c.wc}</span>}
                    </div>
                    {!inBase&&<span style={{fontSize:10,color:"#7A8FA6"}}>kliknij → dodaj profil</span>}
                  </div>
                </div>
              </Card>;
            })}
          </>}
        </div>
        {showAdd&&<Modal title="Nowy pacjent" onClose={()=>setShowAdd(false)}>
          <Inp label="Imię i nazwisko *" value={newForm.name} onChange={v=>setNewForm(f=>({...f,name:v}))} placeholder="Jan Kowalski"/>
          <PhonesEditor phones={newForm.phones} onChange={phones=>setNewForm(f=>({...f,phones}))}/>
          <EmailsEditor emails={newForm.emails||[]} onChange={emails=>setNewForm(f=>({...f,emails}))}/>
          <Inp label="Adres" value={newForm.address} onChange={v=>setNewForm(f=>({...f,address:v}))} placeholder="ul. Przykładowa 1, Gliwice"/>
          <Txa label="Diagnoza" value={newForm.diagnosis} onChange={v=>setNewForm(f=>({...f,diagnosis:v}))} rows={2}/>
          <Txa label="Notatki" value={newForm.notes} onChange={v=>setNewForm(f=>({...f,notes:v}))} rows={2}/>
          <Inp label="Domyślna cena wizyty (zł)" value={newForm.defaultPrice||""} onChange={v=>setNewForm(f=>({...f,defaultPrice:v}))} type="number" placeholder="np. 150"/>
          <BirthdayInput value={newForm.birthday||""} onChange={v=>setNewForm(f=>({...f,birthday:v}))}/>
          <Btn disabled={!newForm.name} style={{width:"100%",justifyContent:"center"}} onClick={()=>{if(!newForm.name)return;
            const same=patients.filter(p=>!p.anonymized&&sameName(p.name,newForm.name));
            if(same.length&&!window.confirm("W Pacjentach jest już "+same[0].name+(same[0].phone?" ("+same[0].phone+")":"")+".\n\nDodać drugą osobę o tym samym nazwisku?"))return;
            const nid=Date.now(),S={rentals,visits,nfzCases,finances};
            // starsze wpisy imiennika bez numeru zostają przy jego karcie
            if(same.length){const pl=personPlan({patients,...S},null,{name:newForm.name},nid);applyPerson(S,pl,{rentals:setRentals,visits:setVisits,nfzCases:setNfzCases});}
            const phones=(newForm.phones||[]).filter(ph=>ph.number.trim());const emails=(newForm.emails||[]).map(e=>({...e,address:String(e.address||"").trim(),label:String(e.label||"").trim()})).filter(e=>e.address);setPatients(ps=>[...ps,{...newForm,phones,phone:phones[0]?.number||"",emails,email:emails[0]?.address||"",id:nid}]);setNewForm({name:"",phone:"",phones:[],emails:[],email:"",address:"",diagnosis:"",notes:"",defaultPrice:"",birthday:""});setShowAdd(false);}}>Dodaj pacjenta</Btn>
        </Modal>}
        {showQuickV&&quickV&&<Modal title={"Wizyta – "+(demo?"Pacjent":quickV.patientName)} onClose={()=>setShowQuickV(false)}>
          <Inp label="Data" value={quickV.date} onChange={v=>setQuickV(f=>({...f,date:v}))} type="date"/>
          <TimeRange kind="visit" start={quickV.time} end={quickV.endTime} onChange={(t,e)=>setQuickV(f=>({...f,time:t,endTime:e}))}/>
          <Sel label="Typ" value={quickV.type} onChange={v=>setQuickV(f=>({...f,type:v}))} options={VISIT_TYPES.map(x=>({value:x,label:x}))}/>
          <Inp label="Cena (zł)" value={quickV.price} onChange={v=>setQuickV(f=>({...f,price:v}))} type="number"/>
          <Sel label="Status" value={quickV.status} onChange={v=>setQuickV(f=>({...f,status:v}))} options={[{value:"zaplanowana",label:"📅 Zaplanowana"},{value:"zakończona",label:"✅ Zakończona"}]}/>
          <Txa label="Notatka" value={quickV.notes||""} onChange={v=>setQuickV(f=>({...f,notes:v}))} rows={2} placeholder="Przebieg wizyty, zalecenia..."/>
          <Btn style={{width:"100%",justifyContent:"center"}} onClick={()=>{
            if(negativeAmount(quickV.price))return;
            const nv={...quickV,id:Date.now(),price:+quickV.price};
            setVisits(vs=>[...vs,nv]);
            const done=nv.status==="zakończona"||new Date(nv.date+"T"+(nv.time||"00:00")+":00")<=new Date();
            if(done)setFinances(fs=>[{id:Date.now()+Math.random(),sourceId:"visit-"+nv.id,date:nv.date,type:"przychód",category:"Wizyta",amount:nv.price,description:"Wizyta – "+nv.patientName},...fs]);
            setShowQuickV(false);setToast("Wizyta dodana");
          }}>Zapisz wizytę</Btn>
        </Modal>}
      </div>;
    }
