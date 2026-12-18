    // ── RENTALS ───────────────────────────────────────────────────────────────
    // E-mail wpisany w formularzu wypożyczenia trafia do KARTY PACJENTA (jedno miejsce prawdy); w samym wypożyczeniu go nie przechowujemy.
    // Dopisuje adres do listy e-maili pacjenta, jeśli go jeszcze tam nie ma.
    // Kiedy odnawialne wypożyczenie najszybciej może wrócić na magazyn: planowany odbiór, a gdy go nie ma, koniec bieżącego okresu (następny termin cyklu).
    // Zwraca {date,planned} albo {date:null}. Służy do sortowania listy Odn. i do podpisu na karcie.
    const renewableEnd=(r,today)=>{
      if(r.plannedReturn)return {date:r.plannedReturn,planned:true};
      const n=nextCycleEnd(r,today);
      return {date:n&&n.date?n.date:null,planned:false};
    };
    function rentalEmailToPatient(setPatients,patientId,patientName,email) {
      const em=String(email==null?"":email).trim();
      if(!em||!setPatients)return;
      setPatients(ps=>(ps||[]).map(p=>{
        if(!((patientId&&p.id===patientId)||(!patientId&&p.name===patientName)))return p;
        const list=getEmails(p);
        if(list.some(x=>String(x.address).trim().toLowerCase()===em.toLowerCase()))return p;
        const base=list.map((x,i)=>x.id==="legacy"?{...x,id:Date.now()+i}:x);
        const next=[...base,{id:Date.now()+base.length+1,address:em,label:""}];
        return {...p,emails:next,email:next[0].address};
      }));
    }
    const patientFirstEmail=p=>{const l=getEmails(p);return l.length?l[0].address:"";};
    function EmailInp({value,onChange,patient}) {
      const more=Math.max(0,getEmails(patient).length-1);
      return <div>
        <Inp label="E-mail" value={value||""} onChange={onChange} type="email" placeholder="zapisze się w karcie pacjenta"/>
        {!emailOk(value)&&<div style={{fontSize:12,color:"#D9822B",margin:"-8px 0 10px"}}>To nie wygląda na adres e-mail. Sprawdź, czy nie ma literówki.</div>}
        {more>0&&<div style={{fontSize:11,color:"#7A8FA6",margin:"-8px 0 10px"}}>W karcie pacjenta jest jeszcze {more} {more===1?"inny adres":"innych adresów"}.</div>}
      </div>;
    }
    function PaymentForm({rentalId,rentalAmount,amountPaid,patientName,equipment,setRentals,setFinances}) {
      const [amt,setAmt]=useState("");
      const [date,setDate]=useState(todayLocal);
      const add=()=>{
        const v=+amt; if(!v) return;
        const rem=rentalAmount-(amountPaid||0);
        if(v>rem+0.01){alert(`Wpłata (${v} zł) przekracza pozostałą kwotę (${rem} zł)`);return;}
        const np={id:Date.now(),amount:v,date};
        setRentals(rs=>rs.map(x=>{
          if(x.id!==rentalId)return x;
          const newPayments=[...(x.payments||[]),np];
          const newPaid=newPayments.reduce((s,q)=>s+(+q.amount||0),0);
          return {...x,payments:newPayments,amountPaid:newPaid};
        }));
        setFinances(fs=>[{id:Date.now()+Math.random(),sourceId:"payment-"+np.id,date,type:"przychód",category:"Wypożyczalnia",amount:v,description:"Wypożyczenie – "+patientName+" ("+equipment+")"},...fs]);
        setAmt("");
      };
      return <div style={{marginTop:12,display:"flex",flexDirection:"column",gap:8}}>
        <div style={{display:"flex",gap:8}}>
          <input type="number" value={amt} onChange={e=>setAmt(e.target.value)} placeholder="Kwota wpłaty..." style={{flex:1,padding:"10px 14px",border:"1.5px solid #D9E2F0",borderRadius:12,fontSize:14,outline:"none",background:"#FAFCFD",fontFamily:"inherit"}}/>
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{flex:1,padding:"10px 14px",border:"1.5px solid #D9E2F0",borderRadius:12,fontSize:14,outline:"none",background:"#FAFCFD",fontFamily:"inherit"}}/>
        </div>
        <button onClick={add} style={{background:"#3E6FB0",color:"#fff",border:"none",borderRadius:12,padding:10,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Dodaj wpłatę</button>
      </div>;
    }

    // Ustawienia szyny CPM (udo / podudzie, cm) przy wypożyczeniu: szybki zapis na miejscu, wpis trafia do historii pacjenta
    function RentalCpmCard({r,rentals,patients,setRentals}) {
      const demo=useDemo();
      const [edit,setEdit]=useState(false);
      const [val,setVal]=useState(null);
      const saved=cpmHas(r.cpm)?r.cpm:null;
      if(!saved&&!cpmApplies(r.equipment))return null;
      const pt=(patients||[]).find(p=>p.id===r.patientId)||(patients||[]).find(p=>p.name===r.patientName)||{id:r.patientId,name:r.patientName};
      const start=()=>{setVal(saved?{brand:saved.brand,thigh:String(cpmInt(saved.thigh)||""),shank:String(cpmInt(saved.shank)||"")}:{});setEdit(true);};
      const save=()=>{
        const packed=cpmPack(val,r.equipment);
        if(packed&&!packed.brand){alert("Wybierz markę szyny (Artromot lub Kinetec) albo wyczyść pola udo i podudzie.");return;}
        setRentals(rs=>rs.map(x=>x.id===r.id?{...x,cpm:packed}:x));
        setEdit(false);
      };
      return <Card style={{marginBottom:10}}>
        <SectionLabel>🦿 Ustawienia szyny</SectionLabel>
        {!edit
          ? (saved
              ? <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                  <div style={{fontWeight:600}}>{saved.brand||cpmBrandOf(r.equipment)||"Marka nie podana"} · {cpmText({thigh:cpmInt(saved.thigh),shank:cpmInt(saved.shank)},demo)}</div>
                  <Btn small variant="secondary" onClick={start}>Zmień</Btn>
                </div>
              : <button onClick={start} style={{width:"100%",padding:"10px",borderRadius:10,border:"1.5px dashed #D9E2F0",background:"none",color:"#7C6AF4",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>+ Dodaj ustawienia (udo / podudzie)</button>)
          : <>
              <CpmFields value={val} onChange={setVal} autoBrand={cpmBrandOf(r.equipment)} entries={cpmEntries(pt,rentals,r.id)}/>
              <div style={{display:"flex",gap:8}}>
                <Btn style={{flex:1,justifyContent:"center"}} onClick={save}>Zapisz</Btn>
                <Btn variant="secondary" style={{flex:1,justifyContent:"center"}} onClick={()=>setEdit(false)}>Anuluj</Btn>
              </div>
            </>}
      </Card>;
    }

    function HistoryFill({r,setRentals,setFinances}) {
      const cm=todayLocal().slice(0,7);
      // Generate all months from startDate month to current month
      const months=[];
      const [sy,sm]=r.startDate.split("-").map(Number);
      const [cy,cmn]=cm.split("-").map(Number);
      const startDay=r.startDate.split("-")[2]; // e.g. "08"
      let y=sy,m=sm;
      while((y<cy||(y===cy&&m<=cmn))&&months.length<600){
        const mStr=y+"-"+String(m).padStart(2,"0");
        // paidDate = same day as startDate but capped to last day of that month
        const lastDay=new Date(y,m,0).getDate();
        const day=Math.min(+startDay,lastDay);
        const paidDate=mStr+"-"+String(day).padStart(2,"0");
        months.push({month:mStr,dueDate:paidDate,paidDate});
        m++;if(m>12){m=1;y++;}
      }
      const [checked,setChecked]=useState(()=>Object.fromEntries(months.map(x=>[x.month,true])));
      const [amounts,setAmounts]=useState(()=>Object.fromEntries(months.map(x=>[x.month,String(r.amount||"")])));
      const [bulkAmt,setBulkAmt]=useState(String(r.amount||""));
      const allChecked=months.every(x=>checked[x.month]);
      return <div>
        <div style={{background:"#FFF8E6",border:"1.5px solid #F4A26140",borderRadius:14,padding:14,marginBottom:14}}>
          <div style={{fontWeight:700,fontSize:14,marginBottom:4}}>📋 Uzupełnij historię płatności</div>
          <div style={{fontSize:13,color:"#7A8FA6",lineHeight:1.5}}>To wypożyczenie trwa od {r.startDate}. Zaznacz które miesiące zostały opłacone i podaj kwoty, następnie zatwierdź.</div>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:14,alignItems:"center"}}>
          <input type="number" value={bulkAmt} onChange={e=>{setBulkAmt(e.target.value);setAmounts(a=>Object.fromEntries(Object.keys(a).map(k=>[k,e.target.value])));}} placeholder="Kwota dla wszystkich..." style={{flex:1,padding:"10px 14px",border:"1.5px solid #D9E2F0",borderRadius:12,fontSize:14,outline:"none",background:"#FAFCFD",fontFamily:"inherit"}}/>
          <button onClick={()=>setChecked(c=>Object.fromEntries(Object.keys(c).map(k=>[k,!allChecked])))} style={{padding:"10px 14px",borderRadius:12,border:"1.5px solid #D9E2F0",background:allChecked?"#3E6FB0":"#fff",color:allChecked?"#fff":"#7A8FA6",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>{allChecked?"✓ Wszystkie":"Zaznacz wszystkie"}</button>
        </div>
        <div style={{borderRadius:12,border:"1.5px solid #D9E2F0",overflow:"hidden",marginBottom:14}}>
          {months.map((x,i)=>{
            const label=new Date(x.month+"-15").toLocaleDateString("pl-PL",{month:"long",year:"numeric"});
            return <div key={x.month} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderBottom:i<months.length-1?"1px solid #EFF3FA":"none",background:checked[x.month]?"#F6FFF9":"#FAFCFD"}}>
              <button onClick={()=>setChecked(c=>({...c,[x.month]:!c[x.month]}))} style={{width:22,height:22,borderRadius:6,border:`2px solid ${checked[x.month]?"#3DAA72":"#D9E2F0"}`,background:checked[x.month]?"#3DAA72":"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,padding:0}}>
                {checked[x.month]&&<span style={{color:"#fff",fontSize:13,lineHeight:1}}>✓</span>}
              </button>
              <div style={{flex:1,fontSize:14,fontWeight:checked[x.month]?600:400,color:checked[x.month]?"#1C2B3A":"#7A8FA6",textTransform:"capitalize"}}>{label}<div style={{fontSize:11,color:"#7A8FA6",fontWeight:400}}>{x.paidDate}</div></div>
              <input type="number" value={amounts[x.month]||""} onChange={e=>setAmounts(a=>({...a,[x.month]:e.target.value}))} disabled={!checked[x.month]} style={{width:80,padding:"7px 10px",border:"1.5px solid #D9E2F0",borderRadius:10,fontSize:13,outline:"none",background:checked[x.month]?"#FAFCFD":"#EFF3FA",fontFamily:"inherit",textAlign:"right",color:checked[x.month]?"#1C2B3A":"#7A8FA6"}}/>
              <span style={{fontSize:13,color:"#7A8FA6"}}>zł</span>
            </div>;
          })}
        </div>
        <Btn style={{width:"100%",justifyContent:"center"}} onClick={()=>{
          const newCycles=months.map(x=>({month:x.month,dueDate:x.dueDate,amount:+(amounts[x.month]||0),paid:!!checked[x.month],paidDate:checked[x.month]?x.paidDate:null}));
          setRentals(rs=>rs.map(rr=>rr.id===r.id?{...rr,cycles:newCycles}:rr));
          const newFinances=months.filter(x=>checked[x.month]&&+(amounts[x.month]||0)>0).map(x=>{
            const label=new Date(x.month+"-15").toLocaleDateString("pl-PL",{month:"long",year:"numeric"});
            return {id:Date.now()+Math.random(),sourceId:"cycle-"+r.id+"-"+x.dueDate,date:x.paidDate,type:"przychód",category:"Wypożyczalnia",amount:+(amounts[x.month]||0),description:"Wypożyczenie – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+") "+label};
          });
          if(newFinances.length)setFinances(fs=>[...newFinances,...fs]);
        }}>✓ Zatwierdź historię ({months.filter(x=>checked[x.month]).length} mies.)</Btn>
      </div>;
    }

    function CycleRow({r,cycle,setRentals,setFinances}) {
      const demo=useDemo();
      const key=cycle.dueDate||cycle.month;
      const [amt,setAmt]=useState(String(cycle.amount||""));
      const [payDate,setPayDate]=useState(todayLocal);
      const [editDate,setEditDate]=useState(false);
      const [newDate,setNewDate]=useState("");
      const [editAmt,setEditAmt]=useState(false);
      const [paidAmtDraft,setPaidAmtDraft]=useState(String(cycle.amount||""));
      const [paidDateDraft,setPaidDateDraft]=useState(cycle.paidDate||todayLocal());
      const [confirmDel,setConfirmDel]=useState(false);
      const dueDt=cycle.dueDate||cycle.month+"-15";
      const label=new Date(dueDt+"T12:00:00").toLocaleDateString("pl-PL",{day:"numeric",month:"long",year:"numeric"});
      const periodEndDt=addDays(dueDt,30);
      const sameYear=dueDt.slice(0,4)===periodEndDt.slice(0,4);
      const fmtPeriodD=(d,withYear)=>new Date(d+"T12:00:00").toLocaleDateString("pl-PL",{day:"numeric",month:"long",...(withYear?{year:"numeric"}:{})});
      const rangeLabel=fmtPeriodD(dueDt,!sameYear)+" – "+fmtPeriodD(periodEndDt,true);
      const periodCaption=<div style={{fontSize:10,color:"#7A8FA6",fontWeight:700,textTransform:"uppercase",letterSpacing:.4,marginBottom:2}}>Okres rozliczeniowy</div>;
      const sid="cycle-"+r.id+"-"+key;

      const updateCycle=patch=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,cycles:(x.cycles||[]).map(c=>(c.dueDate||c.month)===key?{...c,...patch}:c)}:x));

      const saveDate=()=>{
        if(!newDate||newDate===key){setEditDate(false);return;}
        const conflict=(r.cycles||[]).some(c=>(c.dueDate||c.month)!==key&&!c.cancelled&&(c.dueDate?c.dueDate===newDate:c.month===newDate.slice(0,7)));
        if(conflict){alert("Okres z tą datą już istnieje w tym wypożyczeniu.");return;}
        updateCycle({dueDate:newDate,month:newDate.slice(0,7)});
        if(cycle.paid){
          const newSid="cycle-"+r.id+"-"+newDate;
          setFinances(fs=>fs.map(f=>f.sourceId===sid?{...f,sourceId:newSid}:f));
        }
        setEditDate(false);
      };

      const doDelete=()=>{
        setRentals(rs=>rs.map(x=>x.id===r.id?{...x,cycles:(x.cycles||[]).filter(c=>(c.dueDate||c.month)!==key)}:x));
        setFinances(fs=>fs.filter(f=>f.sourceId!==sid));
        setConfirmDel(false);
      };

      const noteUi=<input value={cycle.note||""} onChange={e=>updateCycle({note:e.target.value})} placeholder="Notatka (opcjonalnie)..." style={{width:"100%",marginTop:6,padding:"7px 10px",border:"1.5px solid #D9E2F0",borderRadius:10,fontSize:12,outline:"none",background:"#FAFCFD",fontFamily:"inherit",boxSizing:"border-box"}}/>;

      const dateEditUi=editDate&&<div style={{display:"flex",gap:6,alignItems:"center",marginTop:6}}>
        <input type="date" autoFocus value={newDate} onChange={e=>setNewDate(e.target.value)} style={{flex:1,padding:"7px 10px",border:"1.5px solid #D9E2F0",borderRadius:10,fontSize:13,outline:"none",background:"#FAFCFD",fontFamily:"inherit"}}/>
        <button onClick={saveDate} style={{background:"#3E6FB0",border:"none",borderRadius:8,padding:"7px 10px",color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>✓</button>
        <button onClick={()=>setEditDate(false)} style={{background:"#EFF3FA",border:"none",borderRadius:8,padding:"7px 10px",color:"#7A8FA6",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>✕</button>
      </div>;

      const smallActions=<div style={{display:"flex",gap:10,marginTop:8}}>
        <button onClick={()=>{setNewDate(dueDt);setEditDate(v=>!v);}} style={{background:"none",border:"none",padding:"8px 6px",fontSize:12,fontWeight:600,color:"#3E6FB0",cursor:"pointer",fontFamily:"inherit"}}>✏️ zmień datę</button>
      </div>;

      const delBtn=<button onClick={()=>setConfirmDel(true)} style={{background:"#FEE2E2",border:"none",borderRadius:8,padding:"8px 11px",fontSize:14,color:"#E05C5C",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center"}}>🗑</button>;

      const confirmDelUi=confirmDel&&<Modal title="Usuń okres" onClose={()=>setConfirmDel(false)}>
        <div style={{fontSize:15,marginBottom:20}}>Na pewno usunąć okres „{rangeLabel}”?{cycle.paid?" Powiązana wpłata w Finansach też zniknie.":""}</div>
        <div style={{display:"flex",gap:10}}>
          <Btn variant="secondary" style={{flex:1,justifyContent:"center"}} onClick={()=>setConfirmDel(false)}>Anuluj</Btn>
          <Btn variant="danger" style={{flex:1,justifyContent:"center"}} onClick={doDelete}>Usuń</Btn>
        </div>
      </Modal>;

      if(cycle.cancelled) return (
        <div style={{padding:"10px 0",borderBottom:"1px solid #EFF3FA",opacity:.5}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{display:"flex",gap:12,alignItems:"center"}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:"#7A8FA6",flexShrink:0}}/>
              <div><div style={{fontWeight:600,fontSize:14,textDecoration:"line-through"}}>{rangeLabel}</div><div style={{fontSize:12,color:"#7A8FA6"}}>Anulowany</div></div>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={()=>updateCycle({cancelled:false})} style={{background:"#EFF3FA",border:"none",borderRadius:8,padding:"8px 12px",fontSize:12,fontWeight:600,color:"#7A8FA6",cursor:"pointer",fontFamily:"inherit"}}>Przywróć</button>
              <button onClick={()=>setConfirmDel(true)} style={{background:"#FEE2E2",border:"none",borderRadius:8,padding:"8px 12px",fontSize:12,fontWeight:600,color:"#E05C5C",cursor:"pointer",fontFamily:"inherit"}}>🗑 Usuń</button>
            </div>
          </div>
          {confirmDelUi}
        </div>
      );
      if(cycle.paid) {
        const toggleDoc=k=>updateCycle({doc:cycle.doc===k?null:k});
        const savePaidAmount=()=>{
          const v=+paidAmtDraft||0;
          const pd=paidDateDraft||todayLocal();
          updateCycle({amount:v,paidDate:pd});
          setFinances(fs=>{
            const exists=fs.some(f=>f.sourceId===sid);
            if(v<=0)return fs.filter(f=>f.sourceId!==sid);
            if(exists)return fs.map(f=>f.sourceId===sid?{...f,amount:v,date:pd}:f);
            return [{id:Date.now()+Math.random(),sourceId:sid,date:pd,type:"przychód",category:"Wypożyczalnia",amount:v,description:"Wypożyczenie – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+") "+label},...fs];
          });
          setEditAmt(false);
        };
        return (
          <div style={{padding:"10px 0",borderBottom:"1px solid #EFF3FA"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{display:"flex",gap:12,alignItems:"center"}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:"#3DAA72",flexShrink:0}}/>
                <div>
                  {periodCaption}
                  <div style={{fontWeight:600,fontSize:14}}>{rangeLabel}</div>
                  {!editAmt
                    ? <div onClick={()=>{setPaidAmtDraft(String(cycle.amount||""));setPaidDateDraft(cycle.paidDate||todayLocal());setEditAmt(true);}} style={{fontSize:12,color:"#7A8FA6",cursor:"pointer"}}>{cycle.amount>0?maskAmt(demo,cycle.amount)+" zł · "+cycle.paidDate:"🏥 NFZ — bez opłaty · "+cycle.paidDate} ✏️</div>
                    : <div style={{display:"flex",gap:6,alignItems:"center",marginTop:2,flexWrap:"wrap"}}>
                        <input type="number" autoFocus value={paidAmtDraft} onChange={e=>setPaidAmtDraft(e.target.value)} style={{width:80,padding:"5px 8px",border:"1.5px solid #D9E2F0",borderRadius:8,fontSize:12,outline:"none",fontFamily:"inherit"}}/>
                        <input type="date" value={paidDateDraft} onChange={e=>setPaidDateDraft(e.target.value)} style={{padding:"5px 8px",border:"1.5px solid #D9E2F0",borderRadius:8,fontSize:12,outline:"none",fontFamily:"inherit"}}/>
                        <button onClick={savePaidAmount} style={{background:"#3E6FB0",border:"none",borderRadius:6,padding:"4px 8px",color:"#fff",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>✓</button>
                      </div>
                  }
                </div>
              </div>
              <div style={{display:"flex",gap:6,alignItems:"center",flexShrink:0}}>
                <button onClick={()=>{updateCycle({paid:false,paidDate:null});setFinances(fs=>fs.filter(f=>f.sourceId!==sid));}} style={{background:"#FEE2E2",border:"none",borderRadius:8,padding:"5px 10px",fontSize:12,fontWeight:600,color:"#E05C5C",cursor:"pointer",fontFamily:"inherit"}}>Anuluj</button>
                {delBtn}
              </div>
            </div>
            <div style={{display:"flex",gap:8}}>
              {[{k:"receipt",l:"🧾 Paragon"},{k:"invoice",l:"📄 Faktura"}].map(opt=>{
                const ac=cycle.doc===opt.k;
                return <button key={opt.k} onClick={()=>toggleDoc(opt.k)} style={{flex:1,padding:"7px 8px",borderRadius:10,fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",border:`1.5px solid ${ac?"#3E6FB0":"#D9E2F0"}`,background:ac?"#E1E9F5":"#fff",color:ac?"#3E6FB0":"#7A8FA6",display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>{ac&&<span style={{fontSize:10}}>✓</span>}{opt.l}</button>;
              })}
            </div>
            {noteUi}
            {dateEditUi}
            {smallActions}
            {confirmDelUi}
          </div>
        );
      }
      return (
        <div style={{padding:"10px 0",borderBottom:"1px solid #EFF3FA"}}>
          <div style={{marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
            <div>
              <div style={{fontSize:10,color:"#E05C5C",fontWeight:700,textTransform:"uppercase",letterSpacing:.4,marginBottom:2}}>⚠️ Okres rozliczeniowy — do opłacenia</div>
              <div style={{fontWeight:600,fontSize:14,color:"#E05C5C"}}>{rangeLabel}</div>
            </div>
            {delBtn}
          </div>
          <div style={{display:"flex",gap:8,marginBottom:6}}>
            <input type="number" value={amt} onChange={e=>setAmt(e.target.value)} placeholder="Kwota..." style={{flex:1,padding:"10px 14px",border:"1.5px solid #D9E2F0",borderRadius:12,fontSize:14,outline:"none",background:"#FAFCFD",fontFamily:"inherit"}}/>
            <input type="date" value={payDate} onChange={e=>setPayDate(e.target.value)} style={{flex:1,padding:"10px 14px",border:"1.5px solid #D9E2F0",borderRadius:12,fontSize:14,outline:"none",background:"#FAFCFD",fontFamily:"inherit"}}/>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{const v=+amt;if(!v)return;const pd=payDate||todayLocal();setRentals(rs=>rs.map(x=>x.id===r.id?{...x,cycles:(x.cycles||[]).map(c=>(c.dueDate||c.month)===key?{...c,amount:v,paid:true,paidDate:pd}:c)}:x));setFinances(fs=>[{id:Date.now()+Math.random(),sourceId:sid,date:pd,type:"przychód",category:"Wypożyczalnia",amount:v,description:"Wypożyczenie – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+") "+label},...fs]);}} style={{flex:1,background:"#3E6FB0",color:"#fff",border:"none",borderRadius:12,padding:"10px 16px",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>✓ Opłać</button>
            <button onClick={()=>{const pd=payDate||todayLocal();setRentals(rs=>rs.map(x=>x.id===r.id?{...x,cycles:(x.cycles||[]).map(c=>(c.dueDate||c.month)===key?{...c,amount:0,paid:true,paidDate:pd}:c)}:x));}} style={{background:"#FFF3E0",border:"none",borderRadius:12,padding:"10px 12px",fontSize:13,fontWeight:600,color:"#F4A261",cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>🏥 NFZ (0 zł)</button>
            <button onClick={()=>updateCycle({cancelled:true})} style={{background:"#FEE2E2",border:"none",borderRadius:12,padding:"10px 14px",fontSize:14,fontWeight:600,color:"#E05C5C",cursor:"pointer",fontFamily:"inherit"}}>Anuluj</button>
          </div>
          {noteUi}
          {dateEditUi}
          {smallActions}
          {confirmDelUi}
        </div>
      );
    }

    function RCard({r,onClick}) {
      const demo=useDemo();
      const mctx=useContext(MachinesCtx);
      const card=r.machineId&&mctx?(mctx.machines||[]).find(m=>m.id===r.machineId):null;
      const today=todayLocal(),dl=pickupDate(r)?dateDiff(today,pickupDate(r)):null,ov=dl!==null&&dl<0;
      const waitDays=r.reserved&&r.reservedAt?dateDiff(r.reservedAt,today):0;
      const startDl=r.reserved&&r.startDate?dateDiff(today,r.startDate):null;
      const unpaid=(r.cycles||[]).filter(c=>!c.paid&&!c.cancelled).length;
      const extDue=(r.extensions||[]).reduce((s,e)=>s+(+e.amountDue||0),0);
      const totalAmount=(+r.amount||0)+extDue;
      const totalPaid=calcRentalPaid(r);

      // Zbierz wszystkie dokumenty (z payments + extensions)
      const allDocs=new Set([
        ...(r.payments||[]).map(p=>p.doc).filter(Boolean),
        ...(r.extensions||[]).map(e=>e.doc).filter(Boolean),
        ...(r.cycles||[]).map(c=>c.doc).filter(Boolean),
        ...(r.transportDoc?[r.transportDoc]:[])
      ]);
      const trC=transportCharge(r),trD=transportDue(r);
      const hasReceipt=allDocs.has("receipt");
      const hasInvoice=allDocs.has("invoice");
      const needsName=r.patientName&&r.address&&r.patientName.trim()===r.address.trim();

      return <Card onClick={onClick}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
          <div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:2,flexWrap:"wrap"}}><div style={{fontWeight:700,fontSize:15}}>{r.equipment||"❓ Do ustalenia"}</div>{card&&card.code&&<Badge color="#7A8FA6">{card.code}</Badge>}{r.renewable&&<Badge color="#7C6AF4">🔄</Badge>}{r.reserved&&<Badge color="#7C6AF4">📋</Badge>}{r.reviewRequested&&<Badge color="#F4A261">⭐ opinia</Badge>}{r.renewable&&r.plannedReturn&&<Badge color="#3DAA72">📅 {r.plannedReturn}</Badge>}{needsName&&<Badge color="#E05C5C">⚠️ brak nazwiska</Badge>}</div><div style={{fontSize:14}}>{demo?"Pacjent":r.patientName}</div></div>
          {r.status==="aktywne"&&(r.reserved?(startDl!==null?<Badge color={startDl<0?"#E05C5C":startDl===0?"#F4A261":"#7C6AF4"}>{startDl<0?Math.abs(startDl)+"d po term.":startDl===0?"Start dziś!":"za "+startDl+"d"}</Badge>:<Badge color="#F4A261">czeka {waitDays}d</Badge>):(r.renewable?<Badge color={unpaid>0?"#E05C5C":"#3DAA72"}>{unpaid>0?unpaid+" nieopłacone":"✓ opłacone"}</Badge>:dl!==null?<Badge color={ov?"#E05C5C":dl<7?"#F4A261":"#3DAA72"}>{ov?Math.abs(dl)+"d po term.":dl===0?"Dziś!":dl+"d"}</Badge>:<Badge color="#7A8FA6">brak terminu</Badge>))}
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:"4px 16px",fontSize:12,color:"#7A8FA6"}}>
          <span>📅 {r.startDate}{r.renewable?" → odnawialne":r.plannedReturn?" → odbiór "+r.plannedReturn:r.endDate?" → "+r.endDate:""}</span>
          {r.renewable&&r.status==="aktywne"&&!r.reserved&&(()=>{const e=renewableEnd(r,today);if(!e.date)return null;const dd=dateDiff(today,e.date);return <span style={{color:dd<=3?"#E05C5C":dd<=7?"#F4A261":"#7A8FA6",fontWeight:dd<=7?600:400}}>⏳ {e.planned?"odbiór":"koniec okresu"} {e.date} ({dd<0?Math.abs(dd)+" d temu":dd===0?"dziś":"za "+dd+" d"})</span>;})()}
          <span>💰 {maskAmt(demo,totalAmount)} zł{r.renewable?"/mies.":""}{trC>0&&<span style={{color:"#F4A261",fontWeight:600}}> + transport {maskAmt(demo,trC)} zł</span>}</span>
          {r.renewable?(unpaid>0?<span style={{color:"#E05C5C",fontWeight:600}}>⚠️ {unpaid} {unpaid===1?"miesiąc":"mies."} do opłacenia{trD>0?" + transport":""}</span>:trD>0?<span style={{color:"#E05C5C",fontWeight:600}}>⚠️ transport do zapłaty: {demo?"****":trD} zł</span>:<span style={{color:"#3DAA72",fontWeight:600}}>✓ wszystko opłacone</span>):(totalAmount-totalPaid+trD)>0?<span style={{color:"#E05C5C",fontWeight:600}}>⚠️ do zapłaty: {demo?"****":totalAmount-totalPaid+trD} zł</span>:<span style={{color:"#3DAA72",fontWeight:600}}>✓ opłacone</span>}
          {!demo&&r.address&&<span>📍 {r.address}</span>}
        </div>
        {(r.notes||hasReceipt||hasInvoice)&&<div style={{marginTop:8,paddingTop:8,borderTop:"1px solid #EFF3FA",display:"flex",flexDirection:"column",gap:4}}>
          {(hasReceipt||hasInvoice)&&<div style={{display:"flex",gap:6}}>
            {hasReceipt&&<span style={{fontSize:11,fontWeight:600,color:"#3E6FB0",background:"#E1E9F5",borderRadius:6,padding:"2px 8px"}}>🧾 Paragon</span>}
            {hasInvoice&&<span style={{fontSize:11,fontWeight:600,color:"#7C6AF4",background:"#F0EEFF",borderRadius:6,padding:"2px 8px"}}>📄 Faktura</span>}
          </div>}
          {r.notes&&<div style={{fontSize:12,color:"#7A8FA6",lineHeight:1.4,whiteSpace:"pre-wrap"}}>📝 {maskText(demo,r.notes)}</div>}
        </div>}
      </Card>;
    }

    function Rentals({rentals,setRentals,finances,setFinances,patients,setPatients,nfzCases,setNfzCases,allClients,initialDetail,onDetailClosed,backLabel,initialAddDate,onAddDateHandled,rentalsView,setRentalsView,stock,setStock,settings}) {
      const dk=useContext(DarkCtx);
      const demo=useDemo();
      const mctx=useContext(MachinesCtx);
      const machines=(mctx&&mctx.machines)||[];
      const view=rentalsView||"aktywne",setView=setRentalsView;
      const [showAdd,setShowAdd]=useState(false);
      const [showEdit,setShowEdit]=useState(false);
      const [detail,setDetail]=useState(null);
      const [showExtend,setShowExtend]=useState(false);
      const [extForm,setExtForm]=useState({newEndDate:"",endTime:"10:00",amountDue:"",amountPaid:"",payDate:"",notes:"",editId:null});
      const [form,setForm]=useState(emptyRental);
      useEffect(()=>{
        if(!initialAddDate)return;
        setForm({...emptyRental(),startDate:initialAddDate});
        setShowAdd(true);
        if(onAddDateHandled)onAddDateHandled();
      },[initialAddDate]);
      const [ef,setEf]=useState(null);
      const [confirmDel,setConfirmDel]=useState(false);
      const [closeDate,setCloseDate]=useState("");
      const [closeSet,setCloseSet]=useState(false);   // true, gdy użytkownik sam ruszył datę (wtedy pole może być też puste); inaczej pole pokazuje podpowiedź
      const [toast,setToast]=useState(null);
      const [zakSubView,setZakSubView]=useState("wszystkie");
      const [showImport,setShowImport]=useState(false);
      const [csvRows,setCsvRows]=useState([]);
      const [csvError,setCsvError]=useState("");
      const [contactSyncPending,setContactSyncPending]=useState(null);
      const [showAddCycle,setShowAddCycle]=useState(false);
      const [addCycleForm,setAddCycleForm]=useState({date:"",amount:"",paid:false,payDate:"",note:""});
      const [transportPayDate,setTransportPayDate]=useState(todayLocal);
      const importRef=useRef(null);
      const activeEq=getActiveEquipmentNames(stock);
      const eqSub=name=>{
        const sw=(stock&&stock.seatWidth&&stock.seatWidth[name])||"";
        const tw=(stock&&stock.totalWidth&&stock.totalWidth[name])||"";
        if(!sw&&!tw)return "";
        return (sw?`siedzisko ${sw} cm`:"")+(sw&&tw?" · ":"")+(tw?`całk. ${tw} cm`:"");
      };

      const effectiveDetail = detail !== null ? detail : (initialDetail ?? null);
      useEffect(()=>{setCloseDate("");setCloseSet(false);},[effectiveDetail]);   // data zwrotu z jednego wypożyczenia nie przechodzi na następne
      const close=()=>{setDetail(null);if(onDetailClosed)onDetailClosed();};

      const cnt={aktywne:rentals.filter(r=>r.status==="aktywne"&&!r.renewable&&!r.reserved).length,odnawialne:rentals.filter(r=>r.status==="aktywne"&&r.renewable&&!r.reserved).length,oczekujace:rentals.filter(r=>r.status==="aktywne"&&r.reserved).length,zakończone:rentals.filter(r=>r.status==="zakończone").length};
      const cntZakOkres=rentals.filter(r=>r.status==="zakończone"&&!r.renewable).length;
      const cntZakCykl=rentals.filter(r=>r.status==="zakończone"&&r.renewable).length;
      const zakBase=rentals.filter(r=>r.status==="zakończone");
      const zakFiltered=zakSubView==="cykliczne"?zakBase.filter(r=>r.renewable):zakSubView==="okresowe"?zakBase.filter(r=>!r.renewable):zakBase;
      const filt=view==="aktywne"?rentals.filter(r=>r.status==="aktywne"&&!r.renewable&&!r.reserved).sort((a,b)=>(pickupDate(a)||"9999-99-99").localeCompare(pickupDate(b)||"9999-99-99"))
      :view==="odnawialne"?rentals.filter(r=>r.status==="aktywne"&&r.renewable&&!r.reserved).map(r=>({r,e:renewableEnd(r,todayLocal()).date||"9999-99-99"})).sort((a,b)=>a.e.localeCompare(b.e)||String(a.r.patientName||"").localeCompare(String(b.r.patientName||""),"pl")).map(x=>x.r)
      :view==="oczekujace"?rentals.filter(r=>r.status==="aktywne"&&r.reserved).sort((a,b)=>(a.startDate||"9999").localeCompare(b.startDate||"9999"))
      :zakFiltered.slice().sort((a,b)=>(b.endDate||b.startDate||"").localeCompare(a.endDate||a.startDate||""));

      if(effectiveDetail!==null) {
        const r=rentals.find(x=>x.id===effectiveDetail);
        if(!r){setDetail(null);return null;}
        const today=todayLocal(),dl=pickupDate(r)?dateDiff(today,pickupDate(r)):null,ov=dl!==null&&dl<0;
        const maps=r.address?`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.address)}`:null;
        return <>
          <div>
            <button onClick={close} style={{background:"none",border:"none",display:"flex",alignItems:"center",gap:6,color:"#3E6FB0",fontWeight:600,cursor:"pointer",padding:"20px 20px 0",fontFamily:"inherit",fontSize:14}}><Ico d={I.back} s={18} c="#3E6FB0"/> {backLabel||"Wypożyczalnia"}</button>
            <div style={{padding:"16px 20px 0"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
                <div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800}}>{r.equipment||"❓ Do ustalenia"}</div>
                  {(()=>{const rc=r.machineId?machines.find(m=>m.id===r.machineId):null;return rc?<div style={{fontSize:13,color:"#7A8FA6",marginBottom:6}}>Sztuka: <b>{rc.code||"(bez kodu)"}</b>{rc.serialNo?" · nr fabryczny "+rc.serialNo:""}</div>:null;})()}
                  {r.renewable?<Badge color="#7C6AF4">🔄 Odnawialne miesięcznie</Badge>:dl!==null&&<Badge color={ov?"#E05C5C":dl<7?"#F4A261":"#3DAA72"}>{ov?Math.abs(dl)+"d po terminie":dl===0?"Termin dziś!":dl+" dni"}</Badge>}
                </div>
                <div style={{display:"flex",gap:6}}>
                  <Btn small variant="secondary" onClick={()=>{setEf({...r,amount:String(r.amount),amountPaid:String(calcRentalPaid(r)),email:patientFirstEmail((patients||[]).find(p=>p.id===r.patientId)||(patients||[]).find(p=>p.name===r.patientName))});setShowEdit(true);}}>✏️ Edytuj</Btn>
                </div>
              </div>

              <Card style={{marginBottom:10}}>
                <SectionLabel>Pacjent</SectionLabel>
                <div style={{fontWeight:700,fontSize:16,marginBottom:12}}>{demo?"Pacjent":r.patientName}</div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:r.address?10:0}}>
                  <div style={{fontSize:14,color:"#7A8FA6"}}>{maskPhone(demo,r.phone)}</div>
                  {r.phone&&!demo&&<div style={{display:"flex",gap:6}}>
                    <a href={`tel:${r.phone.replace(/\s/g,"")}`} style={{textDecoration:"none"}}><Btn small variant="secondary"><Ico d={I.ph} s={15} c="#3E6FB0"/> Zadzwoń</Btn></a>
                    <a href={`sms:${r.phone.replace(/\s/g,"")}`} style={{textDecoration:"none"}}><Btn small variant="secondary"><Ico d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" s={15} c="#3E6FB0"/> SMS</Btn></a>
                  </div>}
                </div>
                {r.address&&<div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{fontSize:14,color:"#7A8FA6",flex:1,paddingRight:8}}>{maskAddr(demo,r.address)}</div>
                  {maps&&!demo&&<a href={maps} target="_blank" rel="noreferrer" style={{textDecoration:"none",flexShrink:0}}><Btn small variant="secondary">🗺️ Trasa</Btn></a>}
                </div>}
              </Card>

              <RentalCpmCard r={r} rentals={rentals} patients={patients} setRentals={setRentals}/>

              <Card style={{marginBottom:10}}>
                <SectionLabel>Wypożyczenie</SectionLabel>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
                  <div><div style={{fontSize:11,color:"#7A8FA6",marginBottom:3}}>Data od</div><div style={{fontWeight:600}}>{r.startDate}</div></div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                    <div><div style={{fontSize:11,color:"#7A8FA6",marginBottom:3}}>{r.renewable?(r.status==="zakończone"?"Data zakończenia":"Odbiór"):r.plannedReturn?"Odbiór":"Data do (odbiór)"}</div><div style={{fontWeight:600}}>{(r.renewable?(r.status==="zakończone"?r.endDate:r.plannedReturn):pickupDate(r))||"—"}</div>{!r.renewable&&pickupDate(r)&&r.status==="aktywne"&&<div style={{fontSize:11,color:"#7A8FA6",marginTop:1}}>{(r.plannedReturn?r.plannedReturnAllDay!==false:(r.endAllDay||r.allDay))?"cały dzień":((t,u)=>t?t+(u?"–"+u:""):"")(r.plannedReturn?r.plannedReturnTime:r.endTime,r.plannedReturn?r.plannedReturnUntil:r.endUntil)}</div>}{!r.renewable&&r.plannedReturn&&r.endDate&&<div style={{fontSize:11,color:"#7A8FA6",marginTop:1}}>koniec wypożyczenia: {r.endDate}</div>}</div>
                    {r.status==="aktywne"&&!r.renewable&&r.endDate&&<button onClick={()=>{setExtForm({newEndDate:"",endTime:"10:00",amountDue:"",amountPaid:"",payDate:"",notes:"",editId:null});setShowExtend(true);}} style={{background:"#E1E9F5",border:"none",borderRadius:8,padding:"5px 10px",fontSize:12,fontWeight:600,color:"#3E6FB0",cursor:"pointer",fontFamily:"inherit"}}>+ Przedłuż</button>}
                  </div>
                  <div><div style={{fontSize:11,color:"#7A8FA6",marginBottom:3}}>Typ</div><div style={{fontWeight:600}}>{r.renewable?"Odnawialne":"Jednorazowe"}</div></div>
                  {r.transport>0&&<div><div style={{fontSize:11,color:"#7A8FA6",marginBottom:3}}>Transport</div><div style={{fontWeight:600,color:"#F4A261"}}>{demo?"****":r.transport+" zł"}</div></div>}
                </div>
                {r.transport>0&&<div style={{marginBottom:12,paddingBottom:12,borderBottom:"1px solid #D9E2F0"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                    <div style={{fontSize:13,color:"#7A8FA6"}}>{r.transportPaid?"Transport opłacony "+r.transportPaidDate+(demo?"":" ("+r.transport+" zł)"):transportCharge(r)===0?"Transport wliczony w kwotę (wypożyczenie sprzed 9.11.2026)":"Transport jeszcze nieopłacony"}</div>
                    {transportCharge(r)===0?null:r.transportPaid
                      ? <button onClick={()=>{setRentals(rs=>rs.map(x=>x.id===r.id?{...x,transportPaid:false,transportPaidDate:null}:x));setFinances(fs=>fs.filter(f=>f.sourceId!=="transport-"+r.id));}} style={{background:"#FEE2E2",border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:600,color:"#E05C5C",cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>Anuluj</button>
                      : <button onClick={()=>{const pd=transportPayDate||todayLocal();setRentals(rs=>rs.map(x=>x.id===r.id?{...x,transportPaid:true,transportPaidDate:pd}:x));setFinances(fs=>[{id:Date.now()+Math.random(),sourceId:"transport-"+r.id,date:pd,type:"przychód",category:"Wypożyczalnia",amount:+r.transport,description:"Transport – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+")"},...fs]);}} style={{background:"#3E6FB0",color:"#fff",border:"none",borderRadius:8,padding:"6px 14px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>✓ Opłacono</button>
                    }
                  </div>
                  {transportCharge(r)>0&&(()=>{
                    const pd=[...(r.payments||[]),...(r.extensions||[]),...(r.cycles||[])].map(x=>x.doc).filter(Boolean);
                    const lbl={receipt:"🧾 Paragon",invoice:"📄 Faktura"};
                    if(pd.length>0)return <div style={{marginTop:8,fontSize:12,color:"#7A8FA6"}}>Dokument na całość (z wpłaty za wypożyczenie): <b>{[...new Set(pd)].map(k=>lbl[k]).join(" + ")}</b></div>;
                    return <div style={{marginTop:8}}>
                      <div style={{fontSize:11,color:"#7A8FA6",marginBottom:4}}>Dokument na całość (wypożyczenie + transport)</div>
                      <div style={{display:"flex",gap:8}}>{[{k:"receipt",l:"🧾 Paragon"},{k:"invoice",l:"📄 Faktura"}].map(opt=>{const ac=r.transportDoc===opt.k;
                        return <button key={opt.k} onClick={()=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,transportDoc:ac?null:opt.k}:x))} style={{flex:1,padding:"7px 8px",borderRadius:10,fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",border:`1.5px solid ${ac?"#3E6FB0":"#D9E2F0"}`,background:ac?"#E1E9F5":"#fff",color:ac?"#3E6FB0":"#7A8FA6",display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>{ac&&<span style={{fontSize:10}}>✓</span>}{opt.l}</button>;})}</div>
                    </div>;
                  })()}
                  {!r.transportPaid&&transportCharge(r)>0&&<input type="date" value={transportPayDate} onChange={e=>setTransportPayDate(e.target.value)} style={{marginTop:6,width:"100%",padding:"7px 10px",border:"1.5px solid #D9E2F0",borderRadius:10,fontSize:13,outline:"none",background:"#FAFCFD",fontFamily:"inherit",boxSizing:"border-box"}}/>}
                </div>}
                {(r.extensions||[]).length>0&&<div style={{marginBottom:12,paddingBottom:12,borderBottom:"1px solid #D9E2F0"}}>
                  <SectionLabel style={{marginBottom:8}}>Historia przedłużeń</SectionLabel>
                  <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6,paddingBottom:6,borderBottom:"1px solid #EFF3FA"}}>
                    <div style={{width:3,borderRadius:2,background:"#D9E2F0",alignSelf:"stretch",minHeight:32,marginTop:2,flexShrink:0}}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,color:"#7A8FA6"}}>Okres oryginalny</div>
                      <div style={{fontSize:13,fontWeight:600}}>{r.startDate} → {(r.extensions||[])[0]?.prevEndDate||r.endDate} · <span style={{color:"#1C2B3A"}}>{demo?"****":r.amount+" zł"}</span></div>
                    </div>
                  </div>
                  {(r.extensions||[]).map((ext,i)=><div key={ext.id||i} style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6,paddingBottom:6,borderBottom:"1px solid #EFF3FA"}}>
                    <div style={{width:3,borderRadius:2,background:"#3E6FB0",alignSelf:"stretch",minHeight:32,marginTop:2,flexShrink:0}}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,color:"#3E6FB0",fontWeight:600}}>Przedłużenie {i+1}</div>
                      <div style={{fontSize:13}}>{ext.prevEndDate} → {ext.newEndDate}</div>
                      {(ext.amountDue||ext.amount||0)>0&&<div style={{fontSize:12,marginTop:2}}>
                        <span style={{color:"#7A8FA6"}}>Należne: </span><span style={{fontWeight:600}}>{maskAmt(demo,ext.amountDue||ext.amount)} zł</span>
                        {(()=>{
                          const cd=(+r.amount||0)+(r.extensions||[]).slice(0,i+1).reduce((s,e)=>s+(+e.amountDue||+e.amount||0),0);
                          const cov=calcRentalPaid(r)>=cd;
                          return (ext.amountPaid||0)>0
                            ? <><span style={{color:"#3DAA72",marginLeft:8}}>✓ Zapłacono: {maskAmt(demo,ext.amountPaid)} zł</span>{(ext.amountPaid)<(ext.amountDue||ext.amount||0)&&<span style={{color:"#E05C5C",marginLeft:8}}>Pozostało: {maskAmt(demo,(ext.amountDue||ext.amount||0)-ext.amountPaid)} zł</span>}</>
                            : cov
                              ? <span style={{color:"#3DAA72",marginLeft:8}}>✓ pokryte wpłatą</span>
                              : <span style={{color:"#F4A261",marginLeft:8}}>· do zapłaty</span>;
                        })()}
                      </div>}
                      {ext.notes&&<div style={{fontSize:12,color:"#7A8FA6",marginTop:2,fontStyle:"italic",whiteSpace:"pre-wrap"}}>{maskText(demo,ext.notes)}</div>}
                    </div>
                    <div style={{display:"flex",gap:6,flexShrink:0}}>
                      <button onClick={()=>{setExtForm({newEndDate:ext.newEndDate,endTime:ext.endTime||"10:00",amountDue:String(ext.amountDue||ext.amount||""),amountPaid:String(ext.amountPaid||""),payDate:ext.paidDate||"",notes:ext.notes||"",editId:ext.id||i});setShowExtend(true);}} style={{background:"#E1E9F5",border:"none",borderRadius:8,padding:"5px 9px",fontSize:12,fontWeight:600,color:"#3E6FB0",cursor:"pointer",fontFamily:"inherit"}}>✏️</button>
                      <button onClick={()=>{
                        if(!window.confirm("Usunąć przedłużenie "+ext.prevEndDate+" → "+ext.newEndDate+"?"+((ext.amountPaid||0)>0&&!demo?" Wpłata "+ext.amountPaid+" zł zniknie też z Finansów.":""))) return;
                        const prevEnd = i===0 ? (r.extensions||[])[0].prevEndDate : (r.extensions||[])[i-1].newEndDate;
                        const newExts = (r.extensions||[]).filter((_,j)=>j!==i);
                        const newEndDate = newExts.length>0 ? newExts[newExts.length-1].newEndDate : prevEnd;
                        setRentals(rs=>rs.map(x=>x.id===r.id?{...x,endDate:newEndDate,extensions:newExts}:x));
                        if(ext.amount>0||(ext.amountPaid||0)>0){
                          if(ext.id){
                            setFinances(fs=>fs.filter(f=>f.sourceId!=="extend-"+r.id+"-"+ext.id));
                          } else {
                            // Stare przedłużenie bez id — szukamy po opisie i kwocie
                            setFinances(fs=>{
                              const toRemove=fs.findIndex(f=>f.sourceId&&f.sourceId.startsWith("extend-"+r.id+"-")&&f.amount===(ext.amountPaid||ext.amount)&&!newExts.some(e=>e.id&&f.sourceId==="extend-"+r.id+"-"+e.id));
                              return toRemove>=0?fs.filter((_,j)=>j!==toRemove):fs;
                            });
                          }
                        }
                      }} style={{background:"#FEE2E2",border:"none",borderRadius:8,padding:"5px 9px",fontSize:12,fontWeight:600,color:"#E05C5C",cursor:"pointer",fontFamily:"inherit"}}>✕</button>
                    </div>
                  </div>)}
                </div>}
                <div style={{borderTop:"1px solid #D9E2F0",paddingTop:12}}>
                  {r.renewable ? <>
                    <SectionLabel>Cykle miesięczne</SectionLabel>
                    {(r.cycles||[]).length===0&&r.startDate&&r.startDate<todayLocal().slice(0,7)
                      ? <HistoryFill r={r} setRentals={setRentals} setFinances={setFinances}/>
                      : <>
                          {(r.cycles||[]).length===0&&<div style={{fontSize:14,color:"#7A8FA6",textAlign:"center",padding:"12px 0"}}>Brak cykli — dodaj pierwszy okres poniżej</div>}
                          {[...(r.cycles||[])].sort((a,b)=>(b.dueDate||b.month).localeCompare(a.dueDate||a.month)).map(c=><CycleRow key={c.dueDate||c.month} r={r} cycle={c} setRentals={setRentals} setFinances={setFinances}/>)}
                        </>
                    }
                    <button onClick={()=>{
                      const cyc=r.cycles||[];
                      let nextDate=r.startDate;
                      if(cyc.length>0){
                        const last=[...cyc].sort((a,b)=>(b.dueDate||b.month+"-01").localeCompare(a.dueDate||a.month+"-01"))[0];
                        nextDate=nextCycleDueDate(last.dueDate||last.month+"-01");
                      }
                      setAddCycleForm({date:nextDate,amount:String(r.amount||""),paid:false,payDate:todayLocal(),note:""});
                      setShowAddCycle(true);
                    }} style={{marginTop:8,width:"100%",padding:"10px",borderRadius:10,border:"1.5px dashed #D9E2F0",background:"none",color:"#3E6FB0",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{(r.cycles||[]).length>0?"✓ Pacjent przedłuża — dodaj kolejny okres":"+ Dodaj okres"}</button>
                  </> : (()=>{
                    // Łączna należność = oryginał + amountDue ze wszystkich przedłużeń
                    const extDue = (r.extensions||[]).reduce((s,e)=>s+(+e.amountDue||+e.amount||0),0);
                    const totalAmount = (+r.amount||0) + extDue;
                    // Zapłacono = wpłaty z payments + amountPaid z przedłużeń
                    const paymentsPaid = (r.payments||[]).reduce((s,p)=>s+p.amount,0);
                    const extPaid = (r.extensions||[]).reduce((s,e)=>s+(e.amountPaid||0),0);
                    const totalPaid = calcRentalPaid(r);
                    const remaining = totalAmount - totalPaid;

                    // Historia wpłat: normalne wpłaty + przedłużenia które mają amountPaid>0
                    const allPayments = [
                      ...(r.payments||[]).map(p=>({...p,_type:"payment"})),
                      ...(r.extensions||[]).filter(e=>(e.amountPaid||0)>0).map(e=>({
                        id:"ext-"+e.id, amount:e.amountPaid, date:e.paidDate||e.date||r.startDate,
                        doc:e.doc, _type:"extension", _extId:e.id,
                        _label:"Przedłużenie → "+e.newEndDate,
                        _due:e.amountDue||e.amount||0
                      }))
                    ].sort((a,b)=>b.date.localeCompare(a.date));

                    return <>
                      <SectionLabel>Płatność</SectionLabel>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
                        {[{l:"Łącznie",v:demo?"****":(totalAmount+transportCharge(r))+" zł",c:"#1C2B3A"},{l:"Zapłacono",v:demo?"****":(totalPaid+calcTransportPaid(r))+" zł",c:"#3DAA72"},{l:"Pozostało",v:demo?"****":(remaining+transportDue(r))+" zł",c:(remaining+transportDue(r))>0?"#E05C5C":"#3DAA72"}].map((x,i)=>(
                          <div key={i} style={{background:x.c==="#1C2B3A"?"#EFF3FA":x.c+"14",borderRadius:12,padding:"10px 8px",textAlign:"center",border:`1.5px solid ${x.c==="#1C2B3A"?"#D9E2F0":x.c+"30"}`}}>
                            <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color:x.c}}>{x.v}</div>
                            <div style={{fontSize:11,color:"#7A8FA6",marginTop:2}}>{x.l}</div>
                          </div>
                        ))}
                      </div>
                      {transportCharge(r)>0&&<div style={{fontSize:12,color:"#7A8FA6",margin:"-4px 0 12px",textAlign:"center"}}>wypożyczenie {demo?"****":totalAmount} zł + transport {demo?"****":transportCharge(r)} zł</div>}
                      <PaymentForm rentalId={r.id} rentalAmount={totalAmount} amountPaid={totalPaid} patientName={r.patientName} equipment={r.equipment} setRentals={setRentals} setFinances={setFinances}/>
                      {allPayments.length>0&&<div style={{marginTop:14,paddingTop:12,borderTop:"1px solid #D9E2F0"}}>
                        <SectionLabel style={{marginBottom:8}}>Historia wpłat</SectionLabel>
                        {allPayments.map(p=>(
                          <div key={p.id} style={{padding:"10px 0",borderBottom:"1px solid #EFF3FA"}}>
                            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                              <div style={{display:"flex",gap:10,alignItems:"center"}}>
                                <div style={{width:8,height:8,borderRadius:"50%",background:p._type==="extension"?"#7C6AF4":"#3DAA72",flexShrink:0}}/>
                                <div>
                                  <div style={{fontWeight:600,fontSize:14}}>{demo?"****":p.amount+" zł"}{p._label&&<span style={{fontSize:12,color:"#7C6AF4",fontWeight:400,marginLeft:6}}>{p._label}</span>}</div>
                                  <div style={{fontSize:12,color:"#7A8FA6"}}>{p.date}{p._due>0&&p._due!==p.amount&&<span style={{marginLeft:6,color:"#F4A261"}}>należne: {maskAmt(demo,p._due)} zł</span>}</div>
                                </div>
                              </div>
                              <button onClick={()=>{
                                if(!window.confirm("Usunąć wpłatę"+(demo?"":" "+p.amount+" zł")+" z dnia "+p.date+"? Zniknie też z Finansów.")) return;
                                if(p._type==="payment"){
                                  setRentals(rs=>rs.map(x=>{
                                    if(x.id!==r.id)return x;
                                    const newPayments=(x.payments||[]).filter(q=>q.id!==p.id);
                                    const newPaid=newPayments.reduce((s,q)=>s+(+q.amount||0),0);
                                    return {...x,payments:newPayments,amountPaid:newPaid};
                                  }));
                                  setFinances(fs=>fs.filter(f=>f.sourceId!=="payment-"+p.id));
                                } else {
                                  // Usuń wpłatę za przedłużenie — zeruj amountPaid, zachowaj amountDue
                                  setRentals(rs=>rs.map(x=>x.id===r.id?{...x,extensions:(x.extensions||[]).map(e=>e.id===p._extId?{...e,amountPaid:0,paidDate:null,doc:null}:e)}:x));
                                  setFinances(fs=>fs.filter(f=>f.sourceId!=="extend-"+r.id+"-"+p._extId));
                                }
                              }} style={{background:"#FEE2E2",border:"none",borderRadius:8,padding:"5px 10px",fontSize:12,fontWeight:600,color:"#E05C5C",cursor:"pointer",fontFamily:"inherit"}}>Usuń</button>
                            </div>
                            <div style={{display:"flex",gap:8}}>
                              {[{k:"receipt",l:"🧾 Paragon"},{k:"invoice",l:"📄 Faktura"}].map(opt=>{
                                const ac=p.doc===opt.k;
                                const toggle=()=>{
                                  if(p._type==="payment"){
                                    setRentals(rs=>rs.map(x=>x.id===r.id?{...x,payments:(x.payments||[]).map(q=>q.id===p.id?{...q,doc:ac?null:opt.k}:q)}:x));
                                  } else {
                                    setRentals(rs=>rs.map(x=>x.id===r.id?{...x,extensions:(x.extensions||[]).map(e=>e.id===p._extId?{...e,doc:ac?null:opt.k}:e)}:x));
                                  }
                                };
                                return <button key={opt.k} onClick={toggle} style={{flex:1,padding:"7px 8px",borderRadius:10,fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",border:`1.5px solid ${ac?"#3E6FB0":"#D9E2F0"}`,background:ac?"#E1E9F5":"#fff",color:ac?"#3E6FB0":"#7A8FA6",display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>{ac&&<span style={{fontSize:10}}>✓</span>}{opt.l}</button>;
                              })}
                            </div>
                          </div>
                        ))}
                      </div>}
                    </>;
                  })()}
                </div>
              </Card>

              {r.renewable&&(r.cycles||[]).length>0&&(()=>{
                const paid=(r.cycles||[]).filter(c=>c.paid);
                const total=calcRentalPaid(r);
                const unpaidN=(r.cycles||[]).filter(c=>!c.paid&&!c.cancelled).length;
                return <Card style={{marginBottom:10,background:"#E1E9F5",border:"1.5px solid #3E6FB030"}}>
                  <div style={{fontSize:11,fontWeight:700,color:"#3E6FB0",textTransform:"uppercase",letterSpacing:.5,marginBottom:10}}>Podsumowanie wypożyczenia</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                    {[{l:"Mies. łącznie",v:paid.length,c:"#3E6FB0",suf:""},{l:"Łącznie wpłacono",v:maskAmt(demo,total),c:"#3DAA72",suf:" zł"},{l:"Do opłacenia",v:unpaidN,c:unpaidN>0?"#E05C5C":"#3DAA72",suf:" mies."}].map((x,i)=>(
                      <div key={i} style={{background:"#fff",borderRadius:12,padding:"10px 8px",textAlign:"center",border:"1.5px solid #D9E2F0"}}>
                        <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color:x.c}}>{x.v}{x.suf}</div>
                        <div style={{fontSize:11,color:"#7A8FA6",marginTop:2}}>{x.l}</div>
                      </div>
                    ))}
                  </div>
                </Card>;
              })()}

              {r.notes&&<Card style={{marginBottom:10,background:"#FFFBF5",border:"1.5px solid #F4A26130"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#F4A261",textTransform:"uppercase",letterSpacing:.5,marginBottom:6}}>Notatki</div>
                <div style={{fontSize:14,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{maskText(demo,r.notes)}</div>
              </Card>}

              {r.status==="aktywne"&&<>
                <div style={{marginBottom:14}}>
                  <button onClick={()=>setRentals(rs=>rs.map(x=>{
                    if(x.id!==r.id)return x;
                    const willReserve=!x.reserved;
                    const activating=x.reserved&&!willReserve;
                    const needsFirstCycle=activating&&x.renewable&&(x.cycles||[]).length===0;
                    return {...x,reserved:willReserve,reservedAt:willReserve?todayLocal():x.reservedAt,
                      ...(needsFirstCycle?{cycles:[{dueDate:x.startDate,month:x.startDate.slice(0,7),amount:+(x.amount||0),paid:false,paidDate:null}]}:{})};
                  }))}
                    style={{width:"100%",padding:"10px 14px",borderRadius:12,border:`1.5px solid ${r.reserved?"#7C6AF4":"#D9E2F0"}`,background:r.reserved?"#F0EEFF":dk?"#1A2A3A":"#fff",color:r.reserved?"#7C6AF4":"#7A8FA6",fontFamily:"inherit",fontWeight:600,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                    {r.reserved&&<span>✓</span>}📋 Do potwierdzenia
                    {r.reserved&&<span style={{fontSize:11,fontWeight:400,marginLeft:4}}>{r.startDate?"· start "+r.startDate:"· czeka "+(r.reservedAt?dateDiff(r.reservedAt,todayLocal()):0)+"d"}</span>}
                  </button>
                </div>
                {r.renewable&&<div style={{marginBottom:14,background:dk?"#0F2020":"#F0F9F5",borderRadius:12,padding:"12px 14px"}}>
                  <div style={{fontSize:12,color:"#3DAA72",marginBottom:8,fontWeight:700,textTransform:"uppercase",letterSpacing:.5}}>📅 Planowany odbiór</div>
                  <Inp label="" value={r.plannedReturn||""} onChange={v=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,plannedReturn:v||null}:x))} type="date"/>
                  {r.plannedReturn&&<><div style={{marginBottom:6,fontSize:12,fontWeight:600,color:"#7A8FA6",textTransform:"uppercase",letterSpacing:.5}}>Odbiór</div>
                  <div style={{display:"flex",gap:6,marginBottom:8}}>{[{v:true,l:"🗓 Całodniowy"},{v:false,l:"⏰ Konkretna godzina"}].map(o=><button key={String(o.v)} onClick={()=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,plannedReturnAllDay:o.v,...(o.v===false?{plannedReturnTime:x.plannedReturnTime||"10:00"}:{})}:x))} style={{flex:1,padding:"7px",borderRadius:10,border:`2px solid ${(r.plannedReturnAllDay!==false)===o.v?"#3E6FB0":"#D9E2F0"}`,background:(r.plannedReturnAllDay!==false)===o.v?"#E1E9F5":"#fff",color:(r.plannedReturnAllDay!==false)===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
                  {r.plannedReturnAllDay===false&&<TimeRange kind="pickup" autofill={false} labelStart="Odbiór od godziny" labelEnd="do godziny" start={r.plannedReturnTime||"10:00"} end={r.plannedReturnUntil} onChange={(t,e)=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,plannedReturnTime:t,plannedReturnUntil:e}:x))}/>}
                  <button onClick={()=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,plannedReturn:null,plannedReturnAllDay:undefined,plannedReturnTime:undefined,plannedReturnUntil:undefined}:x))} style={{background:"none",border:"none",fontSize:12,color:"#E05C5C",cursor:"pointer",fontFamily:"inherit",padding:"4px 0"}}>× Usuń planowany odbiór</button>
                  </>}
                </div>}
                {r.renewable&&<div style={{marginBottom:10}}>
                  <div style={{fontSize:12,color:"#7A8FA6",marginBottom:6,fontWeight:600}}>Data zakończenia wypożyczenia</div>
                  <Inp label="" value={closeSet?closeDate:(r.plannedReturn||"")} onChange={v=>{setCloseSet(true);setCloseDate(v);}} type="date"/>
                </div>}
                {!r.renewable&&(()=>{
                  // Termin odbioru NIE zmienia końca wypożyczenia (endDate): inny dzień zapisujemy osobno w plannedReturn
                  const patch=p=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,...p}:x));
                  const planned=!!r.plannedReturn,date=pickupDate(r);
                  const allDay=planned?r.plannedReturnAllDay!==false:!!(r.endAllDay!==undefined?r.endAllDay:r.allDay);
                  const time=(planned?r.plannedReturnTime:r.endTime)||"10:00",until=planned?r.plannedReturnUntil:r.endUntil;
                  const noPlan={plannedReturn:null,plannedReturnAllDay:undefined,plannedReturnTime:undefined,plannedReturnUntil:undefined};
                  const save=(d,all,t,u)=>{
                    if(!d){patch(noPlan);return;}
                    // w dniu końca wypożyczenia godziny należą do endDate (stare wpisy mają jedno "allDay" - zachowujemy ustawienie dowozu)
                    if(d===r.endDate)patch({...noPlan,endAllDay:all,endTime:t,endUntil:u,startAllDay:r.startAllDay!==undefined?r.startAllDay:!!r.allDay,allDay:undefined});
                    else patch({plannedReturn:d,plannedReturnAllDay:all,plannedReturnTime:t,plannedReturnUntil:u});
                  };
                  const bad=date&&r.startDate&&date<r.startDate;
                  return <div style={{marginBottom:14,background:dk?"#0F2020":"#F0F9F5",borderRadius:12,padding:"12px 14px"}}>
                    <div style={{fontSize:12,color:"#3DAA72",marginBottom:8,fontWeight:700,textTransform:"uppercase",letterSpacing:.5}}>📅 Termin odbioru</div>
                    <Inp label="" value={date} onChange={v=>save(v,allDay,time,until)} type="date"/>
                    {date&&<>
                      <div style={{display:"flex",gap:6,marginBottom:8}}>{[{v:false,l:"⏰ Konkretna godzina"},{v:true,l:"🗓 Całodniowy"}].map(o=><button key={String(o.v)} onClick={()=>save(date,o.v,time,until)} style={{flex:1,padding:"7px",borderRadius:10,border:`2px solid ${allDay===o.v?"#3E6FB0":"#D9E2F0"}`,background:allDay===o.v?"#E1E9F5":"#fff",color:allDay===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
                      {!allDay&&<TimeRange kind="pickup" autofill={false} labelStart="Odbiór od godziny" labelEnd="do godziny" start={time} end={until} onChange={(t,u)=>save(date,false,t,u)}/>}
                    </>}
                    <div style={{fontSize:11,color:bad?"#E05C5C":"#7A8FA6"}}>{bad?"Termin jest wcześniejszy niż początek wypożyczenia."
                      :r.plannedReturn&&r.endDate&&r.plannedReturn!==r.endDate?"Koniec wypożyczenia zostaje "+r.endDate+" i to liczą Statystyki."
                      :"Zapisuje się od razu."}</div>
                  </div>;
                })()}
                <Btn style={{width:"100%",justifyContent:"center",marginBottom:10}} onClick={()=>{
                  const extTotal=(r.extensions||[]).reduce((s,e)=>s+(+e.amountDue||0),0);
                  const totalAmount=(+r.amount||0)+extTotal;
                  const paymentsPaid=(r.payments||[]).reduce((s,p)=>s+p.amount,0);
                  const extPaid=(r.extensions||[]).reduce((s,e)=>s+(+e.amountPaid||0),0);
                  const remaining=totalAmount-calcRentalPaid(r)+transportDue(r);
                  const effectiveCloseDate=closeSet?closeDate:(r.plannedReturn||"");
                  if(r.renewable&&!effectiveCloseDate){alert("Podaj datę zakończenia");return;}
                  // jednorazowe: koniec wypożyczenia zostaje pierwotny, także przy wcześniejszym zwrocie (klient zapłacił za cały okres); bez daty końca = dziś
                  const now=todayLocal();
                  const oneRet=r.renewable?null:(r.endDate||now);
                  // sprzęt wrócił przed zapisanym terminem (albo przed końcem): faktyczny dzień idzie do "Termin odbioru"
                  const planFix=!r.renewable&&pickupDate(r)>now&&(!r.startDate||r.startDate<=now)?{plannedReturn:now,plannedReturnAllDay:true,plannedReturnTime:undefined,plannedReturnUntil:undefined}:{};
                  if(oneRet&&r.startDate&&oneRet<r.startDate){alert("Data zwrotu jest wcześniejsza niż data rozpoczęcia — popraw datę.");return;}
                  if(remaining>0&&!window.confirm(`Pozostało ${remaining} zł do zapłaty. Zakończyć mimo to?`))return;
                  const endMonth=r.renewable&&effectiveCloseDate?effectiveCloseDate.slice(0,7):null;
                  setRentals(rs=>rs.map(x=>x.id===r.id?{...x,status:"zakończone",endDate:r.renewable?effectiveCloseDate:(oneRet||x.endDate),...planFix,
                    cycles:endMonth?((x.cycles||[]).filter(c=>c.paid||c.cancelled||c.month<=endMonth)):x.cycles
                  }:x));
                  if(endMonth){
                    const toRemove=new Set((r.cycles||[]).filter(c=>!c.paid&&c.month>endMonth).map(c=>"cycle-"+r.id+"-"+(c.dueDate||c.month)));
                    if(toRemove.size>0)setFinances(fs=>fs.filter(f=>!toRemove.has(f.sourceId)));
                  }
                  close();
                }}><Ico d={I.chk} s={16} c="#fff"/> Sprzęt zwrócony — zakończ</Btn>
              </>}
              {r.status==="zakończone"&&<Btn variant="secondary" style={{width:"100%",justifyContent:"center",marginBottom:10}} onClick={()=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,status:"aktywne"}:x))}>↩️ Cofnij zakończenie</Btn>}
              {(()=>{
                const tpl=(settings&&settings.reviewTemplate)||"Hej, dziękuję za wypożyczenie! Będę wdzięczny za opinię:";
                const msg=tpl;
                const smsHref="sms:"+(r.phone?r.phone.replace(/\s/g,""):"")+"?body="+encodeURIComponent(msg);
                return <div style={{marginBottom:10}}>
                  {r.reviewRequested&&<div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:8,marginBottom:6}}>
                    <span style={{fontSize:12,color:"#F4A261",fontWeight:600}}>⭐ Prośba o opinię wysłana</span>
                    <button onClick={()=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,reviewRequested:false}:x))} style={{background:"none",border:"none",color:"#7A8FA6",fontSize:11,cursor:"pointer",fontFamily:"inherit",padding:"2px 6px",borderRadius:6,textDecoration:"underline"}}>× odznacz</button>
                  </div>}
                  <div style={{display:"flex",gap:8}}>
                    <a href={smsHref} style={{flex:1,textDecoration:"none"}} onClick={()=>setRentals(rs=>rs.map(x=>x.id===r.id?{...x,reviewRequested:true}:x))}>
                      <Btn variant="secondary" style={{width:"100%",justifyContent:"center",background:r.reviewRequested?"#F0FAF5":undefined,borderColor:r.reviewRequested?"#3DAA72":undefined}}>
                        ⭐ {r.reviewRequested?"Wyślij ponownie":"Poproś o opinię"} → SMS
                      </Btn>
                    </a>
                    <Btn variant="secondary" style={{flexShrink:0,padding:"0 14px"}} onClick={()=>{navigator.clipboard&&navigator.clipboard.writeText(msg).then(()=>alert("Skopiowano!"));setRentals(rs=>rs.map(x=>x.id===r.id?{...x,reviewRequested:true}:x));}}>📋</Btn>
                  </div>
                </div>;
              })()}
              <Btn variant="danger" style={{width:"100%",justifyContent:"center",marginTop:4}} onClick={()=>setConfirmDel(true)}>🗑️ Usuń wypożyczenie</Btn>
            </div>
          </div>

          {showEdit&&ef&&<Modal title="Edytuj wypożyczenie" onClose={()=>setShowEdit(false)}>
            <EquipmentPicker label="Sprzęt" value={ef.equipment} onChange={v=>setEf(f=>({...f,equipment:v,machineId:v===f.equipment?f.machineId:whDefaultCardId(machines,rentals,stock,v,f.id)}))} options={[{value:"",label:"❓ Do ustalenia"},...activeEq.map(x=>({value:x,label:x,sub:eqSub(x)})),...(ef.equipment&&!activeEq.includes(ef.equipment)?[{value:ef.equipment,label:ef.equipment+" (zarchiwizowany)"}]:[])]}/>
            <CardPicker eq={ef.equipment} value={ef.machineId} onChange={v=>setEf(f=>({...f,machineId:v}))} stock={stock} rentals={rentals} excludeId={ef.id}/>
            <EqIssueHint eq={ef.equipment} machineId={ef.machineId} stock={stock}/>
            <PatientPicker label="Pacjent" value={ef.patientName} onChange={v=>setEf(f=>({...f,patientName:v}))} onSelect={p=>setEf(f=>({...f,patientName:p.name,phone:p.phone,address:p.address,patientId:p.id,email:patientFirstEmail(p)}))} patients={allClients||patients}/>
            <Inp label="Telefon" value={ef.phone||""} onChange={v=>setEf(f=>({...f,phone:v}))} type="tel"/>
            <EmailInp value={ef.email} onChange={v=>setEf(f=>({...f,email:v}))} patient={(patients||[]).find(p=>p.id===ef.patientId)||(patients||[]).find(p=>p.name===ef.patientName)}/>
            <Inp label="Adres" value={ef.address||""} onChange={v=>setEf(f=>({...f,address:v}))}/>
            <div style={{marginBottom:14}}>
              <div style={{fontSize:12,fontWeight:600,color:"#7A8FA6",marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>Typ</div>
              <div style={{display:"flex",gap:8}}>{[{v:false,l:"Jednorazowe"},{v:true,l:"Odnawialne"}].map(o=><button key={String(o.v)} onClick={()=>setEf(f=>({...f,renewable:o.v}))} style={{flex:1,padding:"10px 8px",borderRadius:12,border:`2px solid ${ef.renewable===o.v?"#3E6FB0":"#D9E2F0"}`,background:ef.renewable===o.v?"#E1E9F5":"#fff",color:ef.renewable===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
            </div>
            <Inp label="Data od" value={ef.startDate} onChange={v=>setEf(f=>({...f,startDate:v}))} type="date"/>
            <div style={{marginBottom:6,fontSize:12,fontWeight:600,color:"#7A8FA6",textTransform:"uppercase",letterSpacing:.5}}>Dowóz</div>
            <div style={{display:"flex",gap:6,marginBottom:10}}>
              {[{v:false,l:"⏰ Konkretna godzina"},{v:true,l:"🗓 Całodniowy"}].map(o=>{const cur=ef.startAllDay!==undefined?ef.startAllDay:(ef.allDay||false);return <button key={String(o.v)} onClick={()=>setEf(f=>({...f,startAllDay:o.v,allDay:undefined}))} style={{flex:1,padding:"8px",borderRadius:10,border:`2px solid ${cur===o.v?"#3E6FB0":"#D9E2F0"}`,background:cur===o.v?"#E1E9F5":"#fff",color:cur===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>;})}
            </div>
            {!(ef.startAllDay!==undefined?ef.startAllDay:(ef.allDay||false))&&<TimeRange kind="delivery" labelStart="Dowóz od godziny" labelEnd="do godziny" start={ef.startTime||"10:00"} end={ef.startUntil} onChange={(t,e)=>setEf(f=>({...f,startTime:t,startUntil:e}))}/>}
            {!ef.renewable&&<Inp label="Data do (koniec wypożyczenia)" value={ef.endDate||""} onChange={v=>setEf(f=>({...f,endDate:v}))} type="date"/>}
            {!ef.renewable&&ef.plannedReturn&&<div style={{fontSize:12,color:"#7A8FA6",marginBottom:14}}>Odbiór ustawiony osobno na {ef.plannedReturn} (zmienisz go w „Termin odbioru”).</div>}
            {!ef.renewable&&ef.endDate&&!ef.plannedReturn&&<><div style={{marginBottom:6,fontSize:12,fontWeight:600,color:"#7A8FA6",textTransform:"uppercase",letterSpacing:.5}}>Odbiór</div>
            <div style={{display:"flex",gap:6,marginBottom:10}}>
              {[{v:false,l:"⏰ Konkretna godzina"},{v:true,l:"🗓 Całodniowy"}].map(o=>{const cur=ef.endAllDay!==undefined?ef.endAllDay:(ef.allDay||false);return <button key={String(o.v)} onClick={()=>setEf(f=>({...f,endAllDay:o.v,allDay:undefined}))} style={{flex:1,padding:"8px",borderRadius:10,border:`2px solid ${cur===o.v?"#3E6FB0":"#D9E2F0"}`,background:cur===o.v?"#E1E9F5":"#fff",color:cur===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>;})}
            </div>
            {!(ef.endAllDay!==undefined?ef.endAllDay:(ef.allDay||false))&&<TimeRange kind="pickup" labelStart="Odbiór od godziny" labelEnd="do godziny" start={ef.endTime||"10:00"} end={ef.endUntil} onChange={(t,e)=>setEf(f=>({...f,endTime:t,endUntil:e}))}/>}</>}
            <Inp label="Kwota (zł)" value={ef.amount} onChange={v=>setEf(f=>({...f,amount:v}))} type="number"/>
            {!ef.renewable&&!(ef.payments||[]).length&&<Inp label="Zapłacono (zł)" value={ef.amountPaid} onChange={v=>setEf(f=>({...f,amountPaid:v}))} type="number"/>}
            {ef.renewable&&<div style={{fontSize:12,color:"#7A8FA6",padding:"10px 14px",background:"#EFF3FA",borderRadius:12,marginBottom:14}}>Płatności zarządzane przez cykle miesięczne</div>}
            <Inp label="Transport (zł) – osobno od kwoty" value={ef.transport||""} onChange={v=>setEf(f=>({...f,transport:v}))} type="number" placeholder="0"/>
            <Txa label="Notatki" value={ef.notes||""} onChange={v=>setEf(f=>({...f,notes:v}))} rows={2}/>
            <Sel label="Skąd dowiedział się o wypożyczeniu?" value={ef.source||""} onChange={v=>setEf(f=>({...f,source:v}))} options={[{value:"",label:"— nie wiem / nie podał"},...RENTAL_SOURCES.map(s=>({value:s.value,label:s.label}))]}/>
            <Btn style={{width:"100%",justifyContent:"center"}} onClick={()=>{
              if(ef.endDate&&ef.startDate&&ef.endDate<ef.startDate){alert("Data zakończenia jest wcześniejsza niż data rozpoczęcia — popraw datę.");return;}
              const raw=+ef.amount,pat=patients.find(p=>p.name===ef.patientName);
              const cur=rentals.find(x=>x.id===effectiveDetail);
              const newPaid=ef.renewable?(cur?.amountPaid||0):((cur&&(cur.payments||[]).length>0)?(cur.payments||[]).reduce((t,q)=>t+(+q.amount||0),0):Math.min(+(ef.amountPaid||0),raw));
              const u={...ef,amount:raw,amountPaid:newPaid,patientId:pat?.id||ef.patientId||null,machineId:whValidMachineId(machines,ef.equipment,ef.machineId)};
              const emailTyped=u.email;delete u.email;   // e-mail idzie do karty pacjenta, nie do wypożyczenia
              if(cur&&cur.transportPaid&&!(+u.transport>0)){u.transportPaid=false;u.transportPaidDate=null;}   // transport wyzerowany po opłaceniu: wpis finansowy znika (niżej), opłacenie się cofa
              rentalEmailToPatient(setPatients,u.patientId,u.patientName,emailTyped);
              // Dla jednorazowych bez payments: jeśli wpisano zapłacono → utwórz wpłatę i wpis finansowy
              const hasPayments=cur&&(cur.payments||[]).length>0;
              if(!ef.renewable&&!hasPayments&&newPaid>0){
                const npid=Date.now();
                const np={id:npid,amount:newPaid,date:u.startDate||todayLocal()};
                setRentals(rs=>rs.map(x=>x.id===effectiveDetail?{...x,...u,payments:[np]}:x));
                setFinances(fs=>[{id:Date.now()+1,sourceId:"payment-"+npid,date:u.startDate||todayLocal(),type:"przychód",category:"Wypożyczalnia",amount:newPaid,description:"Wypożyczenie – "+u.patientName+" ("+(u.equipment||"Do ustalenia")+")"},...fs]);
              } else {
                setRentals(rs=>rs.map(x=>x.id===effectiveDetail?{...x,...u}:x));
              }
              // Sync opisy finansów: wpłaty, przedłużenia, cykle i transport
              setFinances(fs=>fs.map(f=>{
                if(!cur)return f;
                const isPayment=(cur.payments||[]).some(p=>f.sourceId==="payment-"+p.id);
                const isExtension=f.sourceId&&f.sourceId.startsWith("extend-"+effectiveDetail+"-");
                const isCycle=f.sourceId&&f.sourceId.startsWith("cycle-"+effectiveDetail+"-");
                const isTransport=f.sourceId==="transport-"+effectiveDetail;
                if(isPayment) return{...f,description:"Wypożyczenie – "+u.patientName+" ("+u.equipment+")"};
                if(isExtension) return{...f,description:"Przedłużenie – "+u.patientName+" ("+u.equipment+")"};
                if(isCycle){
                  const idx=(f.description||"").indexOf(")");
                  const suffix=idx>=0?f.description.slice(idx+1):"";
                  return{...f,description:"Wypożyczenie – "+u.patientName+" ("+(u.equipment||"Do ustalenia")+")"+suffix};
                }
                if(isTransport) return{...f,amount:(cur.transportPaid?(+u.transport||0):f.amount),description:"Transport – "+u.patientName+" ("+(u.equipment||"Do ustalenia")+")"};   // kwota wpisu idzie za zmianą kwoty transportu
                return f;
              }).filter(f=>!(f.sourceId==="transport-"+effectiveDetail&&!(+f.amount>0))));
              const pending=syncContactOnSave(
                {kind:"rental",id:effectiveDetail,patientId:u.patientId,patientName:u.patientName,original:{phone:cur?.phone||"",address:cur?.address||""},updated:{phone:u.phone||"",address:u.address||""}},
                {patients,setPatients,rentals,setRentals,nfzCases,setNfzCases}
              );
              if(pending.length)setContactSyncPending(pending);
              setShowEdit(false);setToast("Zmiany zapisane");
            }}>Zapisz zmiany</Btn>
          </Modal>}

          {showExtend&&<Modal title={extForm.editId!=null?"Edytuj przedłużenie":"Przedłuż wypożyczenie"} onClose={()=>setShowExtend(false)}>
            <div style={{fontSize:14,color:"#7A8FA6",marginBottom:14}}>{demo?"Pacjent":r.patientName} · {r.equipment||"❓ Do ustalenia"}</div>
            {extForm.editId==null&&<div style={{marginBottom:12,padding:"10px 14px",background:"#EFF3FA",borderRadius:10,fontSize:13}}>
              <span style={{color:"#7A8FA6"}}>Aktualna data do: </span><span style={{fontWeight:700}}>{r.endDate}</span>
            </div>}
            <Inp label="Nowa data końca *" value={extForm.newEndDate} onChange={v=>setExtForm(f=>({...f,newEndDate:v}))} type="date"/>
            {extForm.newEndDate&&<><div style={{marginBottom:6,fontSize:12,fontWeight:600,color:"#7A8FA6",textTransform:"uppercase",letterSpacing:.5}}>Odbiór</div>
            <div style={{display:"flex",gap:6,marginBottom:10}}>{[{v:true,l:"🗓 Całodniowy"},{v:false,l:"⏰ Konkretna godzina"}].map(o=><button key={String(o.v)} onClick={()=>setExtForm(f=>({...f,endAllDay:o.v}))} style={{flex:1,padding:"8px",borderRadius:10,border:`2px solid ${(extForm.endAllDay!==false)===o.v?"#3E6FB0":"#D9E2F0"}`,background:(extForm.endAllDay!==false)===o.v?"#E1E9F5":"#fff",color:(extForm.endAllDay!==false)===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
            {extForm.endAllDay===false&&<TimeSel label="Godzina odbioru" value={extForm.endTime||"10:00"} onChange={v=>setExtForm(f=>({...f,endTime:v}))}/>}</>}
            <Inp label="Kwota do zapłaty (zł)" value={extForm.amountDue||""} onChange={v=>setExtForm(f=>({...f,amountDue:v}))} type="number" placeholder="zostaw puste jeśli nieznana"/>
            <Inp label="Zapłacono (zł)" value={extForm.amountPaid||""} onChange={v=>setExtForm(f=>({...f,amountPaid:v}))} type="number" placeholder="0 = jeszcze nie zapłacił"/>
            <Inp label="Data zapłaty" value={extForm.payDate||""} onChange={v=>setExtForm(f=>({...f,payDate:v}))} type="date" placeholder=""/>
            <Txa label="Notatka" value={extForm.notes||""} onChange={v=>setExtForm(f=>({...f,notes:v}))} rows={2} placeholder="np. pacjent prosi o fakturę..."/>
            <Btn disabled={!extForm.newEndDate} style={{width:"100%",justifyContent:"center"}} onClick={()=>{
              const due = +extForm.amountDue||0;
              const paid = Math.min(+extForm.amountPaid||0, due||Infinity);
              const sid = extForm.editId!=null ? "extend-"+r.id+"-"+extForm.editId : "extend-"+r.id+"-"+Date.now();

              if(extForm.editId!=null){
                const oldExt = (r.extensions||[]).find(e=>(e.id||e._fallbackId)===extForm.editId)||{};
                const oldPaid = oldExt.amountPaid||0;
                const isLast = (r.extensions||[]).at(-1)?.id===extForm.editId;
                setRentals(rs=>rs.map(x=>x.id===r.id?{
                  ...x,
                  endDate: isLast ? extForm.newEndDate : x.endDate,
                  ...(isLast?{plannedReturn:null,plannedReturnAllDay:undefined,plannedReturnTime:undefined,plannedReturnUntil:undefined}:{}),
                  extensions:(x.extensions||[]).map(e=>e.id===extForm.editId?{...e,newEndDate:extForm.newEndDate,endTime:extForm.endTime||"10:00",amountDue:due,amountPaid:paid,notes:extForm.notes||"",paidDate:paid>0?(extForm.payDate||todayLocal()):e.paidDate}:e)
                }:x));
                // Sync finansów — wpis dotyczy amountPaid
                const extSid="extend-"+r.id+"-"+extForm.editId;
                if(oldPaid>0&&paid>0) setFinances(fs=>fs.map(f=>f.sourceId===extSid?{...f,amount:paid,description:"Przedłużenie – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+")"}:f));
                else if(oldPaid>0&&paid===0) setFinances(fs=>fs.filter(f=>f.sourceId!==extSid));
                else if(oldPaid===0&&paid>0) setFinances(fs=>[{id:Date.now(),sourceId:extSid,date:extForm.payDate||todayLocal(),type:"przychód",category:"Wypożyczalnia",amount:paid,description:"Przedłużenie – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+")"},...(fs||[])]);
                setToast("Przedłużenie zaktualizowane");
              } else {
                const extId = Date.now();
                const ext={id:extId,prevEndDate:r.endDate,newEndDate:extForm.newEndDate,endTime:extForm.endTime||"10:00",amountDue:due,amountPaid:paid,notes:extForm.notes||"",date:todayLocal(),paidDate:paid>0?(extForm.payDate||todayLocal()):null};
                setRentals(rs=>rs.map(x=>x.id===r.id?{...x,endDate:extForm.newEndDate,extensions:[...(x.extensions||[]),ext],plannedReturn:null,plannedReturnAllDay:undefined,plannedReturnTime:undefined,plannedReturnUntil:undefined}:x));
                if(paid>0){
                  setFinances(fs=>[{id:Date.now()+1,sourceId:"extend-"+r.id+"-"+extId,date:extForm.payDate||todayLocal(),type:"przychód",category:"Wypożyczalnia",amount:paid,description:"Przedłużenie – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+")"},...(fs||[])]);
                }
                setToast("Przedłużono do "+extForm.newEndDate);
              }
              setShowExtend(false);
            }}>Zatwierdź</Btn>
          </Modal>}

          {confirmDel&&<Modal title="Usuń wypożyczenie" onClose={()=>setConfirmDel(false)}>
            <div style={{fontSize:15,marginBottom:20}}>Na pewno usunąć to wypożyczenie?</div>
            <div style={{display:"flex",gap:10}}>
              <Btn variant="secondary" style={{flex:1,justifyContent:"center"}} onClick={()=>setConfirmDel(false)}>Anuluj</Btn>
              <Btn variant="danger" style={{flex:1,justifyContent:"center"}} onClick={()=>{const cur=rentals.find(x=>x.id===effectiveDetail);if(cur){const pids=new Set((cur.payments||[]).map(p=>"payment-"+p.id));const cids=new Set((cur.cycles||[]).map(c=>"cycle-"+cur.id+"-"+(c.dueDate||c.month)));setFinances(fs=>fs.filter(f=>!pids.has(f.sourceId)&&!cids.has(f.sourceId)&&f.sourceId!=="transport-"+cur.id&&!(f.sourceId&&f.sourceId.startsWith("extend-"+cur.id+"-"))));}setRentals(rs=>rs.filter(x=>x.id!==effectiveDetail));setConfirmDel(false);close();}}>Usuń</Btn>
            </div>
          </Modal>}
          {contactSyncPending&&<ContactSyncModal items={contactSyncPending} onClose={()=>setContactSyncPending(null)} onConfirm={items=>{applyContactUpdates(items,{setPatients,setRentals,setNfzCases});setContactSyncPending(null);}}/>}
          {showAddCycle&&<Modal title="Dodaj okres" onClose={()=>setShowAddCycle(false)}>
            <Inp label="Data okresu" value={addCycleForm.date} onChange={v=>setAddCycleForm(f=>({...f,date:v}))} type="date"/>
            <Inp label="Kwota (zł)" value={addCycleForm.amount} onChange={v=>setAddCycleForm(f=>({...f,amount:v}))} type="number"/>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,cursor:"pointer"}} onClick={()=>setAddCycleForm(f=>({...f,paid:!f.paid,payDate:f.payDate||todayLocal()}))}>
              <div style={{width:22,height:22,borderRadius:6,border:`2px solid ${addCycleForm.paid?"#3DAA72":"#D9E2F0"}`,background:addCycleForm.paid?"#3DAA72":"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                {addCycleForm.paid&&<span style={{color:"#fff",fontSize:13}}>✓</span>}
              </div>
              <span style={{fontSize:14,fontWeight:500}}>Już opłacone</span>
            </div>
            {addCycleForm.paid&&<Inp label="Data wpłaty" value={addCycleForm.payDate||todayLocal()} onChange={v=>setAddCycleForm(f=>({...f,payDate:v}))} type="date"/>}
            <Txa label="Notatka (opcjonalnie)" value={addCycleForm.note||""} onChange={v=>setAddCycleForm(f=>({...f,note:v}))} rows={2}/>
            <Btn disabled={!addCycleForm.date} style={{width:"100%",justifyContent:"center"}} onClick={()=>{
              const d=addCycleForm.date;
              if(!d)return;
              const conflict=(r.cycles||[]).some(c=>!c.cancelled&&(c.dueDate?c.dueDate===d:c.month===d.slice(0,7)));
              if(conflict){alert("Okres z tą datą już istnieje w tym wypożyczeniu. Edytuj istniejący zamiast dodawać nowy.");return;}
              const amount=+addCycleForm.amount||0;
              const label=new Date(d+"T12:00:00").toLocaleDateString("pl-PL",{day:"numeric",month:"long",year:"numeric"});
              const nc={dueDate:d,month:d.slice(0,7),amount,paid:!!addCycleForm.paid,paidDate:addCycleForm.paid?(addCycleForm.payDate||todayLocal()):null,note:addCycleForm.note||""};
              setRentals(rs=>rs.map(x=>x.id===r.id?{...x,cycles:[...(x.cycles||[]),nc]}:x));
              if(addCycleForm.paid&&amount>0){
                setFinances(fs=>[{id:Date.now()+Math.random(),sourceId:"cycle-"+r.id+"-"+d,date:addCycleForm.payDate||todayLocal(),type:"przychód",category:"Wypożyczalnia",amount,description:"Wypożyczenie – "+r.patientName+" ("+(r.equipment||"Do ustalenia")+") "+label},...fs]);
              }
              setShowAddCycle(false);
              setAddCycleForm({date:"",amount:"",paid:false,payDate:"",note:""});
              setToast("Okres dodany");
            }}>Zapisz okres</Btn>
          </Modal>}
        </>;
      }

      return <div>
        <div style={{padding:"28px 20px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
          <div style={{minWidth:0}}><div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800}}>Wypożyczalnia</div><div style={{fontSize:13,color:"#7A8FA6"}}>{cnt.aktywne+cnt.odnawialne+cnt.oczekujace} aktywnych</div></div>
          <div style={{display:"flex",gap:6,flexShrink:0}}>
            <button onClick={()=>{setCsvRows([]);setCsvError("");setShowImport(true);}} style={{height:34,padding:"0 12px",borderRadius:20,border:"1.5px solid #3E6FB0",background:"transparent",color:"#3E6FB0",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>📥 Import</button>
            <Btn small onClick={()=>{setForm(emptyRental());setShowAdd(true);}}><Ico d={I.plus} s={16} c="#fff"/> Nowe</Btn>
          </div>
        </div>
        <div style={{display:"flex",gap:6,padding:"0 20px 16px"}}>
          {[{k:"aktywne",l:`Szyny CPM (${cnt.aktywne})`},{k:"odnawialne",l:`🔄 Odn. (${cnt.odnawialne})`},{k:"oczekujace",l:`📋 Oczek. (${cnt.oczekujace})`},{k:"zakończone",l:`Zakończone (${cnt.zakończone})`}].map(x=>
            <button key={x.k} onClick={()=>setView(x.k)} style={{flex:1,padding:"8px 6px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:600,fontSize:12,whiteSpace:"nowrap",background:view===x.k?"#3E6FB0":dk?"#1E2F4A":"#D9E2F0",color:view===x.k?"#fff":dk?"#6B84AC":"#3E5578",fontFamily:"inherit",textAlign:"center"}}>{x.l}</button>
          )}
        </div>
        {view==="zakończone"&&<div style={{display:"flex",gap:6,padding:"0 20px 12px"}}>
          {[{k:"wszystkie",l:`Wszystkie (${cnt.zakończone})`},{k:"okresowe",l:`Okresowe (${cntZakOkres})`},{k:"cykliczne",l:`🔄 Cykl. (${cntZakCykl})`}].map(x=>
            <button key={x.k} onClick={()=>setZakSubView(x.k)} style={{flex:1,padding:"6px 4px",borderRadius:16,border:"none",cursor:"pointer",fontWeight:600,fontSize:11,whiteSpace:"nowrap",background:zakSubView===x.k?"#5A7A9A":dk?"#18202F":"#EAF0F5",color:zakSubView===x.k?"#fff":dk?"#6B84AC":"#3E5578",fontFamily:"inherit",textAlign:"center"}}>{x.l}</button>
          )}
        </div>}
        <div style={{padding:"0 20px"}}>
          {filt.length===0?<Empty text="Brak wypożyczeń w tej kategorii"/>:filt.map(r=><RCard key={r.id} r={r} onClick={()=>setDetail(r.id)}/>)}
        </div>
        {showAdd&&<Modal title="Nowe wypożyczenie" onClose={()=>setShowAdd(false)}>
          <EquipmentPicker label="Sprzęt" value={form.equipment} onChange={v=>setForm(f=>({...f,equipment:v,machineId:whDefaultCardId(machines,rentals,stock,v,null)}))} options={[{value:"",label:"❓ Do ustalenia"},...activeEq.map(x=>({value:x,label:x,sub:eqSub(x)}))]}/>
          <CardPicker eq={form.equipment} value={form.machineId} onChange={v=>setForm(f=>({...f,machineId:v}))} stock={stock} rentals={rentals} excludeId={null}/>
          <EqIssueHint eq={form.equipment} machineId={form.machineId} stock={stock}/>

          <PatientPicker label="Pacjent *" value={form.patientName} onChange={v=>setForm(f=>({...f,patientName:v}))} onSelect={p=>setForm(f=>({...f,patientName:p.name,phone:p.phone,address:p.address,patientId:p.id,email:patientFirstEmail(p)}))} patients={allClients||patients}/>
          <Inp label="Telefon" value={form.phone} onChange={v=>setForm(f=>({...f,phone:v}))} type="tel"/>
          <EmailInp value={form.email} onChange={v=>setForm(f=>({...f,email:v}))} patient={(patients||[]).find(p=>p.id===form.patientId)||(patients||[]).find(p=>p.name===form.patientName)}/>
          <Inp label="Adres" value={form.address} onChange={v=>setForm(f=>({...f,address:v}))}/>
          {cpmApplies(form.equipment)&&(()=>{const pt=(patients||[]).find(p=>p.id===form.patientId)||(patients||[]).find(p=>p.name===form.patientName);return <CpmFields value={form.cpm} onChange={c=>setForm(f=>({...f,cpm:c}))} autoBrand={cpmBrandOf(form.equipment)} entries={cpmEntries(pt,rentals)}/>;})()}
          <div style={{marginBottom:14}}>
            <div style={{fontSize:12,fontWeight:600,color:"#7A8FA6",marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>Typ</div>
            <div style={{display:"flex",gap:8}}>{[{v:false,l:"Jednorazowe"},{v:true,l:"🔄 Odnawialne miesięcznie"}].map(o=><button key={String(o.v)} onClick={()=>setForm(f=>({...f,renewable:o.v,endDate:o.v?"":f.endDate}))} style={{flex:1,padding:"10px 8px",borderRadius:12,border:`2px solid ${form.renewable===o.v?"#3E6FB0":"#D9E2F0"}`,background:form.renewable===o.v?"#E1E9F5":"#fff",color:form.renewable===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
          </div>
          <Inp label="Data od" value={form.startDate} onChange={v=>setForm(f=>({...f,startDate:v}))} type="date"/>
          <div style={{marginBottom:6,fontSize:12,fontWeight:600,color:"#7A8FA6",textTransform:"uppercase",letterSpacing:.5}}>Dowóz</div>
          <div style={{display:"flex",gap:6,marginBottom:10}}>{[{v:false,l:"⏰ Konkretna godzina"},{v:true,l:"🗓 Całodniowy"}].map(o=><button key={String(o.v)} onClick={()=>setForm(f=>({...f,startAllDay:o.v}))} style={{flex:1,padding:"8px",borderRadius:10,border:`2px solid ${(form.startAllDay||false)===o.v?"#3E6FB0":"#D9E2F0"}`,background:(form.startAllDay||false)===o.v?"#E1E9F5":"#fff",color:(form.startAllDay||false)===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
          {!form.startAllDay&&<TimeRange kind="delivery" labelStart="Dowóz od godziny" labelEnd="do godziny" start={form.startTime||"10:00"} end={form.startUntil} onChange={(t,e)=>setForm(f=>({...f,startTime:t,startUntil:e}))}/>}
          {!form.renewable&&<Inp label="Data do (opcjonalna)" value={form.endDate} onChange={v=>setForm(f=>({...f,endDate:v}))} type="date"/>}
          {!form.renewable&&form.endDate&&<><div style={{marginBottom:6,fontSize:12,fontWeight:600,color:"#7A8FA6",textTransform:"uppercase",letterSpacing:.5}}>Odbiór</div>
          <div style={{display:"flex",gap:6,marginBottom:10}}>{[{v:true,l:"🗓 Całodniowy"},{v:false,l:"⏰ Konkretna godzina"}].map(o=><button key={String(o.v)} onClick={()=>setForm(f=>({...f,endAllDay:o.v}))} style={{flex:1,padding:"8px",borderRadius:10,border:`2px solid ${(form.endAllDay||false)===o.v?"#3E6FB0":"#D9E2F0"}`,background:(form.endAllDay||false)===o.v?"#E1E9F5":"#fff",color:(form.endAllDay||false)===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
          {!form.endAllDay&&<TimeRange kind="pickup" labelStart="Odbiór od godziny" labelEnd="do godziny" start={form.endTime||"10:00"} end={form.endUntil} onChange={(t,e)=>setForm(f=>({...f,endTime:t,endUntil:e}))}/>}</>}
          <Inp label="Kwota (zł)" value={form.amount} onChange={v=>setForm(f=>({...f,amount:v}))} type="number" placeholder="400"/>
          {!form.renewable&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <Inp label="Zapłacono (zł)" value={form.amountPaid} onChange={v=>setForm(f=>({...f,amountPaid:v}))} type="number" placeholder="0"/>
            <div style={{marginBottom:14}}><div style={{fontSize:12,fontWeight:600,color:"#7A8FA6",marginBottom:5,textTransform:"uppercase",letterSpacing:.5}}>Pozostało</div><div style={{padding:"11px 14px",border:"1.5px solid #D9E2F0",borderRadius:12,fontSize:15,background:"#EFF3FA",color:(+form.amount-(+form.amountPaid||0)+(+form.transport||0))>0?"#E05C5C":"#3DAA72",fontWeight:700}}>{form.amount?(+form.amount-(+form.amountPaid||0)+(+form.transport||0))+" zł":"—"}{form.amount&&+form.transport>0&&<span style={{fontSize:11,fontWeight:400,color:"#7A8FA6"}}> (z transportem)</span>}</div></div>
          </div>}
          <Inp label="Transport (zł) – osobno od kwoty" value={form.transport||""} onChange={v=>setForm(f=>({...f,transport:v}))} type="number" placeholder="0"/>
          <Txa label="Notatki" value={form.notes} onChange={v=>setForm(f=>({...f,notes:v}))} rows={2}/>
          <Sel label="Skąd dowiedział się o wypożyczeniu?" value={form.source||""} onChange={v=>setForm(f=>({...f,source:v}))} options={[{value:"",label:"— nie wiem / nie podał"},...RENTAL_SOURCES.map(s=>({value:s.value,label:s.label}))]}/>
          <Btn disabled={!form.patientName} style={{width:"100%",justifyContent:"center"}} onClick={()=>{
            if(form.endDate&&form.startDate&&form.endDate<form.startDate){alert("Data zakończenia jest wcześniejsza niż data rozpoczęcia — popraw datę.");return;}
            const cpmOn=cpmApplies(form.equipment)&&cpmHas(form.cpm);
            const cpmFinal=cpmOn?cpmPack(form.cpm,form.equipment):null;
            if(cpmOn&&!cpmFinal.brand){alert("Wybierz markę szyny (Artromot lub Kinetec) w ustawieniach szyny albo wyczyść pola udo i podudzie.");return;}
            const pid=Date.now(),rid=Date.now()+1,paid=form.renewable?0:+(form.amountPaid||0);
            const pat=patients.find(p=>p.name===form.patientName);
            const firstCycle=form.renewable?[{dueDate:form.startDate,month:form.startDate.slice(0,7),amount:+form.amount||0,paid:false,paidDate:null}]:[];
            const emailTyped=form.email;
            const nr={...form,email:undefined,machineId:whValidMachineId(machines,form.equipment,form.machineId),id:rid,patientId:pat?.id||null,amount:+form.amount,amountPaid:paid,payments:paid>0?[{id:pid,amount:paid,date:form.startDate}]:[],cycles:firstCycle,status:"aktywne",startAllDay:form.startAllDay||false,endAllDay:form.endAllDay||false,allDay:undefined,cpm:cpmFinal};
            setRentals(r=>[nr,...r]);
            if(paid>0)setFinances(fs=>[{id:Date.now()+Math.random(),sourceId:"payment-"+pid,date:form.startDate,type:"przychód",category:"Wypożyczalnia",amount:paid,description:"Wypożyczenie – "+form.patientName+" ("+form.equipment+")"},...fs]);
            if(setPatients&&!pat){const em=String(emailTyped||"").trim();setPatients(ps=>[...(ps||[]),{id:Date.now()+2,name:form.patientName,phone:form.phone||"",address:form.address||"",...(em?{emails:[{id:Date.now()+3,address:em,label:""}],email:em}:{}),diagnosis:"",notes:"",defaultPrice:"",birthday:""}]);}
            else if(pat)rentalEmailToPatient(setPatients,pat.id,pat.name,emailTyped);
            setShowAdd(false);setToast("Wypożyczenie dodane");
          }}>Zapisz wypożyczenie</Btn>
        </Modal>}
        {showImport&&<Modal title="Import CSV" onClose={()=>{setShowImport(false);setCsvRows([]);setCsvError("");}}>
          <div style={{marginBottom:14,background:dk?"#0F2020":"#F0F9F5",borderRadius:12,padding:"12px 14px"}}>
            <div style={{fontSize:13,fontWeight:600,marginBottom:4}}>1. Pobierz szablon Excel/CSV</div>
            <div style={{fontSize:12,color:"#7A8FA6",marginBottom:10}}>Otwórz w Excelu, uzupełnij, zapisz jako CSV UTF-8</div>
            <button onClick={()=>{
              const h="Pacjent;Telefon;Adres;Sprzęt;Data od;Data do;Kwota;Zapłacono;Dowóz;Skąd;Notatki";
              const ex1="Jan Kowalski;600123456;Ulica 1 Katowice;Artromot K1 2025;09-01-2025;23-01-2025;540;540;0;slawek;przykład";
              const ex2="Anna Nowak;601234567;Nowa 5 Sosnowiec;;01-02-2025;14-02-2025;480;480;50;reklama;";
              const ex3=";;Sprzęt: Artromot K1 2025 / Artromot K1 I / Kinetec Spectra / Kinetec Spectra SZ / Optiflex;;;;;;Skąd: slawek / reklama / szpital / organicznie;;";
              const blob=new Blob(["﻿"+h+"\n"+ex1+"\n"+ex2+"\n"+ex3],{type:"text/csv;charset=utf-8"});
              const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="szablon_wypozyczenia.csv";a.click();URL.revokeObjectURL(url);
            }} style={{width:"100%",padding:"10px",borderRadius:10,border:"none",background:"#3E6FB0",color:"#fff",fontWeight:600,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>📥 Pobierz szablon</button>
          </div>
          <div style={{marginBottom:14,background:dk?"#0F2020":"#F0F9F5",borderRadius:12,padding:"12px 14px"}}>
            <div style={{fontSize:13,fontWeight:600,marginBottom:4}}>2. Wgraj wypełniony plik</div>
            <input ref={importRef} type="file" accept=".csv,.xlsx,.xls,text/csv" style={{display:"none"}} onChange={e=>{
              const f=e.target.files?.[0];if(!f)return;
              const toYMD=v=>{
                if(!v&&v!==0)return"";
                if(typeof v==="number"){const d=new Date(Math.round((v-25569)*86400*1000));return d.toISOString().slice(0,10);}
                const s=String(v).trim();
                if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;
                const dm=s.match(/^(\d{1,2})[.\-\/](\d{1,2})[.\-\/](\d{4})$/);
                if(dm)return`${dm[3]}-${dm[2].padStart(2,"0")}-${dm[1].padStart(2,"0")}`;
                return s;
              };
              const processRows=rawRows=>{
                try{
                  if(rawRows.length<2){setCsvError("Brak danych poza nagłówkiem");setCsvRows([]);return;}
                  const rows=[],errs=[];
                  const skadMap={"slawek":"slawek","sławek":"slawek","reklama":"reklama","szpital":"szpital","organicznie":"organicznie","organiczne":"organicznie","organic":"organicznie"};
                  for(let i=1;i<rawRows.length;i++){
                    const cells=rawRows[i];
                    const rowHasData=cells.some(c=>String(c||"").trim()!=="");
                    if(!rowHasData)continue;
                    const adres=String(cells[2]||"").trim();
                    const pacjentRaw=String(cells[0]||"").trim();
                    const pacjent=pacjentRaw||adres||"(brak danych — wiersz "+(i+1)+")";
                    if(!pacjentRaw)errs.push("Wiersz "+(i+1)+": brak nazwiska — użyto adresu jako tymczasowej nazwy");
                    const sprzet=String(cells[3]||"").trim();
                    const dataOdRaw=toYMD(cells[4]);
                    const dataOd=/^\d{4}-\d{2}-\d{2}$/.test(dataOdRaw)?dataOdRaw:"";
                    const dataDoRaw=toYMD(cells[5]);
                    const dataDo=/^\d{4}-\d{2}-\d{2}$/.test(dataDoRaw)?dataDoRaw:"";
                    const skadRaw=String(cells[9]||"").trim().toLowerCase();
                    const num=v=>{if(typeof v==="number")return v;const n=parseFloat(String(v||"").replace(/\s/g,"").replace(",","."));return isNaN(n)?0:n;};
                    rows.push({pacjent,telefon:String(cells[1]||"").trim(),adres,sprzet,dataOd,dataDo:dataDo||dataOd,kwota:num(cells[6]),zaplacono:num(cells[7]),dowoz:num(cells[8]),skad:skadMap[skadRaw]||"",notatki:String(cells[10]||"").trim()});
                  }
                  setCsvRows(rows);setCsvError(errs.length?"⚠️ "+errs.join("\n"):"");
                  if(importRef.current)importRef.current.value="";
                }catch(ex){setCsvError("Błąd przetwarzania: "+ex.message);setCsvRows([]);}
              };
              const isExcel=f.name.match(/\.(xlsx|xls)$/i);
              if(isExcel){
                const reader=new FileReader();
                reader.onload=ev=>{
                  try{
                    const wb=window.XLSX.read(new Uint8Array(ev.target.result),{type:"array",cellDates:false});
                    let bodyRows=[];
                    wb.SheetNames.forEach(sn=>{
                      const sheetRows=window.XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:""});
                      if(sheetRows.length>1)bodyRows=bodyRows.concat(sheetRows.slice(1)); // pomija nagłówek KAŻDEJ zakładki
                    });
                    processRows([[],...bodyRows]); // sztuczny nagłówek na pozycji 0, dane już bez nagłówków arkuszy
                  }catch(ex){setCsvError("Błąd odczytu Excela: "+ex.message);setCsvRows([]);}
                };
                reader.readAsArrayBuffer(f);
              }else{
                const reader=new FileReader();
                reader.onload=ev=>{
                  const text=ev.target.result;
                  const lines=text.trim().split(/\r?\n/).filter(l=>l.trim());
                  if(lines.length<2){setCsvError("Plik jest pusty lub brak danych");setCsvRows([]);return;}
                  const sep=lines[0].includes(";")?";":",";
                  const rawRows=lines.map(ln=>{const cells=[];let cur="",inQ=false;for(let c=0;c<ln.length;c++){if(ln[c]==='"'){inQ=!inQ;}else if(ln[c]===sep&&!inQ){cells.push(cur.trim().replace(/^"|"$/g,""));cur="";}else cur+=ln[c];}cells.push(cur.trim().replace(/^"|"$/g,""));return cells;});
                  processRows(rawRows);
                };
                reader.readAsText(f,"UTF-8");
              }
            }}/>
            <button onClick={()=>importRef.current&&importRef.current.click()} style={{width:"100%",padding:"10px",borderRadius:10,border:"2px dashed #3E6FB0",background:"transparent",color:"#3E6FB0",fontWeight:600,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>📂 Wybierz plik Excel (.xlsx) lub CSV</button>
          </div>
          {csvError&&<div style={{marginBottom:12,background:"#FFF0F0",borderRadius:10,padding:"10px 12px",fontSize:12,color:"#E05C5C",whiteSpace:"pre-wrap"}}>{csvError}</div>}
          {csvRows.length>0&&<div style={{marginBottom:14}}>
            <div style={{fontSize:13,fontWeight:600,marginBottom:8,color:"#3DAA72"}}>✅ Załadowano {csvRows.length} wierszy:</div>
            <div style={{maxHeight:180,overflowY:"auto",display:"flex",flexDirection:"column",gap:5}}>
              {csvRows.slice(0,25).map((row,i)=><div key={i} style={{background:dk?"#18202F":"#F0F9F5",borderRadius:8,padding:"7px 10px",fontSize:12,display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}}>
                <span style={{fontWeight:600}}>{row.pacjent}</span>
                <span style={{color:"#7A8FA6"}}>{row.dataOd}→{row.dataDo}</span>
                <span style={{color:"#3DAA72",fontWeight:600}}>{row.kwota} zł</span>
                {row.skad&&<span style={{color:"#7C6AF4",fontSize:11}}>({row.skad})</span>}
              </div>)}
              {csvRows.length>25&&<div style={{fontSize:12,color:"#7A8FA6",textAlign:"center",padding:"4px"}}>...i {csvRows.length-25} więcej</div>}
            </div>
          </div>}
          <Btn disabled={csvRows.length===0} style={{width:"100%",justifyContent:"center"}} onClick={()=>{
            const now=Date.now();
            // ta sama osoba + ten sam start: to samo wypożyczenie tylko gdy ten sam sprzęt (albo któraś strona nie ma sprzętu)
            const findExisting=row=>{const m=rentals.filter(r=>(r.patientName||"")===(row.pacjent||"")&&(r.startDate||"")===(row.dataOd||"")&&(!r.equipment||!row.sprzet||r.equipment===row.sprzet));return m.find(r=>r.equipment===row.sprzet)||m[0];};
            const newRentals=[];
            const updatedMap={};
            const financeUpserts=[];
            const seenInBatch=new Set();
            let dupSkipped=0;
            csvRows.forEach((row,i)=>{
              const k=(row.pacjent||"")+"|"+(row.dataOd||"")+"|"+(row.sprzet||"");
              if(seenInBatch.has(k)){dupSkipped++;return;} // ten sam pacjent+data już w tym imporcie — pomija powtórzony wiersz
              seenInBatch.add(k);
              const paid=+row.zaplacono;
              const existing=findExisting(row);
              if(existing){
                const payId=(existing.payments&&existing.payments[0]&&existing.payments[0].id)||(now+i*100+1);
                updatedMap[existing.id]={...existing,
                  phone:row.telefon||existing.phone,
                  address:row.adres||existing.address,
                  equipment:row.sprzet||existing.equipment,
                  endDate:row.dataDo||existing.endDate,
                  amount:row.kwota?+row.kwota:existing.amount,
                  amountPaid:paid||existing.amountPaid,
                  payments:paid>0?[{id:payId,amount:paid,date:row.dataOd}]:(existing.payments||[]),
                  transport:row.dowoz?+row.dowoz:existing.transport,
                  source:row.skad||existing.source,
                  notes:row.notatki||existing.notes};
                if(paid>0)financeUpserts.push({sourceId:"payment-"+payId,date:row.dataOd,amount:paid,description:"Wypożyczenie – "+row.pacjent+" (import)"});
              }else{
                const payId=now+i*100+1;
                newRentals.push({id:now+i*100,patientId:null,patientName:row.pacjent,phone:row.telefon,address:row.adres,equipment:row.sprzet||"",startDate:row.dataOd,endDate:row.dataDo,amount:+row.kwota,amountPaid:paid,payments:paid>0?[{id:payId,amount:paid,date:row.dataOd}]:[],cycles:[],status:"zakończone",renewable:false,startAllDay:true,endAllDay:true,transport:+row.dowoz,source:row.skad,notes:row.notatki});
                if(paid>0)financeUpserts.push({sourceId:"payment-"+payId,date:row.dataOd,amount:paid,description:"Wypożyczenie – "+row.pacjent+" (import)"});
              }
            });
            const updatedCount=Object.keys(updatedMap).length;
            setRentals(rs=>[...newRentals,...rs.map(r=>updatedMap[r.id]||r)]);
            setFinances(fs=>{
              const existingSids=new Set(fs.map(f=>f.sourceId));
              const merged=fs.map(f=>{const u=financeUpserts.find(x=>x.sourceId===f.sourceId);return u?{...f,date:u.date,amount:u.amount,description:u.description}:f;});
              const toAdd=financeUpserts.filter(u=>!existingSids.has(u.sourceId)).map((u,i)=>({id:now+90000+i,sourceId:u.sourceId,date:u.date,type:"przychód",category:"Wypożyczalnia",amount:u.amount,description:u.description}));
              return [...toAdd,...merged];
            });
            setShowImport(false);setCsvRows([]);setCsvError("");
            setToast("Zaimportowano "+newRentals.length+(updatedCount>0?", zaktualizowano "+updatedCount:"")+(dupSkipped>0?", pominięto "+dupSkipped+" duplikatów":"")+" ✅");
          }}>Importuj {csvRows.length > 0 ? csvRows.length+" " : ""}wypożyczeń →</Btn>
        </Modal>}
        {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
      </div>;
    }

