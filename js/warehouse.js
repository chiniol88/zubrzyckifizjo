    // ── MAGAZYN: czysta logika (bez Reacta, testowana osobno) ─────────────────────
    // ZASADY (żeby nic nie zginęło i wszystko było ze sobą spójne):
    // 1) stock.qty[eq] jest JEDYNYM źródłem prawdy o liczbie sztuk. Czyta je też Statystyki (obłożenie, zwrot z inwestycji).
    // 2) stock.history = [{eq,qty,prev,from}] to pojemność w danym dniu. Obłożenie liczy ją wstecz, więc zmiana liczby sztuk
    //    zawsze dopisuje wpis (whChangeQty) i nigdy nie zmienia dni sprzed daty zmiany.
    // 3) Karta = jedna sztuka z własnym kodem (tablica machines[], dawniej zakładka Serwis). "Starsze sztuki bez karty" = qty − karty.
    // 4) Powiązanie z wypożyczeniem: rentals[].machineId (opcjonalne). Czy sztuka jest wolna/wypożyczona jest WYLICZANE z wypożyczeń.

    const whQty=(stock,eq)=>(stock&&stock.qty&&stock.qty[eq])||1;
    const whCards=(machines,eq)=>(machines||[]).filter(m=>!m.archived&&(eq===undefined||m.type===eq));
    const whLegacy=(stock,machines,eq)=>Math.max(0,whQty(stock,eq)-whCards(machines,eq).length);
    const whNorm=s=>String(s==null?"":s).trim().toLowerCase();

    // Pojemność (liczba sztuk) w dniu d — ta sama reguła co capAt w occupancyForEq (finances.js)
    function whCapAt(stock,eq,d){
      const hist=((stock&&stock.history)||[]).filter(h=>h.eq===eq&&h.from).sort((a,b)=>a.from.localeCompare(b.from));
      let q=null;hist.forEach(h=>{if(h.from<=d)q=+h.qty||1;});
      if(q!==null)return q;
      return hist.length?(hist[0].prev!=null?+hist[0].prev||1:+hist[0].qty||1):whQty(stock,eq);
    }

    // Czy zmianę o delta od dnia `from` da się zapisać? Zmniejszenie nie może zejść poniżej 1 sztuki w żadnym dniu od `from` do dziś
    // (inaczej wsteczna data wycofania "zjadłaby" sztukę, której wtedy jeszcze nie było).
    function whCanChange(stock,eq,delta,from){
      const s=stock||{};
      if(!delta||whQty(s,eq)+delta<1)return false;
      if(delta>0)return true;
      const days=[from,...(s.history||[]).filter(h=>h.eq===eq&&h.from&&h.from>from).map(h=>h.from)];
      return days.every(d=>whCapAt(s,eq,d)+delta>=1);
    }

    // Zmiana liczby sztuk o delta od dnia `from` (zakup: +1, wycofanie: −1). Zwraca NOWY obiekt stock
    // (albo ten sam, gdy zmiany nie da się wykonać — patrz whCanChange).
    // Dni przed `from` zostają bez zmian, dni od `from` mają o delta więcej/mniej (także gdy data jest wsteczna).
    function whChangeQty(stock,eq,delta,from){
      const s=stock||{};
      const cur=whQty(s,eq);
      if(!whCanChange(s,eq,delta,from))return s;
      const capNow=whCapAt(s,eq,from);
      let next=(s.history||[]).map(h=>{
        if(h.eq!==eq||!h.from||h.from<=from)return h;
        const o={...h,qty:Math.max(1,(+h.qty||1)+delta)};
        if(h.prev!=null)o.prev=Math.max(1,(+h.prev||1)+delta);
        return o;
      });
      const same=next.findIndex(h=>h.eq===eq&&h.from===from&&h.prev!=null);
      if(same>=0){
        const q=Math.max(1,(+next[same].qty||1)+delta);
        next=q===(+next[same].prev||1)?next.filter((_,i)=>i!==same):next.map((h,i)=>i===same?{...h,qty:q}:h);
      } else {
        next=[...next,{eq,qty:capNow+delta,prev:capNow,from}];
      }
      return {...s,qty:{...(s.qty||{}),[eq]:cur+delta},history:next};
    }

    // Kod magazynowy: dowolny tekst, wpisywany przez użytkownika; pilnujemy tylko niepowtarzalności
    function whCodeError(machines,code,exceptId){
      const c=whNorm(code);
      if(!c)return "Wpisz kod magazynowy";
      if((machines||[]).some(m=>m.id!==exceptId&&m.code&&whNorm(m.code)===c))return "Ten kod jest już użyty";
      return "";
    }
    function whNewId(machines){let id=Date.now();while((machines||[]).some(m=>m.id===id))id++;return id;}
    // Kolejny numer po najwyższym użytym (W-01, W-02…). Liczone też karty z archiwum: numer wycofanej sztuki nie wraca.
    function whNextCode(machines,prefix){
      const re=new RegExp("^"+prefix+"[\\s-]?(\\d+)$","i");
      const max=(machines||[]).reduce((m,c)=>{const x=re.exec(String((c&&c.code)||"").trim());return x?Math.max(m,+x[1]):m;},0);
      return prefix+"-"+String(max+1).padStart(2,"0");
    }
    // Wymiary wózka jednym napisem (puste, gdy nic nie wpisane); short = wersja do listy wyboru sztuki
    function whWidthText(c,short){
      const s=c&&c.seatWidth,t=c&&c.totalWidth;
      if(short)return s&&t?"siedz. "+s+" / całk. "+t:s?"siedz. "+s:t?"całk. "+t:"";
      return [s?"siedzisko "+s+" cm":"",t?"całk. "+t+" cm":""].filter(Boolean).join(" · ");
    }
    // Cechy wózka, odhaczane na każdej karcie osobno (zaznaczone = ma). Kolejne cechy: dopisać tu; id nie zmieniać.
    const WOZEK_FEATURES=[
      {id:"brakes",label:"Hamulce dla prowadzącego",short:"hamulce prow."},
      {id:"antitip",label:"Kółka antywywrotne",short:"antywywrotne"}
    ];
    const whFeatures=card=>WOZEK_FEATURES.filter(x=>!!((card&&card.features)||{})[x.id]);   // tylko te, które wózek ma
    const whSetFeature=(machines,id,key,on)=>(machines||[]).map(m=>{
      if(m.id!==id)return m;
      const f={...(m.features||{})};
      if(on)f[key]=true;else delete f[key];
      return {...m,features:f};
    });
    function whMakeCard(machines,eq,f,today){
      return {id:whNewId(machines),type:eq,code:String(f.code||"").trim(),serialNo:String(f.serialNo||"").trim(),
        purchaseDate:f.purchaseDate||"",price:+f.price||0,lastServiceDate:"",servicePeriodDays:365,serviceLog:[],
        notes:f.notes||"",archived:false,createdAt:today,
        ...(f.seatWidth||f.totalWidth?{seatWidth:String(f.seatWidth||""),totalWidth:String(f.totalWidth||"")}:{})};
    }
    // Nowa sztuka: karta + liczba sztuk +1 od daty zakupu (nie późniejszej niż dziś)
    function whAddCard(stock,machines,eq,f,today){
      const date=f.purchaseDate&&f.purchaseDate<=today?f.purchaseDate:today;
      const card=whMakeCard(machines,eq,{...f,purchaseDate:f.purchaseDate||today},today);
      return {stock:whChangeQty(stock,eq,1,date),machines:[...(machines||[]),card],card};
    }
    // Karta dla starszej sztuki: liczba sztuk się NIE zmienia
    function whConvertLegacy(stock,machines,eq,f,today){
      if(whLegacy(stock,machines,eq)<1)return null;
      const card=whMakeCard(machines,eq,f,today);
      return {stock,machines:[...(machines||[]),card],card};
    }
    // Wycofanie sztuki (sprzedana, zepsuta): karta do archiwum, liczba sztuk −1 od daty
    function whRetireCard(stock,machines,rentals,id,date,reason,today,sale){
      const c=(machines||[]).find(m=>m.id===id);
      if(!c||c.archived)return {error:"Nie znaleziono tej karty"};
      if((rentals||[]).some(r=>r.machineId===id&&r.status==="aktywne"))return {error:"Ta sztuka ma aktywne wypożyczenie. Najpierw je zakończ."};
      if(whQty(stock,c.type)<2)return {error:"To ostatnia sztuka tego typu. Zarchiwizuj cały typ zamiast wycofywać sztukę."};
      const d=date&&date<=today?date:today;
      if(!whCanChange(stock,c.type,-1,d))return {error:"W wybranym terminie było tylko tyle sztuk, ile zostało. Wybierz późniejszą datę."};
      const price=Math.max(0,+sale||0);   // opcjonalna cena sprzedaży (trafia do Finansów jako przychód)
      return {stock:whChangeQty(stock,c.type,-1,d),date:d,sale:price,
        machines:machines.map(m=>m.id===id?{...m,archived:true,retired:true,retiredDate:d,retiredReason:reason||"",retiredSale:price}:m)};
    }
    function whRestoreCard(stock,machines,id,today){
      const c=(machines||[]).find(m=>m.id===id);
      if(!c||!c.archived||!c.retired)return {error:"Nie znaleziono tej karty"};
      const e=whCodeError(whCards(machines),c.code,id);
      if(e&&c.code)return {error:"Kod "+c.code+" jest już użyty przez inną sztukę. Zmień go i spróbuj ponownie."};
      return {stock:whChangeQty(stock,c.type,1,today),
        machines:machines.map(m=>m.id===id?{...m,archived:false,retired:false,retiredDate:"",retiredReason:"",retiredSale:0}:m)};
    }
    // Usunięcie karty możliwe tylko, gdy jest "czysta" (bez historii serwisu i wypożyczeń). Sztuka wraca do "starszych bez karty".
    function whDeleteCard(machines,rentals,id){
      const c=(machines||[]).find(m=>m.id===id);
      if(!c)return null;
      if((c.serviceLog||[]).length>0)return null;
      if((rentals||[]).some(r=>r.machineId===id))return null;
      return machines.filter(m=>m.id!==id);
    }
    // Stare wpisy z zakładki Serwis (sprzed Magazynu): bez kodu i bez żadnej historii serwisu — archiwizujemy (nic nie kasujemy)
    function whCleanOldService(machines){
      const isOld=m=>!m.archived&&!m.code&&!(m.serviceLog&&m.serviceLog.length);
      if(!(machines||[]).some(isOld))return machines;
      return machines.map(m=>isOld(m)?{...m,archived:true,archivedReason:"stary wpis Serwis (sprzed Magazynu)"}:m);
    }

    // Stan sztuki WYLICZANY z wypożyczeń: wolna / wypożyczona / zarezerwowana
    function whCardState(card,rentals){
      const linked=(rentals||[]).filter(r=>r.machineId===card.id&&r.status==="aktywne");
      const out=linked.find(r=>!r.reserved),res=linked.find(r=>r.reserved);
      return out?{kind:"out",rental:out}:res?{kind:"reserved",rental:res}:{kind:"free",rental:null};
    }
    // Serwis: bez daty = "brak danych" (nie alarmujemy), dalej jak w starej zakładce Serwis
    function whServiceInfo(card,today){
      if(!card.lastServiceDate)return {status:"brak",left:null};
      const days=Math.round((new Date(today)-new Date(card.lastServiceDate))/86400000);
      const left=(+card.servicePeriodDays||365)-days;
      return {status:left<0?"zaległy":left<30?"wkrótce":"ok",left};
    }
    // Dane do wyboru sztuki przy wypożyczeniu
    function whPickerInfo(machines,rentals,stock,eq,excludeRentalId){
      const cards=whCards(machines,eq);
      const act=(rentals||[]).filter(r=>r.status==="aktywne"&&r.id!==excludeRentalId);
      const busy={};cards.forEach(c=>{const r=act.find(x=>x.machineId===c.id);if(r)busy[c.id]=r;});
      const unlinked=act.filter(r=>r.equipment===eq&&!r.machineId).length;
      const legacy=whLegacy(stock,machines,eq);
      return {cards,busy,legacy,legacyFree:Math.max(0,legacy-unlinked)};
    }
    // Domyślnie wybrana sztuka w nowym wypożyczeniu: tylko gdy typ nie ma już starszych sztuk bez karty (wtedy każda sztuka ma kartę)
    function whDefaultCardId(machines,rentals,stock,eq,excludeId){
      const i=whPickerInfo(machines,rentals,stock,eq,excludeId);
      if(!i.cards.length||i.legacyFree>0)return null;
      const free=i.cards.find(c=>!i.busy[c.id]);
      return free?free.id:null;
    }
    // Zapisujemy powiązanie tylko wtedy, gdy karta istnieje, jest aktywna i jest tego samego typu co wypożyczany sprzęt
    function whValidMachineId(machines,eq,id){
      return id&&(machines||[]).some(m=>m.id===id&&!m.archived&&m.type===eq)?id:null;
    }
    // Koszt zakupu typu: sztuki z ceną wg karty, pozostałe wg domyślnej ceny typu (bez kart wynik = cena × liczba sztuk, jak dawniej)
    // Wycofane sztuki (sprzedane, zepsute) NIE znikają z kosztu: ich cena zakupu zostaje w inwestycji, żeby zwrot (Opłacalność) był prawdziwy.
    // Koszt wycofanej sztuki = jej cena z karty albo (gdy brak) domyślna cena typu; po trwałym usunięciu karty z archiwum koszt jest
    // zapamiętany w stock.costs[eq].retiredPurchase.
    function whRetiredCost(stock,machines,eq){
      const unit=+((stock&&stock.costs&&stock.costs[eq]&&stock.costs[eq].purchase)||0);
      const kept=+((stock&&stock.costs&&stock.costs[eq]&&stock.costs[eq].retiredPurchase)||0);
      return (machines||[]).filter(m=>m.type===eq&&m.archived&&m.retired).reduce((s,m)=>s+((+m.price||0)>0?+m.price:unit),0)+kept;
    }
    function whPurchaseTotal(stock,machines,eq){
      const unit=+((stock&&stock.costs&&stock.costs[eq]&&stock.costs[eq].purchase)||0);
      const priced=whCards(machines,eq).map(m=>+m.price||0).filter(p=>p>0);
      return Math.max(0,whQty(stock,eq)-priced.length)*unit+priced.reduce((a,b)=>a+b,0)+whRetiredCost(stock,machines,eq);
    }

    // ── Kolejność typów sprzętu w obrębie grupy (stock.order = {szyny:[nazwy], wozki:[...], balkoniki:[...]}) ──
    // Zapisywana kolejność jest stosowana w getActiveEquipmentNames (core.js), więc obowiązuje też w wypożyczeniach i Statystykach.
    const whCatOf=(stock,name)=>{const m=((stock&&stock.equipment)||[]).filter(x=>x.name===name);return m.length?m[m.length-1].category:null;};
    const whGroupNames=(stock,key)=>getActiveEquipmentNames(stock).filter(n=>whCatOf(stock,n)===key);
    function whMoveType(stock,key,name,dir){
      const names=whGroupNames(stock,key);
      const i=names.indexOf(name),j=i+dir;
      if(i<0||j<0||j>=names.length)return stock;
      const next=names.slice();[next[i],next[j]]=[next[j],next[i]];
      return {...(stock||{}),order:{...((stock&&stock.order)||{}),[key]:next}};
    }

    // ── Przeniesienie sztuki pod inną nazwę sprzętu ("Przenieś do modelu") ────────
    // Nic nie jest kasowane. Ze sztuką idą: jej wypożyczenia, wpisy serwisu, uwagi i liczba sztuk (z historią wstecz).
    // Gdy pod starą nazwą nie zostaje żadna sztuka, przechodzi też cała reszta, co była zapisana pod tą nazwą,
    // a stara nazwa dostaje "nagrobek" (jak przy usuwaniu typu), żeby nie pojawiła się z powrotem jako pusta.
    // Dni przed datą dodania nazwy nie liczą się w obłożeniu, więc pojemność obu nazw składamy od ich własnych dat.
    function whStartOf(stock,rentals,eq){   // ta sama reguła co start w occupancyForEq
      const added=((stock&&stock.addedDate)||{})[eq]||"";
      const first=(rentals||[]).filter(r=>r&&r.equipment===eq&&r.startDate&&!r.reserved).reduce((m,r)=>(!m||r.startDate<m)?r.startDate:m,"");
      return [added,first].filter(Boolean).sort()[0]||"";
    }
    // Historia liczby sztuk z funkcji capFn(dzień): wpisy tylko tam, gdzie liczba się zmienia
    function whBuildHistory(eq,points,capFn){
      let prev=null;const out=[];
      [...new Set(points.filter(Boolean))].sort().forEach(d=>{
        const q=capFn(d);
        if(q<1)return;
        if(prev!==null&&q!==prev)out.push({eq,qty:q,prev,from:d});
        prev=q;
      });
      return out;
    }
    // Zwraca {error} albo {stock,machines,rentals,finances,info}; info opisuje, co się przenosi (do podglądu przed zgodą).
    // Funkcja niczego nie zmienia w podanych danych, więc można nią liczyć podgląd.
    function whMoveCard(stock,machines,rentals,finances,cardId,target,today){
      const s0=stock||{},ms=machines||[],rs=rentals||[],fs=finances||[];
      const card=ms.find(m=>m.id===cardId);
      if(!card||card.archived)return {error:"Nie znaleziono tej karty"};
      const from=card.type,typed=String(target||"").trim();
      if(!typed)return {error:"Wybierz albo wpisz nazwę"};
      const active=getActiveEquipmentNames(s0);
      const same=active.find(n=>whNorm(n)===whNorm(typed));
      const to=same||typed;
      if(whNorm(to)===whNorm(from))return {error:"Ta sztuka już jest pod tą nazwą"};
      const catTo=whCatOf(s0,to)||(WOZEK_EQUIPMENT.includes(to)?"wozki":null);   // nazwy z kodu apki mogą nie mieć jeszcze wpisu w katalogu
      if(same&&catTo!=="wozki")return {error:"Ta nazwa należy do innej grupy sprzętu"};
      if(!same&&((s0.equipment||[]).some(e=>!e.deleted&&e.hidden&&whNorm(e.name)===whNorm(to))))return {error:"Ta nazwa jest w archiwum. Przywróć ją najpierw na dole strony."};
      const isNew=!same;

      const others=ms.filter(m=>m.type===from&&m.id!==card.id);
      const hist=s0.history||[];
      const cx=(s0.costs||{})[from]||{},cy=isNew?{}:((s0.costs||{})[to]||{});
      const qtyFrom=whQty(s0,from),qtyTo=isNew?0:whQty(s0,to);
      const full=others.filter(m=>!m.archived).length===0&&qtyFrom<=1;   // pod starą nazwą nie zostaje żadna sztuka
      // "zawsze była jedna sztuka": wtedy wypożyczenia bez wybranej sztuki na pewno dotyczyły tej
      const single=full&&!others.some(m=>m.retired)&&!(+cx.retiredPurchase>0)&&
        hist.filter(h=>h.eq===from).every(h=>(+h.qty||1)===1&&(h.prev==null||+h.prev===1));

      // ── wypożyczenia i wpisy w Finansach ──
      let linked=0,moved=0,movedActive=0,ofCard=0,ofCardActive=0;
      const newRentals=rs.map(r=>{
        if(!r)return r;
        const mine=r.machineId===card.id;
        if(r.equipment!==from)return r;
        if(!full&&!mine)return r;
        const link=full&&!r.machineId&&(r.status==="aktywne"||single);
        if(link)linked++;
        moved++;if(r.status==="aktywne")movedActive++;
        if(mine||link){ofCard++;if(r.status==="aktywne")ofCardActive++;}
        return link?{...r,equipment:to,machineId:card.id}:{...r,equipment:to};
      });
      const movedIds=new Set([card.id,...(full?others.map(m=>m.id):[])]);
      const saleIds=new Set([...movedIds].map(id=>"sprzedaz-"+id));
      let finChanged=false;
      const newFinances=fs.map(f=>{
        if(!f||!((full&&f.eq===from)||saleIds.has(f.sourceId)))return f;
        finChanged=true;return {...f,eq:to};
      });

      // ── karty: nazwa, wymiary, cena i ślad starej nazwy ──
      const unitFrom=+cx.purchase||0;
      const unitTo=isNew?unitFrom:(+cy.purchase||0);
      let priceFromModel=0;
      const newMachines=ms.map(m=>{
        if(!movedIds.has(m.id))return m;
        const o={...m,type:to};
        if(!(+m.price>0)){
          if(unitFrom>0&&unitFrom!==unitTo)o.price=unitFrom;   // ta sama kwota w inwestycji co przed przeniesieniem
          else if(!(unitFrom>0)&&unitTo>0&&(!m.archived||m.retired))priceFromModel=unitTo;
        }
        if(m.id===card.id){
          const sw=m.seatWidth||(s0.seatWidth||{})[from]||"",tw=m.totalWidth||(s0.totalWidth||{})[from]||"";
          if(sw||tw){o.seatWidth=String(sw);o.totalWidth=String(tw);}
          o.notes=(m.notes?m.notes+" · ":"")+"Wcześniej: "+from;
        }
        return o;
      });

      // ── liczba sztuk i jej historia ──
      const startFrom=whStartOf(s0,rs,from),startTo=isNew?"":whStartOf(s0,rs,to);
      const capFrom=d=>(!startFrom||d>=startFrom)?whCapAt(s0,from,d):0;
      const capTo=d=>isNew?0:((!startTo||d>=startTo)?whCapAt(s0,to,d):0);
      const firstOfCard=rs.filter(r=>r&&r.machineId===card.id&&r.startDate&&!r.reserved).reduce((m,r)=>(!m||r.startDate<m)?r.startDate:m,"");
      let since=startFrom;   // od kiedy ta jedna sztuka liczy się w pojemności (przy przeniesieniu części)
      if(card.purchaseDate&&card.purchaseDate>since)since=card.purchaseDate;
      if(firstOfCard&&firstOfCard<since)since=firstOfCard;
      if(since>today)since=today;
      const taken=d=>full?capFrom(d):((!since||d>=since)?1:0);
      const points=["0000-01-01",startFrom,startTo,full?"":since,today,...hist.filter(h=>h.eq===from||h.eq===to).map(h=>h.from)].filter(d=>d&&d<=today);
      const histTo=whBuildHistory(to,points,d=>capTo(d)+taken(d));
      const histFrom=full?[]:whBuildHistory(from,points,d=>{const c=capFrom(d);return c-((taken(d)&&c>=2)?1:0);});
      const s={...s0};
      s.history=[...hist.filter(h=>h.eq!==from&&h.eq!==to),...histFrom,...histTo];
      s.qty={...(s0.qty||{}),[to]:qtyTo+(full?qtyFrom:1)};
      if(!full)s.qty[from]=Math.max(1,qtyFrom-1);
      const startNew=[startTo,full?startFrom:since].filter(Boolean).sort()[0]||"";
      if(startNew&&(isNew||startNew!==startTo))s.addedDate={...(s0.addedDate||{}),[to]:startNew};

      // ── koszty, uwagi, ustawienia nazwy ──
      const costs={...(s0.costs||{})};
      const repairsFrom=full?(cx.repairs||[]).map(r=>{
        if(!single||!card.code)return r;   // naprawa "całego sprzętu" o jednej sztuce: dopisujemy, której dotyczyła
        const n=r.notes!=null?r.notes:(r.desc||"");
        return {...r,notes:(n?n+" ":"")+"("+card.code+")"};
      }):[];
      if(full||isNew){
        costs[to]={...(full?cx:{}),...cy,purchase:unitTo,repairs:[...(cy.repairs||[]),...repairsFrom]};
        const kept=(+cy.retiredPurchase||0)+(full?(+cx.retiredPurchase||0):0);
        if(kept>0)costs[to].retiredPurchase=kept;
      }
      const issues={...(s0.issues||{})};
      const list=issues[from]||[];
      const goes=list.filter(i=>full||i.machineId===card.id)
        .map(i=>(full&&!i.machineId&&(single||!i.done))?{...i,machineId:card.id}:i);
      if(goes.length){
        issues[to]=[...(issues[to]||[]),...goes];
        if(!full)issues[from]=list.filter(i=>i.machineId!==card.id);
      }
      if(isNew){
        const di=(s0.durationInclude||{})[from];
        if(di!==undefined)s.durationInclude={...(s0.durationInclude||{}),[to]:di};
      }
      const catalog=s0.equipment||[];
      s.equipment=active.includes(to)&&whCatOf(s0,to)?catalog:[...catalog.filter(e=>e.name!==to),{name:to,category:"wozki",hidden:false}];
      if(full){
        delete costs[from];delete issues[from];
        ["qty","addedDate","seatWidth","totalWidth","durationInclude"].forEach(k=>{if(s[k]&&typeof s[k]==="object"){const c={...s[k]};delete c[from];s[k]=c;}});
        if(s.order){const o={};Object.keys(s.order).forEach(g=>{o[g]=(s.order[g]||[]).filter(n=>n!==from);});s.order=o;}
        if(typeof s[from]==="number")delete s[from];
        s.equipment=[...s.equipment.filter(e=>e.name!==from),{name:from,category:whCatOf(s0,from)||"wozki",hidden:true,deleted:true}];
      }
      s.costs=costs;s.issues=issues;

      const info={code:card.code||"(bez kodu)",from,to,isNew,full,
        ofCard,ofCardActive,linked,others:moved-ofCard,othersActive:movedActive-ofCardActive,
        srv:(card.serviceLog||[]).length,issues:goes.length,
        repairs:repairsFrom.length,archived:full?others.length:0,
        left:full?0:qtyFrom-1,
        leftUnlinked:full?0:rs.filter(r=>r&&r.equipment===from&&r.status==="aktywne"&&!r.machineId).length,
        priceFromModel};
      return {stock:s,machines:newMachines,rentals:newRentals,finances:finChanged?newFinances:fs,info};
    }

    // ── Usuwanie na stałe (tylko z archiwum) ──────────────────────────────────────
    // Typ sprzętu: znika cała jego konfiguracja (liczba sztuk, daty, koszty, historia pojemności, uwagi, kolejność) oraz jego karty.
    // Wypożyczenia z historii NIE są ruszane (zostają z nazwą sprzętu). W katalogu zostaje jeden "nagrobek" {deleted:true},
    // żeby sprzęt zapisany w kodzie (EQUIPMENT) nie pojawił się znowu jako aktywny.
    function whDeleteType(stock,machines,rentals,name){
      if((rentals||[]).some(r=>r.equipment===name&&r.status==="aktywne"))return {error:"Ten sprzęt ma aktywne wypożyczenie. Najpierw je zakończ."};
      const s={...(stock||{})};
      ["qty","addedDate","costs","seatWidth","totalWidth","durationInclude","issues"].forEach(k=>{if(s[k]&&typeof s[k]==="object"){const c={...s[k]};delete c[name];s[k]=c;}});
      if(s.history)s.history=s.history.filter(h=>h.eq!==name);
      if(s.order){const o={};Object.keys(s.order).forEach(g=>{o[g]=(s.order[g]||[]).filter(n=>n!==name);});s.order=o;}
      if(typeof s[name]==="number")delete s[name];
      const cat=whCatOf(stock,name);
      s.equipment=[...((stock&&stock.equipment)||[]).filter(e=>e.name!==name),{name,category:cat,hidden:true,deleted:true}];
      const cards=(machines||[]).filter(m=>m.type===name);
      return {stock:s,machines:(machines||[]).filter(m=>m.type!==name),removedCards:cards.length};
    }
    // Karta z archiwum: znika razem z historią serwisu, ale KOSZTY zostają jako naprawy typu (ROI i Finanse się nie zmieniają).
    function whPurgeCard(stock,machines,id){
      const c=(machines||[]).find(m=>m.id===id);
      if(!c)return null;
      const costly=(c.serviceLog||[]).filter(e=>+e.cost>0);
      let s=stock||{};const finMap=[];
      if(c.archived&&c.retired){   // trwałe usunięcie wycofanej sztuki: jej koszt zakupu zostaje w inwestycji typu
        const unit=+((s.costs||{})[c.type]&&(s.costs||{})[c.type].purchase||0);
        const cur0=(s.costs||{})[c.type]||{purchase:0,repairs:[]};
        s={...s,costs:{...(s.costs||{}),[c.type]:{...cur0,retiredPurchase:(+cur0.retiredPurchase||0)+((+c.price||0)>0?+c.price:unit)}}};
      }
      if(costly.length){
        const cur=(s.costs||{})[c.type]||{purchase:0,repairs:[]};
        const add=costly.map(e=>{
          const rid=c.id+"-"+e.id;
          finMap.push({from:"serwis-"+c.id+"-"+e.id,to:"naprawa-"+rid});
          return {id:rid,date:e.date,amount:+e.cost,kind:e.type||"Serwis",notes:e.notes||"",desc:(e.type||"Serwis")+(e.notes?" – "+e.notes:"")+" ("+(c.code||c.type)+")"};
        });
        s={...s,costs:{...(s.costs||{}),[c.type]:{...cur,repairs:[...(cur.repairs||[]),...add]}}};
      }
      return {stock:s,machines:machines.filter(m=>m.id!==id),finMap,movedCost:costly.reduce((a,e)=>a+(+e.cost||0),0),lostEntries:(c.serviceLog||[]).length-costly.length};
    }

    // ── Serwis i naprawy na poziomie sprzętu: wpisy kart (machines[].serviceLog) + naprawy typu (stock.costs[eq].repairs) ──
    function whServiceEntries(stock,machines,eq){
      const out=[];
      (machines||[]).filter(m=>m.type===eq).forEach(m=>(m.serviceLog||[]).forEach(s=>out.push({key:"c"+m.id+"-"+s.id,src:"card",cardId:m.id,code:m.code||"",entryId:s.id,date:s.date||"",kind:s.type||"",notes:s.notes||"",cost:+s.cost||0})));
      const reps=((((stock||{}).costs||{})[eq]||{}).repairs)||[];
      reps.forEach(r=>out.push({key:"t"+r.id,src:"type",cardId:null,code:"",entryId:r.id,date:r.date||"",kind:r.kind||"Naprawa",notes:r.notes!=null?r.notes:(r.desc||""),cost:+r.amount||0}));
      return out.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    }
    // Wszystkie wpisy serwisu i napraw z kosztem (karty sztuk + naprawy całego sprzętu): karta "Koszty firmy" w Finansach i wiersze w Budżecie (Firma → Serwis).
    // Zwraca [{key,src:"card"|"type",cardId,entryId,eq,date,amount,cost,kind,notes,desc}]; src/cardId/entryId/eq wskazują wpis do edycji (whUpdateServiceEntry).
    function whServiceCostsAll(stock,machines){
      const out=[];
      (machines||[]).forEach(m=>(m.serviceLog||[]).forEach(s=>{if(+s.cost>0)out.push({key:"c"+m.id+"-"+s.id,src:"card",cardId:m.id,entryId:s.id,eq:m.type,code:m.code||"",date:s.date||"",amount:+s.cost,cost:+s.cost,kind:s.type||"Serwis",notes:s.notes||"",desc:(s.type||"Serwis")+(s.notes?" – "+s.notes:"")+" ("+(m.code||m.name||m.type)+")"});}));
      const costs=((stock||{}).costs)||{};
      Object.keys(costs).forEach(eq=>((costs[eq]||{}).repairs||[]).forEach(r=>{if(+r.amount>0)out.push({key:"t"+r.id,src:"type",cardId:null,entryId:r.id,eq,code:"",date:r.date||"",amount:+r.amount,cost:+r.amount,kind:r.kind||"Naprawa",notes:r.notes!=null?r.notes:(r.desc||""),desc:(r.desc||r.kind||"Naprawa")+" ("+eq+")"});}));
      return out;
    }
    // Poprawa wpisu serwisu (data, rodzaj, opis, koszt); ref = {src,cardId,entryId,eq}. Zwraca {stock,machines}.
    function whUpdateServiceEntry(stock,machines,ref,f){
      const cost=+f.cost||0;
      if(ref.src==="card"){
        const ms=(machines||[]).map(m=>{
          if(m.id!==ref.cardId)return m;
          const log=(m.serviceLog||[]).map(x=>x.id===ref.entryId?{...x,date:f.date,type:f.type,notes:f.notes||"",cost}:x);
          const last=log.length?log.reduce((a,b)=>a.date>b.date?a:b).date:"";
          return {...m,serviceLog:log,lastServiceDate:last};
        });
        return {stock,machines:ms};
      }
      const cur=((stock||{}).costs||{})[ref.eq];
      if(!cur)return {stock,machines};
      const repairs=(cur.repairs||[]).map(r=>String(r.id)===String(ref.entryId)?{...r,date:f.date,amount:cost,kind:f.type,notes:f.notes||"",desc:f.type+(f.notes?" – "+f.notes:"")}:r);
      return {stock:{...stock,costs:{...stock.costs,[ref.eq]:{...cur,repairs}}},machines};
    }
    // Usunięcie wpisu serwisu (to samo co "×" w Magazynie)
    function whDeleteServiceEntry(stock,machines,ref){
      if(ref.src==="card"){
        const ms=(machines||[]).map(m=>{
          if(m.id!==ref.cardId)return m;
          const log=(m.serviceLog||[]).filter(x=>x.id!==ref.entryId);
          const last=log.length?log.reduce((a,b)=>a.date>b.date?a:b).date:"";
          return {...m,serviceLog:log,lastServiceDate:last};
        });
        return {stock,machines:ms};
      }
      return {stock:whRemoveTypeRepair(stock,ref.eq,ref.entryId),machines};
    }
    // Wpis bez wskazania sztuki: zapisywany jako naprawa typu (tak samo czyta go ROI w Statystykach)
    function whAddTypeRepair(stock,eq,f){
      const cur=((stock||{}).costs||{})[eq]||{purchase:0,repairs:[]};
      let n=Date.now();const ids=new Set((cur.repairs||[]).map(r=>String(r.id)));
      while(ids.has(String(n)))n++;
      const id=String(n);
      const rep={id,date:f.date,amount:+f.cost||0,kind:f.type,notes:f.notes||"",desc:f.type+(f.notes?" – "+f.notes:"")};
      return {stock:{...(stock||{}),costs:{...((stock||{}).costs||{}),[eq]:{...cur,repairs:[...(cur.repairs||[]),rep]}}},id};
    }
    function whRemoveTypeRepair(stock,eq,id){
      const cur=((stock||{}).costs||{})[eq];
      if(!cur)return stock;
      return {...stock,costs:{...stock.costs,[eq]:{...cur,repairs:(cur.repairs||[]).filter(r=>String(r.id)!==String(id))}}};
    }

    // ── Uwagi do sprzętu (np. "wymienić rzepy", "dokręcić śrubki"): stock.issues[eq] = [{id,text,created,done,doneDate,machineId}] ──
    function whAddIssue(stock,eq,text,machineId,today){
      const list=((stock||{}).issues||{})[eq]||[];
      let n=Date.now();const ids=new Set(list.map(i=>i.id));while(ids.has(n))n++;
      return {...(stock||{}),issues:{...((stock||{}).issues||{}),[eq]:[...list,{id:n,text:String(text).trim(),created:today,done:false,doneDate:"",machineId:machineId||null}]}};
    }
    function whSetIssue(stock,eq,id,patch){
      const list=((stock||{}).issues||{})[eq]||[];
      return {...(stock||{}),issues:{...((stock||{}).issues||{}),[eq]:list.map(i=>i.id===id?{...i,...patch}:i)}};
    }
    function whRemoveIssue(stock,eq,id){
      const list=((stock||{}).issues||{})[eq]||[];
      return {...(stock||{}),issues:{...((stock||{}).issues||{}),[eq]:list.filter(i=>i.id!==id)}};
    }
    // Podsumowanie dla Pulpitu i nagłówka Magazynu (tylko aktywne typy): otwarte uwagi i sztuki z serwisem po terminie lub wkrótce
    function whAttention(stock,machines,today,names){
      const set=new Set(names||[]);
      const issues=[];
      Object.keys((stock&&stock.issues)||{}).forEach(eq=>{if(set.has(eq))(stock.issues[eq]||[]).filter(i=>!i.done).forEach(i=>issues.push({eq,...i}));});
      const due=[];
      (machines||[]).filter(m=>!m.archived&&set.has(m.type)).forEach(c=>{const s=whServiceInfo(c,today);if(s.status==="zaległy"||s.status==="wkrótce")due.push({c,s});});
      due.sort((a,b)=>a.s.left-b.s.left);
      return {issues,due};
    }
