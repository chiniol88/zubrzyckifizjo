    // ── PROMOCJE BANKOWE (Finanse → 🏦): tylko pilnowanie zadań ──────────────────────────────────────────────────────
    // settings.promos = [{id,name,months:{"RRRR-MM":[{id,text,done:"RRRR-MM-DD"|null}]}}]. Bez kwot, nagród i danych logowania.
    // Zapis idzie do ustawień aplikacji (szyfrowane, wspólne na urządzeniach).
    function Promos({settings,setSettings}) {
      const dk=useContext(DarkCtx);
      const today=todayLocal(),curYM=today.slice(0,7);
      const promos=Array.isArray(settings&&settings.promos)?settings.promos:[];
      const [openP,setOpenP]=useState({});        // id promocji → true/false (domyślnie otwarta)
      const [openM,setOpenM]=useState({});        // "idPromocji|miesiąc" → true/false (domyślnie: otwarty, jeśli coś zostało do zrobienia)
      const [newName,setNewName]=useState("");
      const [adding,setAdding]=useState(false);
      const [qText,setQText]=useState({});         // "idPromocji|miesiąc" → tekst nowego zadania
      const textC=dk?"#E8F5F5":"#1C2B3A",subC=dk?"#93A9C4":"#5E7288",borderC=dk?"#2A3A56":"#E4EAF3",bg=dk?"#18202F":"#fff";
      const GREEN="#3DAA72",BLUE="#3E6FB0";
      const uid=p=>p+Date.now().toString(36)+Math.floor(Math.random()*1000);
      const upd=fn=>setSettings(s=>({...s,promos:fn(Array.isArray(s&&s.promos)?s.promos:[])}));
      const updP=(pid,fn)=>upd(l=>l.map(p=>p.id===pid?fn(p):p));
      const updM=(pid,ym,fn)=>updP(pid,p=>({...p,months:{...(p.months||{}),[ym]:fn((p.months||{})[ym]||[])}}));
      const monthName=m=>new Date(m+"-15").toLocaleDateString("pl-PL",{month:"long",year:"numeric"});
      const addPromo=()=>{const n=newName.trim();if(!n)return;upd(l=>[...l,{id:uid("p"),name:n,months:{[curYM]:[]}}]);setNewName("");setAdding(false);};
      const renamePromo=p=>{const n=window.prompt("Nazwa promocji:",p.name);if(n&&n.trim())updP(p.id,x=>({...x,name:n.trim()}));};
      const delPromo=p=>{if(window.confirm("Usunąć promocję „"+p.name+"” razem ze wszystkimi miesiącami i zadaniami? Tego nie da się cofnąć."))upd(l=>l.filter(x=>x.id!==p.id));};
      const addMonth=p=>{const ks=Object.keys(p.months||{}).sort();const next=ks.length?ymAdd(ks[ks.length-1],1):curYM;updP(p.id,x=>({...x,months:{...(x.months||{}),[next]:[]}}));setOpenM(o=>({...o,[p.id+"|"+next]:true}));};
      const delMonth=(p,ym)=>{if(window.confirm("Usunąć miesiąc "+monthName(ym)+" z promocji „"+p.name+"” razem z zadaniami?"))updP(p.id,x=>{const m={...(x.months||{})};delete m[ym];return {...x,months:m};});};
      const addQuest=(p,ym)=>{const k=p.id+"|"+ym,t=(qText[k]||"").trim();if(!t)return;updM(p.id,ym,l=>[...l,{id:uid("q"),text:t,done:null}]);setQText(o=>({...o,[k]:""}));};
      // kopiuje zadania miesiąca na kolejny miesiąc (bez odhaczeń); jeśli kolejny miesiąc już ma zadania, dopisuje tylko te, których tam jeszcze nie ma
      const copyNext=(p,ym)=>{
        const src=(p.months||{})[ym]||[],next=ymAdd(ym,1),have=(p.months||{})[next]||[];
        const add=src.filter(q=>!have.some(h=>h.text===q.text));
        if(!add.length)return;
        if(have.length&&!window.confirm("W miesiącu "+monthName(next)+" są już zadania. Dopisać brakujące ("+add.length+")?"))return;
        updM(p.id,next,l=>[...l,...add.map(q=>({id:uid("q"),text:q.text,done:null}))]);
        setOpenM(o=>({...o,[p.id+"|"+next]:true}));
      };
      const toggleQ=(p,ym,qid)=>updM(p.id,ym,l=>l.map(q=>q.id===qid?{...q,done:q.done?null:today}:q));
      const editQ=(p,ym,q)=>{const t=window.prompt("Treść zadania:",q.text);if(t&&t.trim())updM(p.id,ym,l=>l.map(x=>x.id===q.id?{...x,text:t.trim()}:x));};
      const delQ=(p,ym,qid)=>updM(p.id,ym,l=>l.filter(q=>q.id!==qid));
      const cnt=l=>({n:l.filter(q=>q.done).length,total:l.length});
      const inp={width:"100%",padding:"9px 11px",border:"1.5px solid "+borderC,borderRadius:10,fontSize:14,outline:"none",background:dk?"#111826":"#FAFCFD",color:textC,fontFamily:"inherit",boxSizing:"border-box"};
      const small={flexShrink:0,width:30,height:30,border:"none",borderRadius:8,background:dk?"#1E2F4A":"#F0F4FA",color:subC,fontSize:13,cursor:"pointer",fontFamily:"inherit"};
      const btn=on=>({flexShrink:0,padding:"0 16px",border:"none",borderRadius:10,background:on?BLUE:(dk?"#22304B":"#D9E2F0"),color:"#fff",fontWeight:700,fontSize:14,cursor:on?"pointer":"default",fontFamily:"inherit"});
      return <div>
        {promos.length===0&&!adding&&<div style={{background:bg,border:"1px solid "+borderC,borderRadius:16,padding:"22px 16px",textAlign:"center",fontSize:14,color:subC,marginBottom:12}}>Nie ma jeszcze żadnej promocji. Dodaj pierwszą poniżej.</div>}
        {promos.map(p=>{
          const months=Object.keys(p.months||{}).sort().reverse();
          const all=months.reduce((a,m)=>{const c=cnt(p.months[m]);return {n:a.n+c.n,total:a.total+c.total};},{n:0,total:0});
          const pOpen=openP[p.id]!==false;
          const pDone=all.total>0&&all.n===all.total;
          return <div key={p.id} style={{background:bg,border:"1px solid "+borderC,borderRadius:16,padding:"12px 14px",marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <button onClick={()=>setOpenP(o=>({...o,[p.id]:!pOpen}))} aria-expanded={pOpen} style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:8,border:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit",textAlign:"left",padding:"4px 0"}}>
                <span style={{color:subC,fontSize:13}}>{pOpen?"▾":"▸"}</span>
                <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:16,color:pDone?GREEN:textC,overflowWrap:"anywhere"}}>{p.name}</span>
              </button>
              <span style={{fontSize:13,fontWeight:700,color:pDone?GREEN:subC,flexShrink:0}}>{pDone?"✓ ":""}{all.n}/{all.total}</span>
              <button onClick={()=>renamePromo(p)} aria-label="Zmień nazwę promocji" style={small}>✏️</button>
              <button onClick={()=>delPromo(p)} aria-label="Usuń promocję" style={{...small,color:"#E05C5C"}}>🗑</button>
            </div>
            <div style={{height:6,borderRadius:3,background:dk?"#22304B":"#EAEFF6",margin:"6px 0 4px"}}><div style={{height:"100%",width:(all.total?all.n/all.total*100:0)+"%",background:pDone?GREEN:BLUE,borderRadius:3,transition:"width .25s"}}/></div>
            {pOpen&&<>
              {months.length===0&&<div style={{fontSize:13,color:subC,padding:"10px 0"}}>Brak miesięcy. Dodaj pierwszy poniżej.</div>}
              {months.map(ym=>{
                const list=p.months[ym]||[],c=cnt(list),mDone=c.total>0&&c.n===c.total,k=p.id+"|"+ym;
                const mOpen=openM[k]!==undefined?openM[k]:!mDone;
                return <div key={ym} style={{borderTop:"1px solid "+borderC,marginTop:8,paddingTop:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <button onClick={()=>setOpenM(o=>({...o,[k]:!mOpen}))} aria-expanded={mOpen} style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:8,border:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit",textAlign:"left",padding:"4px 0"}}>
                      <span style={{color:subC,fontSize:12}}>{mOpen?"▾":"▸"}</span>
                      <span style={{fontSize:14,fontWeight:700,color:mDone?GREEN:textC,textTransform:"capitalize"}}>{monthName(ym)}</span>
                      {ym===curYM&&<span style={{fontSize:11,fontWeight:700,color:BLUE,background:dk?"#1E2F4A":"#E1E9F5",borderRadius:6,padding:"1px 6px"}}>teraz</span>}
                    </button>
                    <span style={{fontSize:13,fontWeight:600,color:mDone?GREEN:subC,flexShrink:0}}>{mDone?"✓ ":""}{c.n}/{c.total}</span>
                    <button onClick={()=>delMonth(p,ym)} aria-label="Usuń miesiąc" style={{...small,width:26,height:26,fontSize:12,color:"#E05C5C"}}>✕</button>
                  </div>
                  {mOpen&&<div>
                    {list.length===0&&<div style={{fontSize:13,color:subC,padding:"8px 0 4px"}}>Brak zadań w tym miesiącu.</div>}
                    {list.map((q,i)=><div key={q.id} style={{display:"flex",alignItems:"flex-start",gap:6,borderTop:i?"1px solid "+borderC:"none"}}>
                      <button onClick={()=>toggleQ(p,ym,q.id)} role="checkbox" aria-checked={!!q.done} style={{flex:1,minWidth:0,display:"flex",alignItems:"flex-start",gap:12,textAlign:"left",padding:"10px 0",border:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit"}}>
                        <span style={{flexShrink:0,width:24,height:24,borderRadius:7,border:"2px solid "+(q.done?GREEN:(dk?"#4A5E7C":"#B9C7DA")),background:q.done?GREEN:"transparent",color:"#fff",fontSize:14,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",marginTop:1}}>{q.done?"✓":""}</span>
                        <span style={{flex:1,minWidth:0}}>
                          <span style={{display:"block",fontSize:14.5,lineHeight:1.4,color:q.done?subC:textC,textDecoration:q.done?"line-through":"none",overflowWrap:"anywhere"}}>{q.text}</span>
                          {q.done&&<span style={{display:"block",fontSize:11,color:subC,marginTop:2}}>zrobione {cpmDate(q.done)}</span>}
                        </span>
                      </button>
                      <button onClick={()=>editQ(p,ym,q)} aria-label="Edytuj zadanie" style={{...small,width:26,height:26,marginTop:8,fontSize:12}}>✏️</button>
                      <button onClick={()=>delQ(p,ym,q.id)} aria-label="Usuń zadanie" style={{...small,width:26,height:26,marginTop:8,fontSize:12,color:"#E05C5C"}}>✕</button>
                    </div>)}
                    <div style={{display:"flex",gap:8,marginTop:6}}>
                      <input value={qText[k]||""} onChange={e=>setQText(o=>({...o,[k]:e.target.value}))} onKeyDown={e=>{if(e.key==="Enter")addQuest(p,ym);}} placeholder="+ Nowe zadanie…" style={inp} aria-label="Nowe zadanie"/>
                      <button onClick={()=>addQuest(p,ym)} disabled={!(qText[k]||"").trim()} style={btn(!!(qText[k]||"").trim())}>Dodaj</button>
                    </div>
                    {list.length>0&&<div style={{marginTop:8}}>
                      <button onClick={()=>copyNext(p,ym)} style={{background:"transparent",border:"none",color:BLUE,fontSize:13,fontWeight:600,cursor:"pointer",padding:"4px 0",fontFamily:"inherit"}}>📋 Skopiuj zadania na {monthName(ymAdd(ym,1))}</button>
                    </div>}
                  </div>}
                </div>;
              })}
              <div style={{marginTop:10}}>
                <button onClick={()=>addMonth(p)} style={{background:"transparent",border:"1.5px dashed "+borderC,borderRadius:10,color:subC,fontSize:13,fontWeight:600,cursor:"pointer",padding:"8px 14px",fontFamily:"inherit"}}>+ Miesiąc</button>
              </div>
            </>}
          </div>;
        })}
        {adding
          ?<div style={{display:"flex",gap:8,marginBottom:12}}>
            <input autoFocus value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")addPromo();if(e.key==="Escape"){setAdding(false);setNewName("");}}} placeholder="Nazwa promocji (np. bank + nazwa)…" style={inp} aria-label="Nazwa nowej promocji"/>
            <button onClick={addPromo} disabled={!newName.trim()} style={btn(!!newName.trim())}>Dodaj</button>
            <button onClick={()=>{setAdding(false);setNewName("");}} style={{...small,width:38,height:"auto"}} aria-label="Anuluj">✕</button>
          </div>
          :<button onClick={()=>setAdding(true)} style={{width:"100%",padding:"12px",border:"none",borderRadius:12,background:BLUE,color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>+ Promocja</button>}
      </div>;
    }
