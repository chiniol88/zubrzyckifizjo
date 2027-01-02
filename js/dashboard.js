function nextCycleEnd(r, today) {
  const activeCycles=(r.cycles||[]).filter(c=>!c.cancelled);
  const lastCycle=activeCycles.length?activeCycles.reduce((a,b)=>(b.dueDate||b.month+"-01")>(a.dueDate||a.month+"-01")?b:a):null;
  const lastDue=lastCycle?(lastCycle.dueDate||lastCycle.month+"-01"):null;
  if(lastCycle&&lastDue>=today) return {date:lastDue,cycle:lastCycle};
  let date=lastDue||r.startDate;
  if(!date) return {date:null,cycle:null};
  while(date<today) date=nextCycleDueDate(date);
  return {date,cycle:null};
}

// ── Wydarzenia: zwykłe i cykliczne co tydzień (np. zajęcia dzieci) ──────────────────────────────
// Rekord wydarzenia: {id,title,date,allDay,time,endTime,notes,address, cat:"dzieci"|"", repeat:{days:[getDay],until}|null, skip:[daty]}.
// Wydarzenie cykliczne to JEDEN rekord (date = pierwszy dzień); w kalendarzu rozwijamy go na kolejne dni.
const EVT_DAYS=[{d:1,l:"Pn"},{d:2,l:"Wt"},{d:3,l:"Śr"},{d:4,l:"Cz"},{d:5,l:"Pt"},{d:6,l:"Sb"},{d:0,l:"Nd"}];
const EVT_KID_COLOR="#E0559B";
const evtIsDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"");
const evtBlank=date=>({title:"",date:date||"",allDay:false,time:"10:00",endTime:"",notes:"",address:"",cat:"",repeat:false,days:[],until:"",skip:[],editId:null});
const evtFromRecord=e=>{
  const rep=e&&e.repeat&&Array.isArray(e.repeat.days)&&e.repeat.days.length?e.repeat:null;
  return {title:e.title||"",date:e.date||"",allDay:!!e.allDay,time:e.time||"10:00",endTime:e.endTime||"",notes:e.notes||"",address:e.address||"",cat:e.cat||"",
    repeat:!!rep,days:rep?[...rep.days]:[],until:rep&&evtIsDate(rep.until)?rep.until:"",skip:Array.isArray(e.skip)?e.skip.filter(evtIsDate):[],editId:e.id};
};
const evtToRecord=f=>({title:f.title.trim(),date:f.date,allDay:f.allDay,time:f.allDay?"":f.time,endTime:(f.allDay||!f.endTime)?"":f.endTime,notes:f.notes,address:f.address||"",cat:f.cat||"",
  repeat:f.repeat&&f.days.length?{days:[...f.days].sort((a,b)=>a-b),until:evtIsDate(f.until)?f.until:""}:null,skip:f.repeat&&f.days.length?(f.skip||[]):[]});
// wydarzenia z zakresu dat [from,to] pogrupowane po dniu; cykliczne rozwinięte (każde wystąpienie ma _series:true)
function evtByDay(events,from,to){
  const m={},add=(d,e)=>{(m[d]=m[d]||[]).push(e);};
  (events||[]).forEach(e=>{
    if(!e||typeof e!=="object"||!evtIsDate(e.date))return;
    const rep=e.repeat&&Array.isArray(e.repeat.days)&&e.repeat.days.length?e.repeat:null;
    if(!rep){if(e.date>=from&&e.date<=to)add(e.date,e);return;}
    const until=evtIsDate(rep.until)?rep.until:"",skip=Array.isArray(e.skip)?e.skip:[];
    let d=e.date>from?e.date:from;
    for(let n=0;n<400&&d<=to;n++){
      if(until&&d>until)break;
      if(rep.days.includes(new Date(d+"T12:00:00").getDay())&&!skip.includes(d))add(d,{...e,date:d,_series:true});
      d=addDays(d,1);
    }
  });
  return m;
}

const BDAY_COLOR="#E0A100";
function MiniCalendar({visits,rentals,today,onEditVisit,onAddVisit,onGoToRental,onGoToPatient,onAddRental,events,setEvents,patients,openEvent,onEventOpened}) {
  const dk=useContext(DarkCtx);
  const demo=useDemo();
  const durs=useContext(DurCtx);
  const [calYear,setCalYear]=useState(()=>+today.slice(0,4));
  const [calMonth,setCalMonth]=useState(()=>+today.slice(5,7));
  const [openDay,setOpenDay]=useState(()=>today);
  const [showEvtModal,setShowEvtModal]=useState(false);
  const [evtForm,setEvtForm]=useState(()=>evtBlank(""));
  const [quickRental,setQuickRental]=useState(null);
  // wydarzenie wybrane w wyszukiwarce na pulpicie
  useEffect(()=>{
    if(!openEvent)return;
    setEvtForm(evtFromRecord(openEvent));setShowEvtModal(true);onEventOpened();
  },[openEvent]);
  // Zajęcia dzieci są osobno od reszty dnia (nie mieszają się z Twoimi wpisami). Włączenie/wyłączenie pamiętane na tym urządzeniu.
  const [showKids,setShowKids]=useState(()=>{try{return fzStore.getItem("fizjo-show-kids")!=="0";}catch{return true;}});
  const [kidsOpen,setKidsOpen]=useState(false);
  const toggleKids=()=>setShowKids(v=>{const n=!v;try{fzStore.setItem("fizjo-show-kids",n?"1":"0");}catch{}return n;});
  // Widok kalendarza: miesiąc (jak dotąd), tydzień (oś godzin) albo agenda (lista najbliższych dni). Wybór pamiętany na tym urządzeniu.
  const [view,setView]=useState(()=>{try{const v=fzStore.getItem("fizjo-cal-view");return v==="week"||v==="agenda"?v:"month";}catch{return "month";}});
  const changeView=v=>{setView(v);try{fzStore.setItem("fizjo-cal-view",v);}catch{}};
  const wide=useCalWide();
  const [wkStart,setWkStart]=useState(()=>today);
  const [agStart,setAgStart]=useState(()=>today);

  const daysInMonth=new Date(calYear,calMonth,0).getDate();
  const firstDow=new Date(calYear,calMonth-1,1).getDay();
  const startOffset=(firstDow+6)%7;
  const monthStr=calYear+"-"+String(calMonth).padStart(2,"0");
  const prevMonthStr=calMonth===1?`${calYear-1}-12`:`${calYear}-${String(calMonth-1).padStart(2,"0")}`;
  const nextMonthStr=calMonth===12?`${calYear+1}-01`:`${calYear}-${String(calMonth+1).padStart(2,"0")}`;
  const prevMonthDays=new Date(calYear,calMonth-1,0).getDate();

  const wkDays=useMemo(()=>wide?Array.from({length:7},(_,i)=>addDays(calMondayOf(wkStart),i)):Array.from({length:3},(_,i)=>addDays(wkStart,i)),[wkStart,wide]);
  const agDays=useMemo(()=>Array.from({length:14},(_,i)=>addDays(agStart,i)),[agStart]);
  const rangeDays=view==="week"?wkDays:view==="agenda"?agDays:[];
  // miesiące, z których potrzebne są wpisy: sąsiednie miesiące widoku miesiąca + miesiące dni z tygodnia/agendy
  const needMonths=useMemo(()=>{const st=new Set([prevMonthStr,monthStr,nextMonthStr]);rangeDays.forEach(d=>st.add(d.slice(0,7)));return [...st].sort();},[prevMonthStr,monthStr,nextMonthStr,view,wkStart,agStart,wide]);
  const shiftRange=n=>{if(view==="week")setWkStart(s=>wide?addDays(calMondayOf(s),7*n):addDays(s,3*n));else setAgStart(s=>addDays(s,14*n));};
  const prevMonth=()=>{if(calMonth===1){setCalYear(y=>y-1);setCalMonth(12);}else setCalMonth(m=>m-1);setOpenDay(null);};
  const nextMonth=()=>{if(calMonth===12){setCalYear(y=>y+1);setCalMonth(1);}else setCalMonth(m=>m+1);setOpenDay(null);};

  const rentalEventsByDay=useMemo(()=>{
    const m={};
    const add=(dateStr,ev)=>{if(!m[dateStr])m[dateStr]=[];m[dateStr].push(ev);};
    const visibleMonths=needMonths;
    rentals.forEach(r=>{
      if(r.status==="zakończone"&&!visibleMonths.some(ms=>(r.startDate||"").startsWith(ms))&&!visibleMonths.some(ms=>(r.endDate||"").startsWith(ms))&&!visibleMonths.some(ms=>(r.plannedReturn||"").startsWith(ms)))return;
      if(!r.renewable){
        if(visibleMonths.some(ms=>(r.startDate||"").startsWith(ms)))add(r.startDate,{type:"start",r});
        if(!r.plannedReturn&&visibleMonths.some(ms=>(r.endDate||"").startsWith(ms)))add(r.endDate,{type:"end",r});
        if(r.plannedReturn&&visibleMonths.some(ms=>r.plannedReturn.startsWith(ms)))add(r.plannedReturn,{type:"plannedReturn",r});
      } else {
        // Pierwszy okres (data = start wypożyczenia) to w kalendarzu Wydanie sprzętu, nie "opłata cykliczna" —
        // pokazuje konkretną godzinę/całodniowość dostawy, kolejne okresy to już realne przypomnienia o opłacie
        (r.cycles||[]).filter(c=>!c.cancelled&&(c.dueDate||c.month+"-01")!==r.startDate).forEach(c=>{
          const cd=c.dueDate||c.month+"-01";
          if(visibleMonths.includes(cd.slice(0,7))){
            add(cd,{type:"cycle",c,r});
          }
        });
        if(visibleMonths.some(ms=>(r.startDate||"").startsWith(ms))){
          add(r.startDate,{type:"start",r});
        }
        if(r.plannedReturn&&visibleMonths.some(ms=>r.plannedReturn.startsWith(ms))){
          add(r.plannedReturn,{type:"plannedReturn",r});
        }
        if(r.status==="aktywne"&&!r.reserved&&!r.plannedReturn){
          // Podgląd kolejnego okresu — liczony na bieżąco, nigdy nie zapisywany, znika sam gdy wypożyczenie się kończy
          const activeCycles=(r.cycles||[]).filter(c=>!c.cancelled);
          const anchor=activeCycles.length?activeCycles.reduce((a,b)=>(b.dueDate||b.month+"-01")>(a.dueDate||a.month+"-01")?b:a):null;
          const anchorDate=anchor?(anchor.dueDate||anchor.month+"-01"):r.startDate;
          const previewDate=anchorDate?nextCycleDueDate(anchorDate):null;
          if(previewDate&&!activeCycles.some(c=>(c.dueDate||c.month+"-01")===previewDate)&&visibleMonths.includes(previewDate.slice(0,7))){
            add(previewDate,{type:"cyclePreview",r});
          }
        }
      }
    });
    return m;
  },[rentals,monthStr,prevMonthStr,nextMonthStr,today,needMonths]);

  const visitsByDay=useMemo(()=>{
    const m={};
    const visibleMonths=needMonths;
    visits.filter(v=>v.date&&visibleMonths.some(ms=>v.date.startsWith(ms))).forEach(v=>{
      if(!m[v.date])m[v.date]=[];
      m[v.date].push(v);
    });
    return m;
  },[visits,monthStr,prevMonthStr,nextMonthStr,needMonths]);

  const eventsByDay=useMemo(()=>{
    return evtByDay(events,needMonths[0]+"-01",needMonths[needMonths.length-1]+"-31");
  },[events,monthStr,prevMonthStr,nextMonthStr,needMonths]);

  const saveEvt=()=>{
    if(!evtForm.title.trim()||!evtForm.date)return;
    if(evtForm.repeat&&evtForm.days.length===0){alert("Wybierz co najmniej jeden dzień tygodnia.");return;}
    if(evtForm.repeat&&evtIsDate(evtForm.until)&&evtForm.until<evtForm.date){alert("Data końca powtarzania jest wcześniejsza niż data początku — popraw datę.");return;}
    if(!evtForm.allDay&&evtForm.endTime&&evtForm.endTime<=evtForm.time){alert("Godzina zakończenia musi być późniejsza niż godzina rozpoczęcia.");return;}
    const rec=evtToRecord(evtForm);
    if(evtForm.editId){
      setEvents(es=>(es||[]).map(e=>e&&e.id===evtForm.editId?{...e,...rec}:e));
    } else {
      setEvents(es=>[...(es||[]),{id:Date.now(),...rec}]);
    }
    setShowEvtModal(false);
  };

  // Wpisy dnia w jednolitej postaci dla widoków Tydzień i Agenda (godziny w minutach; null = bez godziny / cały dzień)
  const bdays=useMemo(()=>birthdayMap(patients),[patients]);
  const itemsFor=React.useCallback(ds=>{
    const out=birthdaysOn(bdays,ds).map(({p,age})=>({key:"bd"+p.id,kind:"birthday",allDay:true,start:null,end:null,title:"🎂 "+(demo?"Pacjent":p.name),sub:"Urodziny"+(age&&!demo?" · kończy "+yearsPl(age):""),color:BDAY_COLOR,done:false,open:()=>onGoToPatient(p.id)}));
    (visitsByDay[ds]||[]).forEach(v=>{
      const s=v.allDay?null:hmToMin(v.time);
      out.push({key:"v"+v.id,kind:"visit",allDay:s===null,start:s,end:s===null?null:hmToMin(calEnd(durs,"visit",v.time,v.endTime)),title:demo?"Pacjent":(v.patientName||"Wizyta"),sub:"",color:"#3DAA72",done:visitStatus(v)==="zakończona",open:()=>onEditVisit(v)});
    });
    (rentalEventsByDay[ds]||[]).forEach((ev,i)=>{
      const r=ev.r,t=ev.type;
      const label=t==="start"?"📦 Wydanie":t==="end"?"🔙 Zwrot":t==="plannedReturn"?"🔙 Odbiór":t==="cycle"?"💳 Opłata":"👀 Podgląd";
      const noTime=t==="cycle"||t==="cyclePreview";
      const allDay=noTime||(t==="start"?(r.startAllDay||r.allDay):t==="end"?(r.endAllDay||r.allDay):(r.plannedReturnAllDay!==false));
      const time=t==="start"?r.startTime:t==="end"?r.endTime:t==="plannedReturn"?(r.plannedReturnTime||"10:00"):"";
      const until=t==="start"?r.startUntil:t==="end"?r.endUntil:r.plannedReturnUntil;
      const kind=t==="start"?"delivery":"pickup";
      const s=allDay?null:hmToMin(time);
      out.push({key:"r"+r.id+"-"+t+"-"+i,kind:"rental",allDay:s===null,start:s,end:s===null?null:hmToMin(calEnd(durs,kind,time,until)),title:label+" · "+(demo?"Pacjent":(r.patientName||"")),sub:r.equipment||"❓ Do ustalenia",color:t==="cyclePreview"?"#9AA8BC":"#7C6AF4",done:r.status==="zakończone",open:()=>setQuickRental(r)});
    });
    (eventsByDay[ds]||[]).forEach((ev,i)=>{
      const kid=ev.cat==="dzieci";if(kid&&!showKids)return;
      const s=ev.allDay?null:hmToMin(ev.time);
      const base=(events||[]).find(x=>x&&x.id===ev.id)||ev;
      out.push({key:"e"+ev.id+"-"+ds+"-"+i,kind:"event",allDay:s===null,start:s,end:s===null?null:hmToMin(calEnd(durs,"event",ev.time,ev.endTime)),title:(kid?"👧 ":"")+(demo?"Wydarzenie":ev.title),sub:ev.notes&&!demo?ev.notes:"",color:kid?EVT_KID_COLOR:"#F4A261",done:false,open:()=>{setEvtForm(evtFromRecord(base));setShowEvtModal(true);}});
    });
    return out;
  },[visitsByDay,rentalEventsByDay,eventsByDay,bdays,showKids,demo,durs,events,onEditVisit]);

  // jeden wiersz wydarzenia (zwykłego albo wystąpienia serii) w liście dnia
  const renderEvt=(ev,timed)=>{
    const kid=ev.cat==="dzieci";
    const base=(events||[]).find(x=>x&&x.id===ev.id)||ev;
    return <div key={(timed?"e":"ad-e")+ev.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`}}>
      <div style={{display:"flex",alignItems:"center",gap:10,flex:1}}>
        <div style={{width:6,height:6,borderRadius:timed?"50%":2,background:kid?EVT_KID_COLOR:"#F4A261",flexShrink:0}}/>
        <div>
          <div style={{fontWeight:600,fontSize:14,color:dk?"#E8F5F5":"#1C2B3A"}}>
            {timed?calRange(durs,"event",ev.time,ev.endTime)+" · ":"🗓 "}{demo?"Wydarzenie":ev.title}
            {kid&&<span style={{marginLeft:6,fontSize:10,fontWeight:700,color:"#fff",background:EVT_KID_COLOR,borderRadius:6,padding:"1px 6px",verticalAlign:"middle"}}>Dzieci</span>}
            {ev._series&&<span title="Powtarza się co tydzień" style={{marginLeft:6,fontSize:12}}>🔁</span>}
          </div>
          {ev.notes&&<div style={{fontSize:12,color:"#7A8FA6",whiteSpace:"pre-wrap"}}>{maskText(demo,ev.notes)}</div>}
        </div>
      </div>
      <div style={{display:"flex",gap:4,alignItems:"center"}}>
        <button onClick={()=>{setEvtForm(evtFromRecord(base));setShowEvtModal(true);}} style={{background:"none",border:"none",cursor:"pointer",fontSize:14,color:"#7A8FA6",padding:"2px 4px"}}>✏️</button>
        {ev._series
          ? <button title="Pomiń tylko ten dzień" onClick={()=>{if(!window.confirm("Pominąć to wydarzenie tylko w dniu "+cpmDate(ev.date)+"?\n\nPozostałe dni serii zostają."))return;setEvents(es=>(es||[]).map(e=>e&&e.id===ev.id?{...e,skip:[...(Array.isArray(e.skip)?e.skip:[]),ev.date]}:e));}} style={{background:"none",border:"none",cursor:"pointer",fontSize:13,color:"#E05C5C",padding:"2px 4px",fontFamily:"inherit",fontWeight:700}}>pomiń</button>
          : <button onClick={()=>setEvents(es=>(es||[]).filter(e=>e.id!==ev.id))} style={{background:"none",border:"none",cursor:"pointer",fontSize:14,color:"#E05C5C",padding:"2px 4px"}}>×</button>}
      </div>
    </div>;
  };

  const DOW=["Pn","Wt","Śr","Cz","Pt","Sb","Nd"];
  const cells=[];
  const leading=startOffset+7;
  for(let i=0;i<leading;i++)cells.push({d:prevMonthDays-leading+1+i,overflow:"prev",ms:prevMonthStr});
  for(let d=1;d<=daysInMonth;d++)cells.push({d,overflow:null,ms:monthStr});
  const trailing=(7-cells.length%7)%7+7;
  for(let d=1;d<=trailing;d++)cells.push({d,overflow:"next",ms:nextMonthStr});

  const holidays=useMemo(()=>new Map([...getHolidays(calYear-1),...getHolidays(calYear),...getHolidays(calYear+1)]),[calYear]);

  const openDateStr=openDay||null;
  const dayVisits=openDay?(visitsByDay[openDay]||[]).sort((a,b)=>(a.time||"").localeCompare(b.time||"")):[];
  const dayRentals=openDay?(rentalEventsByDay[openDay]||[]):[];
  const dayBdays=openDay?birthdaysOn(bdays,openDay):[];
  const dayEvAll=openDay?(eventsByDay[openDay]||[]):[];
  const dayEvents=dayEvAll.filter(e=>e.cat!=="dzieci");
  const dayKids=showKids?dayEvAll.filter(e=>e.cat==="dzieci").slice().sort((a,b)=>(a.allDay?"":a.time||"").localeCompare(b.allDay?"":b.time||"")):[];
  const dayAllDay=[
    ...dayEvents.filter(e=>e.allDay).map(x=>({_kind:"event",e:x})),
    ...dayVisits.filter(v=>v.allDay).map(v=>({_kind:"visit",v})),
    ...dayRentals.filter(ev=>(ev.type==="start"?(ev.r.startAllDay||ev.r.allDay):ev.type==="end"?(ev.r.endAllDay||ev.r.allDay):ev.type==="plannedReturn"?(ev.r.plannedReturnAllDay!==false):false)).map(ev=>({_kind:"rental",ev}))
  ].sort((a,b)=>{
    const ta=a._kind==="event"?a.e.title:a._kind==="visit"?a.v.patientName:a.ev.r.patientName;
    const tb=b._kind==="event"?b.e.title:b._kind==="visit"?b.v.patientName:b.ev.r.patientName;
    return ta.localeCompare(tb);
  });
  const dayTimedAll=openDay?[
    ...dayVisits.filter(v=>!v.allDay).map(v=>({_kind:"visit",_time:v.time||"00:00",v})),
    ...dayEvents.filter(e=>!e.allDay).map(e=>({_kind:"event",_time:e.time||"00:00",e})),
    ...dayRentals.filter(ev=>!(ev.type==="start"?(ev.r.startAllDay||ev.r.allDay):ev.type==="end"?(ev.r.endAllDay||ev.r.allDay):ev.type==="plannedReturn"?(ev.r.plannedReturnAllDay!==false):false)).map(ev=>({_kind:"rental",_time:ev.type==="start"?(ev.r.startTime||"00:00"):ev.type==="end"?(ev.r.endTime||"00:00"):ev.type==="plannedReturn"?(ev.r.plannedReturnTime||"00:00"):"00:00",ev}))
  ].sort((a,b)=>a._time.localeCompare(b._time)):[];

  const navBtn={background:"#D9E2F0",border:"none",borderRadius:8,width:28,height:28,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"};
  return <div style={{marginTop:16}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:700}}>Kalendarz</div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <button onClick={toggleKids} title={showKids?"Ukryj zajęcia dzieci":"Pokaż zajęcia dzieci"} aria-pressed={showKids} style={{background:showKids?"#FDEBF4":"#EFF3FA",border:`1.5px solid ${showKids?EVT_KID_COLOR:"#D9E2F0"}`,borderRadius:8,height:28,padding:"0 8px",cursor:"pointer",fontSize:12,fontWeight:700,color:showKids?EVT_KID_COLOR:"#7A8FA6",fontFamily:"inherit",opacity:showKids?1:.8}}>👧 {showKids?"wł.":"wył."}</button>
        {view==="month"&&<>
          <button onClick={prevMonth} style={navBtn}>‹</button>
          <span style={{fontSize:13,fontWeight:600,color:"#1C2B3A",minWidth:100,textAlign:"center",textTransform:"capitalize"}}>{new Date(calYear,calMonth-1,15).toLocaleDateString("pl-PL",{month:"long",year:"numeric"})}</span>
          <button onClick={nextMonth} style={navBtn}>›</button>
        </>}
      </div>
    </div>
    <div role="tablist" aria-label="Widok kalendarza" style={{display:"flex",gap:4,background:dk?"#18202F":"#E9EEF6",borderRadius:12,padding:3,marginBottom:10}}>
      {[{v:"month",l:"Miesiąc"},{v:"week",l:"Tydzień"},{v:"agenda",l:"Agenda"}].map(o=><button key={o.v} role="tab" aria-selected={view===o.v} onClick={()=>changeView(o.v)} style={{flex:1,border:"none",borderRadius:9,padding:"7px 0",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",background:view===o.v?(dk?"#3E6FB0":"#fff"):"transparent",color:view===o.v?(dk?"#fff":"#1C2B3A"):"#7A8FA6",boxShadow:view===o.v&&!dk?"0 1px 4px rgba(16,40,40,.12)":"none"}}>{o.l}</button>)}
    </div>
    {view!=="month"&&<div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,marginBottom:10}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <button onClick={()=>shiftRange(-1)} aria-label="Wstecz" style={navBtn}>‹</button>
        <span style={{fontSize:13,fontWeight:600,color:dk?"#E8F5F5":"#1C2B3A",minWidth:130,textAlign:"center"}}>{calRangeLabel(rangeDays)}</span>
        <button onClick={()=>shiftRange(1)} aria-label="Dalej" style={navBtn}>›</button>
      </div>
      <button onClick={()=>{setWkStart(today);setAgStart(today);if(view==="week")setOpenDay(today);}} style={{background:"#EFF3FA",border:"1.5px solid #D9E2F0",borderRadius:8,height:28,padding:"0 10px",cursor:"pointer",fontSize:12,fontWeight:700,color:"#3E6FB0",fontFamily:"inherit"}}>Dziś</button>
    </div>}

    {view==="week"&&<CalWeekView days={wkDays} itemsFor={itemsFor} today={today} holidays={holidays} openDay={openDay} onPickDay={ds=>setOpenDay(openDay===ds?null:ds)}/>}
    {view==="agenda"&&<>
      <div style={{display:"flex",gap:6,marginBottom:8}}>
        <button onClick={()=>{setEvtForm(evtBlank(today));setShowEvtModal(true);}} style={{flex:1,background:"#FFF4E8",color:"#F4A261",border:"none",borderRadius:10,padding:"8px 0",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Wydarzenie</button>
        <button onClick={()=>onAddVisit(today)} style={{flex:1,background:"#3DAA72",color:"#fff",border:"none",borderRadius:10,padding:"8px 0",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Wizyta</button>
        {onAddRental&&<button onClick={()=>onAddRental(today)} style={{flex:1,background:"#7C6AF4",color:"#fff",border:"none",borderRadius:10,padding:"8px 0",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Sprzęt</button>}
      </div>
      <CalAgenda days={agDays} itemsFor={itemsFor} today={today} holidays={holidays}/>
    </>}

    {view==="month"&&<div style={{background:dk?"#18202F":"#fff",borderRadius:16,padding:"12px 10px",boxShadow:dk?"0 2px 14px rgba(0,0,0,.22)":"0 2px 14px rgba(16,40,40,.06)"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",marginBottom:6}}>
        {DOW.map((d,i)=><div key={d} style={{textAlign:"center",fontSize:11,fontWeight:700,color:i>=5?(dk?"#F4A261":"#D0622A"):"#7A8FA6",padding:"2px 0"}}>{d}</div>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
        {cells.map(({d,overflow,ms},i)=>{
          const isOverflow=overflow!==null;
          const dateStr=ms+"-"+String(d).padStart(2,"0");
          const vc=(visitsByDay[dateStr]||[]).length;
          const rc=(rentalEventsByDay[dateStr]||[]).length;
          const evs=eventsByDay[dateStr]||[];
          const ec=evs.filter(e=>e.cat!=="dzieci").length;
          const kc=showKids?evs.filter(e=>e.cat==="dzieci").length:0;
          const isToday=dateStr===today;
          const isOpen=dateStr===openDay;
          const colIndex=i%7;
          const isWeekend=colIndex>=5;
          const isHoliday=holidays.has(dateStr);
          const bd=birthdaysOn(bdays,dateStr).length>0;
          const overflowColor=dk?"#8FA3B8":"#7A8FA6";
          const normalBg=isHoliday?(dk?"#5A0A0A":"#FCCFCF"):isWeekend?(dk?"rgba(244,162,97,0.22)":"rgba(244,162,97,0.28)"):"transparent";
          const normalColor=isHoliday?"#B71C1C":isWeekend?(dk?"#F4A261":"#C0622A"):(dk?"#C8E8E8":"#1C2B3A");
          return <div key={dateStr} onClick={()=>setOpenDay(isOpen?null:dateStr)} style={{position:"relative",display:"flex",flexDirection:"column",alignItems:"center",padding:"5px 2px",borderRadius:10,cursor:"pointer",opacity:isOverflow?0.7:1,background:isOpen?"#3E6FB0":isToday?(dk?"#0A3030":"#E1E9F5"):normalBg}}>
            <span style={{fontSize:13,fontWeight:isToday||isOpen?700:400,color:isOpen?"#fff":isToday?"#3E6FB0":isOverflow?overflowColor:normalColor}}>{isOverflow&&d===1?d+"."+ms.slice(5):d}</span>
            {bd&&<span aria-label="Urodziny" style={{position:"absolute",top:1,right:2,fontSize:10,lineHeight:1.2}}>🎂</span>}
            <div style={{display:"flex",gap:2,marginTop:2,minHeight:6}}>
              {vc>0&&[...Array(Math.min(vc,2))].map((_,j)=><div key={"v"+j} style={{width:4,height:4,borderRadius:"50%",background:isOpen?"rgba(255,255,255,.8)":"#3DAA72"}}/>)}
              {rc>0&&[...Array(Math.min(rc,2))].map((_,j)=><div key={"r"+j} style={{width:4,height:4,borderRadius:"50%",background:isOpen?"rgba(255,255,255,.6)":"#7C6AF4"}}/>)}
              {ec>0&&evs.filter(e=>e.cat!=="dzieci").slice(0,2).map((ev,j)=><div key={"e"+j} style={{width:4,height:4,borderRadius:"50%",background:isOpen?"rgba(255,255,255,.6)":"#F4A261"}}/>)}
              {kc>0&&<div key="k" style={{width:4,height:4,borderRadius:"50%",background:isOpen?"rgba(255,255,255,.45)":EVT_KID_COLOR,opacity:.75}}/>}
            </div>
          </div>;
        })}
      </div>
      <div style={{display:"flex",gap:12,marginTop:10,paddingTop:8,borderTop:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`,justifyContent:"center",flexWrap:"wrap"}}>
        <span style={{fontSize:11,color:"#7A8FA6",display:"flex",alignItems:"center",gap:4}}><span style={{width:8,height:8,borderRadius:"50%",background:"#3DAA72",display:"inline-block"}}/>Wizyty</span>
        <span style={{fontSize:11,color:"#7A8FA6",display:"flex",alignItems:"center",gap:4}}><span style={{width:8,height:8,borderRadius:"50%",background:"#7C6AF4",display:"inline-block"}}/>Wypożyczenia</span>
        <span style={{fontSize:11,color:"#7A8FA6",display:"flex",alignItems:"center",gap:4}}><span style={{width:8,height:8,borderRadius:"50%",background:"#F4A261",display:"inline-block"}}/>Wydarzenia</span>
        {bdays.size>0&&<span style={{fontSize:11,color:"#7A8FA6"}}>🎂 Urodziny</span>}
      </div>
    </div>}

    {openDay&&view!=="agenda"&&<div style={{marginTop:8,background:dk?"#18202F":"#fff",borderRadius:16,padding:"14px 16px",boxShadow:dk?"0 2px 14px rgba(0,0,0,.22)":"0 2px 14px rgba(16,40,40,.06)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontWeight:700,fontSize:14,color:dk?"#E8F5F5":"#1C2B3A"}}>{new Date(openDateStr+"T12:00:00").toLocaleDateString("pl-PL",{weekday:"long",day:"numeric",month:"long"})}</div>
        <div style={{display:"flex",gap:6}}>
          <button onClick={()=>{setEvtForm(evtBlank(openDateStr));setShowEvtModal(true);}} style={{background:"#FFF4E8",color:"#F4A261",border:"none",borderRadius:10,padding:"6px 12px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Wydarzenie</button>
          <button onClick={()=>onAddVisit(openDateStr)} style={{background:"#3DAA72",color:"#fff",border:"none",borderRadius:10,padding:"6px 12px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Wizyta</button>
          {onAddRental&&<button onClick={()=>onAddRental(openDateStr)} style={{background:"#7C6AF4",color:"#fff",border:"none",borderRadius:10,padding:"6px 12px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Sprzęt</button>}
        </div>
      </div>

      {openDateStr&&holidays.has(openDateStr)&&<div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`,marginBottom:2}}>
        <span style={{fontSize:16}}>🔴</span>
        <span style={{fontWeight:700,fontSize:14,color:"#B71C1C"}}>{holidays.get(openDateStr)}</span>
      </div>}

      {dayBdays.map(({p,age})=><div key={"bd"+p.id} onClick={()=>onGoToPatient(p.id)} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`,marginBottom:2,cursor:"pointer"}}>
        <span style={{fontSize:16}}>🎂</span>
        <span style={{fontWeight:700,fontSize:14,color:dk?"#E8F5F5":"#1C2B3A"}}>{demo?"Pacjent":p.name}</span>
        {age&&!demo&&<span style={{fontSize:12,color:"#7A8FA6"}}>kończy {yearsPl(age)}</span>}
      </div>)}

      {dayAllDay.length===0&&dayTimedAll.length===0&&dayKids.length===0&&dayBdays.length===0&&
        <div style={{fontSize:13,color:"#7A8FA6",textAlign:"center",padding:"10px 0"}}>Brak zdarzeń tego dnia</div>}

      {dayAllDay.map((item,idx)=>{
        if(item._kind==="event")return renderEvt(item.e,false);
        if(item._kind==="visit"){const v=item.v;const pat=(patients||[]).find(p=>p.id===v.patientId);const addr=pat?.address||"";return <div key={"ad-v"+v.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`}}>
          <div onClick={()=>onEditVisit(v)} style={{display:"flex",alignItems:"center",gap:10,flex:1,cursor:"pointer"}}>
            <div style={{width:6,height:6,borderRadius:2,background:"#3DAA72",flexShrink:0}}/>
            <div><div style={{fontWeight:600,fontSize:14,color:dk?"#E8F5F5":"#1C2B3A"}}>🗓 {demo?"Pacjent":v.patientName}</div>{addr&&<div style={{fontSize:12,color:"#7A8FA6"}}>📍 {maskAddr(demo,addr)}</div>}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <Badge color={visitStatus(v)==="zakończona"?"#3DAA72":"#3E6FB0"}>{visitStatus(v)}</Badge>
          </div>
        </div>;}
        if(item._kind==="rental"){const ev=item.ev;const label=ev.type==="start"?"📦 Wydanie":ev.type==="end"?"🔙 Zwrot":ev.type==="plannedReturn"?"🔙 Planowany odbiór":"🔄 Opłata";
          const totalAmt2=(+ev.r.amount||0)+calcExtDue(ev.r);
          const totalPaid2=calcRentalPaid(ev.r);
          const trC2=transportCharge(ev.r),remaining2=totalAmt2-totalPaid2+transportDue(ev.r);
          const isEndType=ev.type==="end"||ev.type==="plannedReturn";
          const isPaidEnd=isEndType&&remaining2<=0;
          const adSub=ev.r.renewable?null:isEndType?(remaining2>0?`do zapłaty: ${maskAmt(demo,remaining2)} zł`:`✅ Opłacono: ${maskAmt(demo,totalAmt2+trC2)} zł`):ev.type==="start"?maskAmt(demo,totalAmt2)+" zł"+(trC2>0?" + transport "+maskAmt(demo,trC2)+" zł":""):null;
          return <div key={"ad-r"+idx} onClick={()=>setQuickRental(ev.r)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`,cursor:"pointer"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,flex:1}}>
            <div style={{width:6,height:6,borderRadius:2,background:"#7C6AF4",flexShrink:0}}/>
            <div><div style={{fontWeight:600,fontSize:14,color:dk?"#E8F5F5":"#1C2B3A"}}>🗓 {label} · {demo?"Pacjent":ev.r.patientName}{isNoName(ev.r)&&<> <NoNameBadge/></>}</div>{ev.r.address&&<div style={{fontSize:12,color:"#7A8FA6"}}>📍 {maskAddr(demo,ev.r.address)}</div>}<div style={{fontSize:12,color:"#7A8FA6"}}>{ev.r.equipment||"❓ Do ustalenia"}</div></div>
          </div>
          <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
            {adSub&&<Badge color={isPaidEnd?"#3DAA72":isEndType?"#F4A261":"#7C6AF4"}>{adSub}</Badge>}
            {ev.r.status==="zakończone"&&<Badge color="#3DAA72">✅ Zwrócono</Badge>}
          </div>
        </div>;}
        return null;
      })}

      {dayTimedAll.map((item,idx)=>{
        if(item._kind==="visit"){const v=item.v;const pat=(patients||[]).find(p=>p.id===v.patientId);const addr=pat?.address||"";return <div key={"v"+v.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`}}>
          <div onClick={()=>onEditVisit(v)} style={{display:"flex",alignItems:"center",gap:10,flex:1,cursor:"pointer"}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:"#3DAA72",flexShrink:0}}/>
            <div><div style={{fontWeight:600,fontSize:14,color:dk?"#E8F5F5":"#1C2B3A"}}>{calRange(durs,"visit",v.time,v.endTime)} · {demo?"Pacjent":v.patientName}</div>{addr&&<div style={{fontSize:12,color:"#7A8FA6"}}>📍 {maskAddr(demo,addr)}</div>}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{textAlign:"right"}}><div style={{fontWeight:600,fontSize:13,marginBottom:3,color:dk?"#E8F5F5":"#1C2B3A"}}>{maskAmt(demo,v.price)} zł</div><Badge color={visitStatus(v)==="zakończona"?"#3DAA72":"#3E6FB0"}>{visitStatus(v)}</Badge></div>
          </div>
        </div>;}
        if(item._kind==="event")return renderEvt(item.e,true);
        if(item._kind==="rental"){const ev=item.ev;
          const label=ev.type==="start"?"📦 Wydanie":ev.type==="end"?"🔙 Zwrot":ev.type==="plannedReturn"?"🔙 Planowany odbiór":ev.type==="cycle"?"💳 Opłata cykliczna":ev.type==="cyclePreview"?"👀 Podgląd":"🔄 Opłata";
          const isEndType2=ev.type==="end"||ev.type==="plannedReturn";
          const totalAmt=(+ev.r.amount||0)+calcExtDue(ev.r);
          const totalPaid=calcRentalPaid(ev.r);
          const trC=transportCharge(ev.r),remaining=totalAmt-totalPaid+transportDue(ev.r);
          const isPaidEnd2=isEndType2&&remaining<=0;
          // Okres cykliczny, którego termin jeszcze nie nadszedł, nie jest "zaległy" — nie ma co go pokazywać na czerwono
          const cycleFuture=ev.type==="cycle"&&!ev.c.paid&&!ev.c.cancelled&&(ev.c.dueDate||ev.c.month+"-01")>today;
          const color=isPaidEnd2?"#3DAA72":isEndType2?"#F4A261":ev.type==="cycle"?(ev.c.cancelled?"#7A8FA6":ev.c.paid?"#3DAA72":cycleFuture?"#7C6AF4":"#E05C5C"):ev.type==="cyclePreview"?"#7A8FA6":"#7C6AF4";
          const endSub=remaining>0?`do zapłaty: ${maskAmt(demo,remaining)} zł`:`✅ Opłacono: ${maskAmt(demo,totalAmt+trC)} zł`;
          const sub=ev.type==="cycle"?(ev.c.cancelled?"anulowany":ev.c.paid?`opłacono ${maskAmt(demo,ev.c.amount)} zł`:cycleFuture?`zaplanowane: ${maskAmt(demo,ev.c.amount)} zł`:`do opłacenia ${maskAmt(demo,ev.c.amount)} zł`):ev.type==="cyclePreview"?`~${maskAmt(demo,ev.r.amount||0)} zł`:isEndType2?endSub:maskAmt(demo,totalAmt)+" zł"+(trC>0?" + transport "+maskAmt(demo,trC)+" zł":"");
          const timeLabel=ev.type==="start"?calRange(durs,"delivery",ev.r.startTime,ev.r.startUntil):ev.type==="end"?calRange(durs,"pickup",ev.r.endTime,ev.r.endUntil):ev.type==="plannedReturn"?(ev.r.plannedReturnAllDay===false?calRange(durs,"pickup",ev.r.plannedReturnTime||"10:00",ev.r.plannedReturnUntil):""):"";

          const icsStart=ev.type==="start"?ev.r.startDate+"T"+(ev.r.startTime||"10:00"):ev.type==="plannedReturn"?ev.r.plannedReturn+"T"+(ev.r.plannedReturnTime||"10:00"):ev.r.endDate+"T"+(ev.r.endTime||"10:00");
          const icsEnd=ev.type==="start"?ev.r.startDate+"T"+(ev.r.startTime||"10:00"):ev.type==="plannedReturn"?ev.r.plannedReturn+"T"+(ev.r.plannedReturnTime||"10:00"):ev.r.endDate+"T"+(ev.r.endTime||"10:00");
          return <div key={"r"+idx} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`}}>
            <div onClick={()=>setQuickRental(ev.r)} style={{display:"flex",alignItems:"center",gap:10,flex:1,cursor:"pointer"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#7C6AF4",flexShrink:0}}/>
              <div><div style={{fontWeight:600,fontSize:14,color:dk?"#E8F5F5":"#1C2B3A"}}>{timeLabel?timeLabel+" · ":""}{label} · {demo?"Pacjent":ev.r.patientName}{isNoName(ev.r)&&<> <NoNameBadge/></>}</div><div style={{fontSize:12,color:"#7A8FA6"}}>{ev.r.equipment||"❓ Do ustalenia"}{ev.r.address?" · 📍"+maskAddr(demo,ev.r.address):""}</div></div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                {sub&&<Badge color={color}>{sub}</Badge>}
                {ev.r.status==="zakończone"&&<Badge color="#3DAA72">✅ Zwrócono</Badge>}
              </div>
            </div>
          </div>;
        }
        return null;
      })}
      {dayKids.length>0&&<div style={{marginTop:6,borderTop:`1px dashed ${dk?"#2A3A56":"#E3DDEA"}`,paddingTop:4}}>
        <button onClick={()=>setKidsOpen(o=>!o)} style={{width:"100%",display:"flex",alignItems:"center",gap:8,background:"none",border:"none",padding:"8px 0",cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:EVT_KID_COLOR,flexShrink:0}}/>
          <span style={{fontSize:13,fontWeight:700,color:EVT_KID_COLOR}}>Zajęcia dzieci ({dayKids.length})</span>
          {!kidsOpen&&<span style={{fontSize:12,color:"#7A8FA6",flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{dayKids.map(e=>e.allDay?"cały dzień":calRange(durs,"event",e.time,e.endTime)).join(" · ")}</span>}
          <span style={{fontSize:11,color:"#7A8FA6",marginLeft:"auto"}}>{kidsOpen?"▲":"▼"}</span>
        </button>
        {kidsOpen&&dayKids.map(ev=>renderEvt(ev,!ev.allDay))}
      </div>}
    </div>}

    {quickRental&&(()=>{const r=quickRental;
      const totalAmt=r.renewable?(+r.amount||0):(+r.amount||0)+calcExtDue(r);
      const totalPaid=calcRentalPaid(r);
      const trC=transportCharge(r),trPaid=calcTransportPaid(r),remaining=totalAmt-totalPaid+transportDue(r);
      const statusColor=r.status==="aktywne"?"#3DAA72":r.status==="zakończone"?"#7A8FA6":"#F4A261";
      return <Modal title="Podgląd wypożyczenia" onClose={()=>setQuickRental(null)}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={{fontSize:18,fontWeight:700,color:dk?"#E8F5F5":"#1C2B3A"}}>{demo?"Pacjent":r.patientName}{isNoName(r)&&<div style={{marginTop:4}}><NoNameBadge/></div>}</div>
          <Badge color={statusColor}>{r.status}</Badge>
        </div>
        <div style={{background:dk?"#1A2840":"#F7FAFC",borderRadius:12,padding:"12px 14px",marginBottom:12,display:"flex",flexDirection:"column",gap:8}}>
          <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:15}}>📦</span><span style={{fontWeight:600,color:dk?"#E8F5F5":"#1C2B3A"}}>{r.equipment||"❓ Do ustalenia"}</span></div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:13}}>📅</span><span style={{fontSize:13,color:"#7A8FA6"}}>{r.startDate||"—"} → {r.plannedReturn?"odbiór "+r.plannedReturn:r.endDate||"—"}</span></div>
          {r.address&&<div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:13}}>📍</span><a href={demo?undefined:"https://maps.google.com/?q="+encodeURIComponent(r.address)} target="_blank" rel="noreferrer" style={{fontSize:13,color:"#3E6FB0",textDecoration:"none"}}>{maskAddr(demo,r.address)}</a></div>}
          {r.phone&&<div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:13}}>📞</span><a href={demo?undefined:"tel:"+r.phone} style={{fontSize:13,color:"#3E6FB0",textDecoration:"none",fontWeight:600}}>{maskPhone(demo,r.phone)}</a></div>}
        </div>
        <div style={{background:dk?"#0F2020":"#EFF6FF",borderRadius:12,padding:"12px 14px",marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontSize:13,color:"#7A8FA6"}}>{r.renewable?"Stawka / mies.":"Kwota całkowita"}</span><span style={{fontWeight:700,color:dk?"#E8F5F5":"#1C2B3A"}}>{maskAmt(demo,totalAmt)} zł</span></div>
          {trC>0&&<div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontSize:13,color:"#7A8FA6"}}>🚚 Transport{r.transportPaid?" (opłacony)":""}</span><span style={{fontWeight:700,color:"#F4A261"}}>{maskAmt(demo,trC)} zł</span></div>}
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontSize:13,color:"#7A8FA6"}}>Wpłacono</span><span style={{fontWeight:700,color:"#3DAA72"}}>{maskAmt(demo,totalPaid+(r.renewable?0:trPaid))} zł</span></div>
          {!r.renewable&&(remaining>0?<div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:13,color:"#7A8FA6"}}>Pozostało</span><span style={{fontWeight:700,color:"#E05C5C"}}>{maskAmt(demo,remaining)} zł</span></div>:<div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:13,color:"#7A8FA6"}}>Status</span><span style={{fontWeight:700,color:"#3DAA72"}}>✅ Opłacono w całości</span></div>)}
        </div>
        {r.notes&&<div style={{fontSize:13,color:"#7A8FA6",marginBottom:12,padding:"8px 12px",background:dk?"#1A2840":"#F7FAFC",borderRadius:10,whiteSpace:"pre-wrap"}}>📝 {maskText(demo,r.notes)}</div>}
        <Btn style={{width:"100%",justifyContent:"center"}} onClick={()=>{setQuickRental(null);onGoToRental(r.id);}}>Otwórz pełny widok →</Btn>
      </Modal>;})()}

    {showEvtModal&&<Modal title={evtForm.editId?"Edytuj wydarzenie":"Nowe wydarzenie"} onClose={()=>setShowEvtModal(false)}>
      <Inp label="Tytuł *" value={evtForm.title} onChange={v=>setEvtForm(f=>({...f,title:v}))} placeholder="np. Konferencja, Urlop..."/>
      <div style={{marginBottom:14}}>
        <div style={{fontSize:12,fontWeight:600,color:"#7A8FA6",marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>Rodzaj</div>
        <div style={{display:"flex",gap:8}}>
          {[{v:"",l:"Zwykłe",c:"#F4A261",bg:"#FFF4E8"},{v:"dzieci",l:"👧 Zajęcia dzieci",c:EVT_KID_COLOR,bg:"#FDEBF4"}].map(o=><button key={o.v||"zwykle"} type="button" onClick={()=>setEvtForm(f=>({...f,cat:o.v}))} style={{flex:1,padding:"10px 8px",borderRadius:12,border:`2px solid ${(evtForm.cat||"")===o.v?o.c:"#D9E2F0"}`,background:(evtForm.cat||"")===o.v?o.bg:"#fff",color:(evtForm.cat||"")===o.v?o.c:"#7A8FA6",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}
        </div>
      </div>
      <Inp label={evtForm.repeat?"Od dnia *":"Data *"} value={evtForm.date} onChange={v=>setEvtForm(f=>({...f,date:v}))} type="date"/>
      <div style={{marginBottom:14}}>
        <div style={{fontSize:12,fontWeight:600,color:"#7A8FA6",marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>Typ</div>
        <div style={{display:"flex",gap:8}}>
          {[{v:false,l:"⏰ Z godziną"},{v:true,l:"🗓 Całodniowe"}].map(o=><button key={String(o.v)} onClick={()=>setEvtForm(f=>({...f,allDay:o.v}))} style={{flex:1,padding:"10px 8px",borderRadius:12,border:`2px solid ${evtForm.allDay===o.v?"#F4A261":"#D9E2F0"}`,background:evtForm.allDay===o.v?"#FFF4E8":"#fff",color:evtForm.allDay===o.v?"#F4A261":"#7A8FA6",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}
        </div>
      </div>
      {!evtForm.allDay&&<TimeRange kind="event" start={evtForm.time} end={evtForm.endTime} onChange={(t,e)=>setEvtForm(f=>({...f,time:t,endTime:e}))}/>}
      <div style={{marginBottom:14,padding:"12px 14px",borderRadius:12,border:`1.5px solid ${evtForm.repeat?EVT_KID_COLOR:"#D9E2F0"}`,background:evtForm.repeat?(dk?"#2A1A24":"#FFF7FB"):"transparent"}}>
        <button type="button" onClick={()=>setEvtForm(f=>f.repeat?{...f,repeat:false}:{...f,repeat:true,days:f.days.length?f.days:(evtIsDate(f.date)?[new Date(f.date+"T12:00:00").getDay()]:[])})} style={{display:"flex",alignItems:"center",gap:8,background:"none",border:"none",padding:0,cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700,color:evtForm.repeat?EVT_KID_COLOR:"#7A8FA6"}}>
          <span style={{width:20,height:20,borderRadius:6,border:`2px solid ${evtForm.repeat?EVT_KID_COLOR:"#B8C6D9"}`,background:evtForm.repeat?EVT_KID_COLOR:"transparent",color:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:13,lineHeight:1}}>{evtForm.repeat?"✓":""}</span>
          🔁 Powtarzaj co tydzień
        </button>
        {evtForm.repeat&&<div style={{marginTop:12}}>
          <div style={{display:"flex",gap:5,marginBottom:12}}>
            {EVT_DAYS.map(o=>{const on=evtForm.days.includes(o.d);return <button key={o.d} type="button" onClick={()=>setEvtForm(f=>({...f,days:f.days.includes(o.d)?f.days.filter(x=>x!==o.d):[...f.days,o.d]}))} style={{flex:1,padding:"9px 0",borderRadius:10,border:`1.5px solid ${on?EVT_KID_COLOR:"#D9E2F0"}`,background:on?EVT_KID_COLOR:"#fff",color:on?"#fff":"#7A8FA6",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>;})}
          </div>
          <Inp label="Powtarzaj do dnia (puste = bez końca)" value={evtForm.until||""} onChange={v=>setEvtForm(f=>({...f,until:v}))} type="date"/>
          {evtForm.skip.length>0&&<div style={{marginBottom:4}}>
            <div style={{fontSize:12,fontWeight:600,color:"#7A8FA6",marginBottom:6,textTransform:"uppercase",letterSpacing:.5}}>Pominięte dni</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {[...evtForm.skip].sort().map(d=><button key={d} type="button" title="Przywróć ten dzień" onClick={()=>setEvtForm(f=>({...f,skip:f.skip.filter(x=>x!==d)}))} style={{background:"#EFF3FA",border:"none",borderRadius:8,padding:"5px 9px",fontSize:12,color:"#3E5578",cursor:"pointer",fontFamily:"inherit"}}>{cpmDate(d)} ×</button>)}
            </div>
          </div>}
        </div>}
      </div>
      <Txa label="Notatka" value={evtForm.notes||""} onChange={v=>setEvtForm(f=>({...f,notes:v}))} rows={2} placeholder="Opcjonalnie..."/>
      <Inp label="Adres" value={evtForm.address||""} onChange={v=>setEvtForm(f=>({...f,address:v}))} placeholder="Opcjonalnie..."/>
      <Btn disabled={!evtForm.title.trim()||!evtForm.date||(evtForm.repeat&&evtForm.days.length===0)} style={{width:"100%",justifyContent:"center"}} onClick={saveEvt}>{evtForm.editId?"Zapisz zmiany":"Dodaj wydarzenie"}</Btn>
      {evtForm.editId&&evtForm.repeat&&<Btn variant="danger" style={{width:"100%",justifyContent:"center",marginTop:10}} onClick={()=>{if(!window.confirm("Usunąć całą serię wydarzeń (wszystkie dni)?"))return;setEvents(es=>(es||[]).filter(e=>!e||e.id!==evtForm.editId));setShowEvtModal(false);}}>🗑 Usuń całą serię</Btn>}
    </Modal>}
  </div>;
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────
function Dashboard({visits,setVisits,rentals,setRentals,finances,setFinances,patients,setPatients,allClients,goToRental,onAddRental,nfzCases,setNfzCases,goToWozki,goToPatient,todos,setTodos,events,setEvents,stock,machines,goToMagazyn}) {
  const demo=useDemo();
  const today = todayLocal();
  const dk=useContext(DarkCtx);
  const [showAdd,setShowAdd]=useState(false);
  const [showOwed,setShowOwed]=useState(false);   // lista "kto mi wisi" po kliknięciu w zaległe opłaty
  const [vf,setVf]=useState(emptyVisit);
  const [editV,setEditV]=useState(null);
  const [confirmDel,setConfirmDel]=useState(null);
  const [toast,setToast]=useState(null);

  const todayV = visits.filter(v=>v.date===today).sort((a,b)=>(a.time||"").localeCompare(b.time||""));
  const reservedRentals = rentals.filter(r=>r.status==="aktywne"&&r.reserved).sort((a,b)=>(a.startDate||"9999").localeCompare(b.startDate||"9999"));
  const upcoming = useMemo(()=>{
    const planned=rentals.filter(r=>r.status==="aktywne"&&r.plannedReturn&&!r.reserved).map(r=>({kind:"return",r,date:r.plannedReturn}));
    const szyny=rentals.filter(r=>r.status==="aktywne"&&r.endDate&&!r.renewable&&!r.reserved&&!r.plannedReturn).map(r=>({kind:"szyny",r,date:r.endDate}));
    const cykle=rentals.filter(r=>r.status==="aktywne"&&r.renewable&&!r.reserved&&!r.plannedReturn).map(r=>({kind:"cykl",r,date:nextCycleEnd(r,today).date})).filter(x=>x.date);
    return [...planned,...szyny,...cykle].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,10);
  },[rentals,today]);

  // KTO MI WISI: zaległe opłaty cykliczne + niedopłaty w jednorazowych (też zakończonych) + nieopłacony transport, pogrupowane wg wypożyczenia
  // "overdue" = po terminie (cykl po dacie opłaty, jednorazowe po końcu albo zakończone, transport po dowozie); reszta to należność jeszcze w terminie
  const owed = useMemo(()=>{
    const m=new Map();
    const add=(r,it)=>{if(!(it.amount>0))return;const g=m.get(r.id)||{r,items:[]};g.items.push(it);m.set(r.id,g);};
    rentals.forEach(r=>{
      if(r.reserved||(r.status!=="aktywne"&&r.status!=="zakończone"))return;
      if(r.renewable){
        if(r.status==="aktywne")(r.cycles||[]).forEach(c=>{
          if(c.paid||c.cancelled)return;
          const due=c.dueDate||c.month+"-01";
          if(due<today)add(r,{kind:"cykl",since:due,amount:+c.amount||0,overdue:true});
        });
      } else {
        const total=(+r.amount||0)+calcExtDue(r);
        const paid=calcRentalPaid(r);
        add(r,{kind:"jednorazowe",since:r.endDate||r.startDate||"",amount:total-paid,paid,total,overdue:r.status==="zakończone"||!!(r.endDate&&r.endDate<today)});
      }
      if(transportDue(r)>0)add(r,{kind:"transport",since:r.startDate||"",amount:transportDue(r),overdue:r.status==="zakończone"||!!(r.startDate&&r.startDate<today)});
    });
    const groups=[...m.values()];
    groups.forEach(g=>{g.items.sort((x,y)=>x.since.localeCompare(y.since));g.sum=g.items.reduce((x,i)=>x+i.amount,0);g.overdue=g.items.some(i=>i.overdue);});
    groups.sort((x,y)=>(y.overdue-x.overdue)||x.items[0].since.localeCompare(y.items[0].since));
    const all=groups.flatMap(g=>g.items),od=all.filter(i=>i.overdue);
    return {groups,total:all.reduce((x,i)=>x+i.amount,0),overdueN:od.length,overdueSum:od.reduce((x,i)=>x+i.amount,0)};
  },[rentals,today]);

  const wózkiReminders = useMemo(()=>{
    if(!nfzCases) return [];
    return (nfzCases).filter(cas=>{
      if(!cas.orderDate) return false;
      const nd = nextOrderDate(cas);
      if(!nd) return false;
      const dl = dateDiff(today, nd);
      return dl <= 14;
    }).sort((a,b)=>nextOrderDate(a).localeCompare(nextOrderDate(b)));
  },[nfzCases, today]);

  const birthdayReminders = useMemo(()=>{
    return (patients||[]).filter(p=>{
      if(!p.birthday||p.archived) return false;
      const mmdd=p.birthday.length===5?p.birthday:p.birthday.slice(5);
      const b=new Date(todayLocal().slice(0,4)+"-"+mmdd+"T12:00:00");
      const t=new Date(todayLocal()+"T12:00:00");
      if(b<t) b.setFullYear(b.getFullYear()+1);
      return Math.round((b-t)/86400000)<=7;
    }).map(p=>{
      const mmdd=p.birthday.length===5?p.birthday:p.birthday.slice(5);
      const b=new Date(todayLocal().slice(0,4)+"-"+mmdd+"T12:00:00");
      const t=new Date(todayLocal()+"T12:00:00");
      if(b<t) b.setFullYear(b.getFullYear()+1);
      const days=Math.round((b-t)/86400000);
      const hasYear=p.birthday.length===10;
      const age=hasYear?+todayLocal().slice(0,4)-+p.birthday.slice(0,4)-(mmdd<todayLocal().slice(5)?0:mmdd===todayLocal().slice(5)?0:1):null;
      return {...p,_days:days,_age:age,_mmdd:mmdd};
    }).sort((a,b)=>a._days-b._days);
  },[patients,today]);

  const syncFinance = (v, isNew=false) => {
    if(v.skipFinance) return;
    const done = v.status==="zakończona" || new Date(v.date+"T"+(v.time||"00:00")+":00")<=new Date();
    if(!done) return;
    const sid = "visit-"+v.id;
    setFinances(fs=>{
      const exists = fs.some(f=>f.sourceId===sid);
      if(isNew && !exists) return [{id:Date.now()+Math.random(),sourceId:sid,date:v.date,type:"przychód",category:"Wizyta",amount:v.price||0,description:"Wizyta – "+v.patientName},...fs];
      if(!isNew && exists) return fs.map(f=>f.sourceId===sid?{...f,amount:v.price,description:"Wizyta – "+v.patientName,date:v.date}:f);
      if(!isNew && !exists) return [{id:Date.now()+Math.random(),sourceId:sid,date:v.date,type:"przychód",category:"Wizyta",amount:v.price||0,description:"Wizyta – "+v.patientName},...fs];
      return fs;
    });
  };

  const people=allClients||patients||[];
  const saveNew = () => {
    if(!vf.patientName||negativeAmount(vf.price)) return;
    if(personUnclear(people,vf)) return;
    const vid=Date.now(),S={patients,rentals,visits,nfzCases,finances},plan=personPlan(S,null,personD(people,vf),vid+1,"visit");   // nowa osoba: karta powstaje sama
    const {phone,address,email,...form}=personStrip(vf);   // wizyta nie ma własnego telefonu ani adresu, bierze je z karty
    const nv={...form,id:vid,price:+vf.price,...plan.rec};
    applyPerson(S,plan,{patients:setPatients,rentals:setRentals,visits:setVisits,nfzCases:setNfzCases});
    setVisits(vs=>[...vs,nv]);
    syncFinance(nv,true);
    setShowAdd(false); setVf(emptyVisit()); setToast("Wizyta zapisana");
  };
  const saveEdit = () => {
    if(!editV||negativeAmount(editV.price)) return;
    const u={...editV,price:+editV.price};
    if(u.id) {
      setVisits(vs=>vs.map(v=>v.id===u.id?{...v,...u}:v));
    } else {
      // stara wizyta bez id — dopasuj po date+time+patientName
      setVisits(vs=>vs.map(v=>(!v.id&&v.date===u.date&&v.time===u.time&&v.patientName===u.patientName)?{...v,...u}:v));
    }
    syncFinance(u,false);
    setEditV(null); setToast("Zmiany zapisane");
  };
  const delVisit = id => {
    if(id && id!=="__DEL__") {
      setVisits(vs=>vs.filter(v=>v.id!==id));
      setFinances(fs=>fs.filter(f=>f.sourceId!=="visit-"+id));
    } else if(editV) {
      const {date,time,patientName}=editV;
      setVisits(vs=>vs.filter(v=>!(v.date===date&&v.time===time&&v.patientName===patientName)));
    }
    setConfirmDel(null); setEditV(null);
  };

  const [searchQ,setSearchQ]=useState("");
  const [eventToOpen,setEventToOpen]=useState(null);
  // klient bez karty (tylko z wypożyczenia albo wózka) otwiera swój sprzęt
  const openClient=c=>{
    if((patients||[]).some(p=>p.id===c.id)){goToPatient(c.id);return;}
    const K=personKeyer(patients),his=x=>x.patientName===c.name&&K.cardOf(x)==null;
    const r=rentals.find(his);
    if(r){goToRental(r.id);return;}
    const cas=(nfzCases||[]).find(his);
    if(cas)goToWozki(cas.id);
  };
  const searchResults=useMemo(()=>{
    const q=(searchQ||"").trim().toLowerCase();
    if(q.length<2) return null;
    const res=[];
    const K=personKeyer(patients),cards=new Map((patients||[]).map(p=>[p.id,p])),patOfVisit=v=>cards.get(K.cardOf(v))||{};
    // wizyty
    visits.filter(v=>{
      const pat=patOfVisit(v);
      return (v.patientName||"").toLowerCase().includes(q)||(v.notes||"").toLowerCase().includes(q)||(v.type||"").toLowerCase().includes(q)||((pat.phone||"").replace(/\s/g,"").includes(q.replace(/\s/g,"")));
    }).slice(0,5).forEach(v=>{
      const pat=patOfVisit(v);
      res.push({kind:"visit",label:"Wizyta",title:(v.allDay?"🗓 ":"⏰ ")+(v.time?v.time+" · ":"")+(demo?"Pacjent":v.patientName),sub:v.date+" · "+v.type+(v.price?" · "+maskAmt(demo,v.price)+" zł":"")+(pat.phone?" · 📞 "+maskPhone(demo,pat.phone):""),item:v});
    });
    // wypożyczenia
    rentals.filter(r=>(r.patientName||"").toLowerCase().includes(q)||(r.equipment||"").toLowerCase().includes(q)||(r.address||"").toLowerCase().includes(q)||((r.phone||"").replace(/\s/g,"").includes(q.replace(/\s/g,"")))).slice(0,5).forEach(r=>res.push({kind:"rental",label:"Sprzęt",title:"📦 "+(demo?"Pacjent":r.patientName)+" – "+(r.equipment||"Do ustalenia"),sub:r.startDate+(r.endDate?" → "+r.endDate:"")+" · "+(r.status||"")+(r.phone?" · 📞 "+maskPhone(demo,r.phone):""),item:r}));
    // pacjenci
    (allClients||patients||[]).filter(p=>(p.name||"").toLowerCase().includes(q)||(p.phone||"").replace(/\s/g,"").includes(q.replace(/\s/g,""))||(p.address||"").toLowerCase().includes(q)).slice(0,3).forEach(p=>res.push({kind:"patient",label:"Klient",title:"👤 "+(demo?"Klient":p.name),sub:(p.phone?"📞 "+maskPhone(demo,p.phone):"")+(p.address?" · "+maskAddr(demo,p.address):""),item:p}));
    // wydarzenia
    events.filter(e=>(e.title||"").toLowerCase().includes(q)||(e.notes||"").toLowerCase().includes(q)).slice(0,3).forEach(e=>res.push({kind:"event",label:"Wydarzenie",title:"📌 "+(demo?"Wydarzenie":e.title),sub:e.date+(e.time?" · "+e.time:""),item:e}));
    return res;
  },[searchQ,visits,rentals,patients,events,demo]);
  const [todoInput,setTodoInput]=useState("");
  const [todoOpen,setTodoOpen]=useState(false);
  const [editTodoId,setEditTodoId]=useState(null);
  const [editTodoText,setEditTodoText]=useState("");

  return <>
    <div>
      <div style={{padding:"28px 20px 18px"}}>
        <div style={{fontSize:13,color:"#7A8FA6",textTransform:"capitalize"}}>{new Date(today+"T12:00:00").toLocaleDateString("pl-PL",{weekday:"long",day:"numeric",month:"long"})}</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginTop:2}}>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:800}}>{dk?"🌙 Cześć, Patryk":"Cześć, Patryk"}</div>
          <span style={{fontWeight:600,color:"#3E6FB0",fontSize:14}}><ClockDisplay/></span>
        </div>
      </div>
      <div style={{padding:"0 20px 12px"}}>
        <div style={{position:"relative"}}>
          <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="🔍 Szukaj wizyt, sprzętu, pacjentów..." style={{width:"100%",boxSizing:"border-box",padding:"10px 14px",borderRadius:12,border:"1.5px solid "+(dk?"#2A3A56":"#D9E2F0"),background:dk?"#18202F":"#F4F7FC",fontSize:14,color:dk?"#E0F0F0":"#1A2E35",fontFamily:"inherit",outline:"none"}}/>
          {searchQ&&<button onClick={()=>setSearchQ("")} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",fontSize:16,cursor:"pointer",color:"#7A8FA6"}}>✕</button>}
        </div>
        {searchResults&&searchResults.length===0&&<div style={{padding:"10px 4px",fontSize:13,color:"#7A8FA6"}}>Brak wyników</div>}
        {searchResults&&searchResults.length>0&&<div style={{background:dk?"#18202F":"#fff",borderRadius:12,boxShadow:dk?"0 4px 20px rgba(0,0,0,.3)":"0 4px 20px rgba(16,40,40,.1)",marginTop:6,overflow:"hidden"}}>
          {searchResults.map((r,i)=><div key={i} onClick={()=>{
            if(r.kind==="rental") goToRental(r.item.id);
            else if(r.kind==="visit") setEditV({...r.item,price:String(r.item.price)});
            else if(r.kind==="patient") openClient(r.item);
            else if(r.kind==="event") setEventToOpen(r.item);
            setSearchQ("");
          }} style={{padding:"10px 14px",borderBottom:i<searchResults.length-1?"1px solid "+(dk?"#2A3A56":"#F0F4F8"):"none",cursor:"pointer"}}>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:10,fontWeight:700,color:"#3E6FB0",background:"#E1E9F5",padding:"2px 6px",borderRadius:6}}>{r.label}</span>
              <span style={{fontSize:13,fontWeight:600,color:dk?"#E0F0F0":"#1A2E35"}}>{r.title}</span>
            </div>
            <div style={{fontSize:12,color:"#7A8FA6",marginTop:2}}>{r.sub}</div>
          </div>)}
        </div>}
      </div>
      <div style={{padding:"0 20px 4px"}}>
        <div style={{background:dk?"#18202F":"#fff",borderRadius:16,boxShadow:dk?"0 2px 14px rgba(0,0,0,.22)":"0 2px 14px rgba(16,40,40,.06)",overflow:"hidden",marginBottom:10}}>
          <div onClick={()=>setTodoOpen(o=>!o)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",cursor:"pointer"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <SectionLabel style={{marginBottom:0}}>Do zrobienia</SectionLabel>
              {(todos||[]).filter(t=>!t.done).length>0&&<span style={{background:"#3E6FB0",color:"#fff",borderRadius:20,fontSize:11,fontWeight:700,padding:"1px 7px"}}>{(todos||[]).filter(t=>!t.done).length}</span>}
            </div>
            <span style={{fontSize:11,color:"#7A8FA6"}}>{todoOpen?"▲":"▼"}</span>
          </div>
          {todoOpen&&<div style={{borderTop:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`,padding:"10px 16px 14px"}}>
            <div style={{display:"flex",gap:8,marginBottom:12}}>
              <input value={todoInput} onChange={e=>setTodoInput(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"&&todoInput.trim()){setTodos(ts=>[...(ts||[]),{id:Date.now(),text:todoInput.trim(),done:false}]);setTodoInput("");}}}
                placeholder="Wpisz zadanie i naciśnij Enter..."
                style={{flex:1,padding:"9px 12px",border:`1.5px solid ${dk?"#2A3A56":"#D9E2F0"}`,borderRadius:10,fontSize:14,outline:"none",background:dk?"#111826":"#FAFCFD",color:dk?"#E8F5F5":"#1C2B3A",fontFamily:"inherit"}}/>
              <button onClick={()=>{if(todoInput.trim()){setTodos(ts=>[...(ts||[]),{id:Date.now(),text:todoInput.trim(),done:false}]);setTodoInput("");}}}
                style={{background:"#3E6FB0",color:"#fff",border:"none",borderRadius:10,padding:"9px 14px",fontSize:18,cursor:"pointer",lineHeight:1}}>+</button>
            </div>
            {(todos||[]).length===0&&<div style={{fontSize:13,color:"#7A8FA6",textAlign:"center",padding:"8px 0"}}>Brak zadań</div>}
            {(todos||[]).map(t=><div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${dk?"#2A3A56":"#EFF3FA"}`}}>
              <div onClick={()=>setTodos(ts=>(ts||[]).map(x=>x.id===t.id?{...x,done:!x.done}:x))}
                style={{width:20,height:20,borderRadius:6,border:`2px solid ${t.done?"#3DAA72":"#D9E2F0"}`,background:t.done?"#3DAA72":"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,cursor:"pointer"}}>
                {t.done&&<span style={{color:"#fff",fontSize:12}}>✓</span>}
              </div>
              {editTodoId===t.id
                ? <input autoFocus value={editTodoText} onChange={e=>setEditTodoText(e.target.value)}
                    onKeyDown={e=>{if(e.key==="Enter"&&editTodoText.trim()){setTodos(ts=>(ts||[]).map(x=>x.id===t.id?{...x,text:editTodoText.trim()}:x));setEditTodoId(null);}if(e.key==="Escape")setEditTodoId(null);}}
                    onBlur={()=>{if(editTodoText.trim())setTodos(ts=>(ts||[]).map(x=>x.id===t.id?{...x,text:editTodoText.trim()}:x));setEditTodoId(null);}}
                    style={{flex:1,padding:"4px 8px",border:`1.5px solid #3E6FB0`,borderRadius:8,fontSize:14,outline:"none",background:dk?"#111826":"#FAFCFD",color:dk?"#E8F5F5":"#1C2B3A",fontFamily:"inherit"}}/>
                : <span onDoubleClick={()=>{setEditTodoId(t.id);setEditTodoText(t.text);}} style={{flex:1,fontSize:14,color:t.done?"#7A8FA6":(dk?"#E8F5F5":"#1C2B3A"),textDecoration:t.done?"line-through":"none",cursor:"text"}}>{maskText(demo,t.text)}</span>
              }
              <button onClick={()=>setTodos(ts=>(ts||[]).filter(x=>x.id!==t.id))}
                style={{background:"none",border:"none",color:"#7A8FA6",fontSize:16,cursor:"pointer",padding:"0 2px",lineHeight:1}}>×</button>
            </div>)}
            {(todos||[]).some(t=>t.done)&&<button onClick={()=>setTodos(ts=>(ts||[]).filter(x=>!x.done))}
              style={{background:"none",border:"none",fontSize:12,color:"#7A8FA6",cursor:"pointer",fontFamily:"inherit",padding:"8px 0 0",fontWeight:600}}>Usuń ukończone</button>}
          </div>}
        </div>
      </div>
      <div style={{padding:"0 20px"}}>
        {(()=>{
          // Sprzęt: otwarte uwagi (np. "wymienić rzepy") i serwis po terminie albo wkrótce — z zakładki Magazyn
          const att=whAttention(stock,machines,today,getActiveEquipmentNames(stock));
          if(att.issues.length===0&&att.due.length===0)return null;
          const n=att.issues.length,pl=n===1?"uwaga":(n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14))?"uwagi":"uwag";
          const parts=[n>0?n+" "+pl+" do załatwienia":"",att.due.length>0?"serwis: "+att.due.length:""].filter(Boolean).join(" · ");
          return <Card onClick={()=>goToMagazyn&&goToMagazyn()} style={{padding:"12px 16px",marginBottom:12,background:dk?"#3A2A14":"#FDF0E3",border:"1.5px solid #F4A26140"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
              <div style={{fontWeight:700,fontSize:14,color:dk?"#F4C48A":"#B8691A"}}>🔧 Sprzęt: {parts}</div>
              <div style={{fontWeight:700,fontSize:12,color:dk?"#F4C48A":"#B8691A",whiteSpace:"nowrap"}}>Magazyn ›</div>
            </div>
          </Card>;
        })()}
        {owed.overdueN>0&&<Card onClick={()=>setShowOwed(true)} style={{padding:"12px 16px",marginBottom:12,background:"#FEE2E2",border:"1.5px solid #E05C5C30"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontWeight:700,fontSize:14,color:"#E05C5C"}}>⚠️ Zaległe opłaty: {owed.overdueN}</div>
            <div style={{fontWeight:700,fontSize:14,color:"#E05C5C"}}>{demo?"****":owed.overdueSum+" zł"} ›</div>
          </div>
        </Card>}
        {showOwed&&<Modal title="Kto mi wisi" onClose={()=>setShowOwed(false)}>
          {(()=>{
            const dayTxt=n=>n+" "+(n===1?"dzień":"dni");
            const card=(g,gi)=><div key={g.r.id} onClick={()=>{setShowOwed(false);goToRental(g.r.id);}} style={{padding:"12px 14px",marginBottom:8,borderRadius:12,border:`1.5px solid ${dk?"#2A3A56":"#E4EAF3"}`,background:dk?"#18202F":"#fff",cursor:"pointer"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:6}}>
                <div style={{minWidth:0}}>
                  <div style={{fontWeight:700,fontSize:15}}>{maskName(demo,g.r.patientName||"—",gi)}</div>
                  <div style={{fontSize:12,color:"#7A8FA6"}}>{g.r.equipment||"❓ Do ustalenia"}{g.r.renewable?" · cykliczne":""}</div>
                </div>
                <div style={{fontWeight:800,fontSize:15,color:g.overdue?"#E05C5C":"#F4A261",whiteSpace:"nowrap"}}>{demo?"****":g.sum+" zł"}</div>
              </div>
              {g.items.map((it,i)=>{
                const dd=it.since?dateDiff(it.since,today):0;
                let what="",when="";
                if(it.kind==="cykl"){what="opłata cykliczna z "+cpmDate(it.since);when=dayTxt(dd)+" po terminie";}
                else if(it.kind==="transport"){what="transport (dowóz "+cpmDate(it.since)+")";}
                else{
                  what=g.r.status==="zakończone"?"wypożyczenie zakończone "+cpmDate(g.r.endDate||g.r.startDate):g.r.endDate?"wypożyczenie do "+cpmDate(g.r.endDate):"wypożyczenie";
                  when=g.r.status==="zakończone"||it.overdue?(g.r.endDate?dayTxt(dd)+(g.r.status==="zakończone"?" temu":" po terminie"):""):"jeszcze trwa";
                  if(it.paid>0)when=(when?when+" · ":"")+"wpłacono "+maskAmt(demo,it.paid)+" z "+maskAmt(demo,it.total)+" zł";
                }
                return <div key={i} style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:13,padding:"3px 0",borderTop:i===0?`1px solid ${dk?"#2A3A56":"#EFF3FA"}`:"none"}}>
                  <span style={{color:dk?"#E8F5F5":"#1C2B3A"}}>{what}{when&&<span style={{color:"#7A8FA6"}}> · {when}</span>}</span>
                  <span style={{fontWeight:600,whiteSpace:"nowrap"}}>{maskAmt(demo,it.amount)} zł</span>
                </div>;
              })}
              {g.r.phone&&!demo&&<a href={"tel:"+g.r.phone.replace(/\s/g,"")} onClick={e=>e.stopPropagation()} style={{display:"inline-block",marginTop:8,fontSize:13,fontWeight:600,color:"#3E6FB0",textDecoration:"none"}}>📞 {g.r.phone}</a>}
            </div>;
            const late=owed.groups.filter(g=>g.overdue),soon=owed.groups.filter(g=>!g.overdue);
            const head=t=><div style={{fontSize:11,fontWeight:700,color:"#7A8FA6",textTransform:"uppercase",letterSpacing:.5,margin:"4px 0 8px"}}>{t}</div>;
            return <>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:owed.total!==owed.overdueSum?4:12}}>
                <div style={{fontSize:13,color:"#7A8FA6"}}>{owed.groups.length} {owed.groups.length===1?"osoba":"osób"} · razem</div>
                <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:18,color:"#E05C5C"}}>{demo?"****":owed.total+" zł"}</div>
              </div>
              {owed.total!==owed.overdueSum&&<div style={{fontSize:12,color:"#7A8FA6",textAlign:"right",marginBottom:12}}>w tym po terminie: {demo?"****":owed.overdueSum+" zł"}</div>}
              {late.length>0&&<>{head("Po terminie")}{late.map((g,i)=>card(g,i))}</>}
              {soon.length>0&&<>{head("Jeszcze w terminie")}{soon.map((g,i)=>card(g,late.length+i))}</>}
            </>;
          })()}
        </Modal>}
        <MiniCalendar visits={visits} rentals={rentals} today={today} events={events} setEvents={setEvents} patients={patients}
          openEvent={eventToOpen} onEventOpened={()=>setEventToOpen(null)}
          onEditVisit={v=>setEditV({...v,price:String(v.price)})}
          onAddVisit={date=>{ setVf({...emptyVisit(),date}); setShowAdd(true); }}
          onGoToRental={goToRental}
          onGoToPatient={goToPatient}
          onAddRental={onAddRental}
        />
        {(upcoming.length>0||wózkiReminders.length>0||birthdayReminders.length>0||reservedRentals.length>0)&&<>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:700,marginBottom:10,marginTop:8}}>Nadchodzące</div>
          {reservedRentals.map(r=>{
            const startDl=r.startDate?dateDiff(today,r.startDate):null;
            const waitDays=r.reservedAt?dateDiff(r.reservedAt,today):0;
            return <Card key={"res-"+r.id} onClick={()=>goToRental(r.id)} style={{padding:"9px 14px",marginBottom:6,borderLeft:"3px solid #7C6AF4"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                <div style={{minWidth:0,overflow:"hidden"}}>
                  <span style={{fontWeight:600,fontSize:13}}>📋 {r.equipment||"❓ Do ustalenia"}</span>
                  <span style={{fontSize:12,color:"#7A8FA6"}}> · {demo?"Pacjent":r.patientName}{r.startDate?" · od "+r.startDate:""}</span>
                </div>
                <Badge color={startDl!==null?(startDl<0?"#E05C5C":startDl===0?"#F4A261":"#7C6AF4"):"#F4A261"}>
                  {startDl!==null?(startDl<0?Math.abs(startDl)+"d po term.":startDl===0?"Dziś!":"za "+startDl+"d"):"czeka "+waitDays+"d"}
                </Badge>
              </div>
            </Card>;
          })}
          {birthdayReminders.map(p=><Card key={"bd-"+p.id} style={{padding:"9px 14px",marginBottom:6,background:"#FFF5F0",border:"1.5px solid #F4A26130"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
              <div style={{minWidth:0,overflow:"hidden"}}>
                <span style={{fontWeight:600,fontSize:13}}>🎂 {demo?"Pacjent":p.name}</span>
                <span style={{fontSize:12,color:"#7A8FA6"}}> · {demo?"••••••":(p._age===null?"":p._age+" lat · ")+p._mmdd.split("-").reverse().join(".")}</span>
              </div>
              <Badge color={p._days===0?"#F4A261":p._days<=3?"#F4A261":"#3DAA72"}>{p._days===0?"Dziś!":p._days===1?"Jutro":"Za "+p._days+" dni"}</Badge>
            </div>
          </Card>)}
          {upcoming.map(({kind,r,date})=>{const d=dateDiff(today,date);
            const totalAmt=(+r.amount||0)+calcExtDue(r);
            const totalPaid=calcRentalPaid(r);
            const remaining=(r.renewable?(r.cycles||[]).filter(c=>!c.paid&&!c.cancelled).reduce((s,c)=>s+(+c.amount||0),0):totalAmt-totalPaid)+transportDue(r);
            const icon=kind==="return"?"🔙 ":kind==="cykl"?"🔁 ":"";
            return(
            <Card key={kind+"-"+r.id} onClick={()=>goToRental(r.id)} style={{padding:"9px 14px",marginBottom:6,...(kind!=="szyny"?{borderLeft:"3px solid #7C6AF4"}:{})}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                <div style={{minWidth:0,overflow:"hidden"}}>
                  <span style={{fontWeight:600,fontSize:13}}>{icon}{r.equipment||"❓ Do ustalenia"}</span>
                  <span style={{fontSize:12,color:"#7A8FA6"}}> · {demo?"Pacjent":r.patientName} · {date}</span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
                  <Badge color={d<0?"#E05C5C":d===0?"#F4A261":d<7?"#F4A261":"#3DAA72"}>{d<0?Math.abs(d)+"d po term.":d===0?"Dziś!":d+"d"}</Badge>
                  {remaining>0?<Badge color="#E05C5C">{demo?"****":remaining+" zł"}</Badge>:<Badge color="#3DAA72">{demo?"****":"✅"}</Badge>}
                </div>
              </div>
            </Card>
          );})}
          {wózkiReminders.map(cas=>{
            const nd=nextOrderDate(cas);
            const dl=dateDiff(today,nd);
            return <Card key={cas.id} onClick={()=>goToWozki(cas.id)} style={{padding:"9px 14px",marginBottom:6}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                <div style={{minWidth:0,overflow:"hidden"}}>
                  <span style={{fontWeight:600,fontSize:13}}>🦽 {demo?"Pacjent":cas.patientName}</span>
                  <span style={{fontSize:12,color:"#7A8FA6"}}> · {cas.hasDisabilityCert?"Z orzeczeniem":"Bez orzeczenia"} · kolejne od {nd}</span>
                </div>
                <span style={{fontSize:13,fontWeight:600,color:"#1C2B3A"}}>{dl<=0?"można złożyć":"za "+dl+"d"}</span>
              </div>
            </Card>;
          })}
        </>}
      </div>
    </div>

    {showAdd&&<Modal title="Nowa wizyta" onClose={()=>setShowAdd(false)}>
      <PersonField label="Pacjent *" f={vf} setF={setVf} people={people} allowNoName extra={(p,x)=>({price:p.defaultPrice?String(p.defaultPrice):x.price})}/>
      <Inp label="Data" value={vf.date} onChange={v=>setVf(f=>({...f,date:v}))} type="date"/>
      {!vf.allDay&&<TimeRange kind="visit" start={vf.time} end={vf.endTime} onChange={(t,e)=>setVf(f=>({...f,time:t,endTime:e}))}/>}
      <div style={{marginBottom:14}}>
        <div style={{display:"flex",gap:8}}>{[{v:false,l:"⏰ Z godziną"},{v:true,l:"🗓 Całodniowe"}].map(o=><button key={String(o.v)} onClick={()=>setVf(f=>({...f,allDay:o.v}))} style={{flex:1,padding:"8px",borderRadius:10,border:`2px solid ${(vf.allDay||false)===o.v?"#3E6FB0":"#D9E2F0"}`,background:(vf.allDay||false)===o.v?"#E1E9F5":"#fff",color:(vf.allDay||false)===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
      </div>
      <Sel label="Typ" value={vf.type} onChange={v=>setVf(f=>({...f,type:v}))} options={VISIT_TYPES.map(x=>({value:x,label:x}))}/>
      <Inp label="Cena (zł)" value={vf.price} onChange={v=>setVf(f=>({...f,price:v}))} type="number"/>
      <Sel label="Status" value={vf.status} onChange={v=>setVf(f=>({...f,status:v}))} options={[{value:"zaplanowana",label:"📅 Zaplanowana"},{value:"zakończona",label:"✅ Zakończona"}]}/>
      <Txa label="Notatka" value={vf.notes||""} onChange={v=>setVf(f=>({...f,notes:v}))} rows={2} placeholder="Przebieg wizyty, zalecenia..."/>
      <Btn onClick={saveNew} disabled={!vf.patientName} style={{width:"100%",justifyContent:"center"}}>Zapisz wizytę</Btn>
    </Modal>}

    {editV&&<Modal title="Edytuj wizytę" onClose={()=>setEditV(null)}>
      <Inp label="Data" value={editV.date} onChange={v=>setEditV(f=>({...f,date:v}))} type="date"/>
      {!editV.allDay&&<TimeRange kind="visit" start={editV.time} end={editV.endTime} onChange={(t,e)=>setEditV(f=>({...f,time:t,endTime:e}))}/>}
      <div style={{marginBottom:14}}>
        <div style={{display:"flex",gap:8}}>{[{v:false,l:"⏰ Z godziną"},{v:true,l:"🗓 Całodniowe"}].map(o=><button key={String(o.v)} onClick={()=>setEditV(f=>({...f,allDay:o.v}))} style={{flex:1,padding:"8px",borderRadius:10,border:`2px solid ${(editV.allDay||false)===o.v?"#3E6FB0":"#D9E2F0"}`,background:(editV.allDay||false)===o.v?"#E1E9F5":"#fff",color:(editV.allDay||false)===o.v?"#3E6FB0":"#7A8FA6",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>{o.l}</button>)}</div>
      </div>
      <Sel label="Typ" value={editV.type} onChange={v=>setEditV(f=>({...f,type:v}))} options={VISIT_TYPES.map(x=>({value:x,label:x}))}/>
      <Inp label="Cena (zł)" value={editV.price} onChange={v=>setEditV(f=>({...f,price:v}))} type="number"/>
      <Sel label="Status" value={editV.status||"zaplanowana"} onChange={v=>setEditV(f=>({...f,status:v}))} options={[{value:"zaplanowana",label:"📅 Zaplanowana"},{value:"zakończona",label:"✅ Zakończona"}]}/>
      <Txa label="Notatka" value={editV.notes||""} onChange={v=>setEditV(f=>({...f,notes:v}))} rows={2} placeholder="Przebieg wizyty, zalecenia..."/>          <Btn onClick={saveEdit} style={{width:"100%",justifyContent:"center",marginBottom:8}}>Zapisz zmiany</Btn>
      <Btn variant="secondary" style={{width:"100%",justifyContent:"center",marginBottom:8}} onClick={()=>{setVf({...visitCopy(editV),pickedId:personInit(patients,{...editV,noName:undefined}).pickedId});setEditV(null);setShowAdd(true);}}>📋 Powiel wizytę</Btn>
      <Btn variant="danger" onClick={()=>setConfirmDel(editV.id||"__DEL__")} style={{width:"100%",justifyContent:"center"}}>🗑️ Usuń wizytę</Btn>
    </Modal>}

    {confirmDel&&<Modal title="Usuń wizytę" onClose={()=>setConfirmDel(null)}>
      <div style={{fontSize:15,marginBottom:20}}>Na pewno usunąć tę wizytę?</div>
      <div style={{display:"flex",gap:10}}>
        <Btn variant="secondary" style={{flex:1,justifyContent:"center"}} onClick={()=>setConfirmDel(null)}>Anuluj</Btn>
        <Btn variant="danger" style={{flex:1,justifyContent:"center"}} onClick={()=>delVisit(confirmDel)}>Usuń</Btn>
      </div>
    </Modal>}
    {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
  </>;
}
