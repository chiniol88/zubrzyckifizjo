    // ── TRYB DEMO ─────────────────────────────────────────────────────────────────
    // Włączony = apka pracuje na wymyślonych osobach i kwotach, trzymanych tylko w pamięci otwartej karty. Sam przełącznik (FZ_DEMO) jest na początku core.js.
    // Prawdziwe dane nie są wtedy ani wczytywane, ani zapisywane: apiFetch (core.js) zamiast do bazy trafia do demoFetch.
    // Znacznik leży w przeglądarce, więc demo zostaje włączone po odświeżeniu i ponownym otwarciu, dopóki się go nie wyłączy.
    // Zmiany zrobione w demo znikają po odświeżeniu. NOWY ZBIÓR DANYCH W APCE = dopisać go też w demoData.

    // „Baza” trybu demo: te same odpowiedzi co prawdziwa, ale z pamięci
    let _demoDb=null;
    function demoDb(){
      if(!_demoDb){_demoDb={};const d=demoData();Object.keys(d).forEach(k=>{_demoDb[k]={_d:d[k],_ts:Date.now()};});}
      return _demoDb;
    }
    async function demoFetch(url,o){
      const db=demoDb(),odp=(b,s)=>new Response(JSON.stringify(b),{status:s||200,headers:{"Content-Type":"application/json"}});
      if(o&&o.method==="POST"){const b=JSON.parse(o.body);if(b&&b.key)db[b.key]=b.value;return odp([],201);}
      const m=/key=eq\.([^&]+)/.exec(String(url)),row=m?db[m[1]]:undefined;
      if(row===undefined)return odp([]);
      return odp([/select=ts:/.test(String(url))?{ts:String(row._ts||0)}:{value:row}]);
    }

    // Wymyślone dane, liczone od dzisiejszej daty. „Losowanie” ma stały początek, więc demo za każdym razem wygląda tak samo.
    function demoData(){
      const T=todayLocal(),D=n=>addDays(T,n);
      let ziarno=20270122;
      const los=()=>{ziarno=(ziarno*16807)%2147483647;return (ziarno-1)/2147483646;};
      const z=a=>a[Math.floor(los()*a.length)];
      const MIASTA=["Gliwice","Zabrze","Gliwice","Bytom","Gliwice","Knurów","Ruda Śląska","Gliwice","Tarnowskie Góry","Zabrze","Mikołów","Chorzów"];
      const DOJAZD={Gliwice:50,Zabrze:60,"Knurów":70,Bytom:80,"Ruda Śląska":80,"Mikołów":100,"Chorzów":100,"Tarnowskie Góry":100};
      const ULICE=["Kwiatowa","Słoneczna","Leśna","Polna","Lipowa","Ogrodowa","Brzozowa","Łąkowa","Klonowa","Wiosenna","Akacjowa","Sosnowa","Wiśniowa","Cicha","Zielona","Krótka","Szkolna","Parkowa","Jasna","Spokojna","Topolowa","Jesionowa"];
      const LUDZIE=("Tadeusz Lis,Irena Sowa,Jan Wrona,Krystyna Wilk,Ryszard Kos,Danuta Pliszka,Piotr Bocian,"+            // 0–6 wizyty
        "Alina Kot,Stefan Karp,Marek Bąk,Adam Zając,"+                                                                   // 7–10 szyny teraz
        "Helena Sikora,Zofia Gil,Barbara Dudek,Jerzy Kawka,Teresa Jeż,"+                                                 // 11–15 co miesiąc teraz
        "Renata Słowik,Władysław Kruk,Genowefa Łoś,Edward Okoń,Janina Czapla,Kazimierz Borsuk,"+                         // 16–21 wózki NFZ
        "Paweł Czyż,Ewa Kania,Michał Dzik,Kamil Szpak,Monika Ryś,Tomasz Żuk,Joanna Drozd,Robert Jeleń,Magda Zięba,Łukasz Gawron,Anna Skowronek,Grzegorz Sokół,Beata Motyl,Rafał Rak,"+   // 22–35 szyny dawniej
        "Halina Kuna,Zbigniew Żuraw,Wanda Perkoz,Henryk Baran,Maria Chomik,Stanisław Koza,Jadwiga Trzmiel,Leszek Sum").split(",");   // 36–43 co miesiąc dawniej
      const SZYNA=["Rekonstrukcja ACL, kolano lewe","Rekonstrukcja ACL, kolano prawe","Endoproteza kolana prawego","Endoproteza kolana lewego","Artroskopia kolana, szycie łąkotki","Złamanie rzepki, po operacji"];
      const CHOD=["Złamanie szyjki kości udowej","Stan po udarze","Endoproteza biodra","Niewydolność krążenia, krótki dystans chodu"];
      const WIZ=["Stan po udarze, niedowład lewej strony","Endoproteza biodra prawego","Zespół bólowy kręgosłupa lędźwiowego","Złamanie szyjki kości udowej","Choroba Parkinsona","Bark zamrożony","Stwardnienie rozsiane"];
      const UWAGI={0:"Drugie piętro, winda działa. Ćwiczenia przy balkoniku.",1:"Pies w domu, zadzwonić przed przyjazdem.",3:"Najlepiej po 16:00.",5:"Klucz do bramy u sąsiadki z parteru.",7:"Dzwonić po 15:00.",9:"Czwarte piętro bez windy.",11:"Wózek potrzebny też na wyjazdy do lekarza.",14:"Kontakt przez córkę."};
      const KTO={0:"żona",3:"syn",11:"córka",13:"mąż",14:"córka",15:"wnuczka",17:"syn",18:"córka"};
      const bezOgonkow=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").replace(/ /g,".");
      const tel=(i,x)=>"100 "+(200+i)+" "+(300+(i*37+x)%600);   // numery z „10” na początku nie są w Polsce przydzielone: „Zadzwoń” w demo nie trafi do obcej osoby

      const patients=LUDZIE.map((name,i)=>{
        const mail=i%3===0?bezOgonkow(name)+"@example.com":"",wiek=i<7?52+(i*7)%34:i<11||(i>21&&i<36)?24+(i*11)%45:68+(i*5)%22;
        const ur=i<3?D([1,4,9][i]):D(-(20+(i*53)%320));   // trzy najbliższe urodziny widać na Pulpicie
        return {id:1001+i,name,phone:tel(i,0),phones:KTO[i]?[{id:1,number:tel(i,211),label:KTO[i]}]:[],
          ...(mail?{email:mail,emails:[{id:1,address:mail,label:""}]}:{}),
          address:"ul. "+ULICE[(i*5)%ULICE.length]+" "+(1+(i*13)%58)+(i%4===1?"/"+(1+i%9):"")+", "+MIASTA[i%MIASTA.length],
          diagnosis:i<7?WIZ[i]:i<11||(i>21&&i<36)?SZYNA[i%SZYNA.length]:CHOD[i%CHOD.length],
          notes:UWAGI[i]||"",defaultPrice:i<7?(i===5?"200":"230"):"",birthday:((+T.slice(0,4)-wiek)+ur.slice(4)).replace("-02-29","-02-28")};
      });
      const kto=i=>({patientId:patients[i].id,patientName:patients[i].name});
      const finances=[];let nr=900000;
      const wplyw=(sourceId,date,category,amount,description)=>{finances.push({id:++nr,sourceId,date,type:"przychód",category,amount,description});};

      // ── wizyty: stałe dni tygodnia, z przerwami ──
      const PRZEBIEG=["Ćwiczenia równoważne, chód przy balkoniku 40 m.","Mobilizacja stawu, zgięcie 95 stopni.","Mniejszy ból, zwiększone obciążenie.","Ćwiczenia oporowe z taśmą, 3 serie.","Instruktaż dla rodziny: przesiadanie z łóżka na krzesło.","Praca nad wzorcem chodu, schody z asekuracją.",""];
      const visits=[];let vid=500000;
      const wizyta=(i,dzien,time)=>{
        const n=dateDiff(T,dzien),odw=n<0&&los()<0.04;
        const v={id:++vid,date:dzien,time,type:i===2?"Masaż leczniczy":"Rehabilitacja domowa",price:patients[i].defaultPrice,status:odw?"anulowana":n<0?"zakończona":"zaplanowana",...kto(i),notes:n<0&&!odw?z(PRZEBIEG):""};
        visits.push(v);
        if(n<0&&!odw)wplyw("visit-"+v.id,dzien,"Wizyta",+v.price,"Wizyta – "+v.patientName);
      };
      const GRAFIK=[[0,1,"16:00",-330,24],[0,4,"16:00",-120,24],[1,2,"15:45",-95,24],[2,3,"17:00",-215,-70],[2,3,"17:00",-24,24],[3,5,"16:30",-160,24],[4,2,"18:00",-335,-185],[5,1,"17:30",-62,24],[6,4,"18:15",-255,-110],[1,5,"15:30",-300,-220]];
      for(let n=-335;n<=24;n++){
        const dzien=D(n),wd=new Date(dzien+"T12:00:00").getDay();
        GRAFIK.forEach(([i,w,time,od,d0])=>{if(wd===w&&n>=od&&n<=d0&&(n>-3||los()<0.88))wizyta(i,dzien,time);});
      }
      [[0,3,"16:30"],[1,0,"17:15"]].forEach(([n,i,time])=>{if(!visits.some(v=>v.date===D(n)))wizyta(i,D(n),time);});   // dziś i jutro zawsze coś jest

      // ── sprzęt ──
      const K1="Artromot K1 2025",K1A="Artromot K1 I",KIN="Kinetec Spectra",AMB="Ambonka Paula",BAL="Balkonik ortopedyczny",TIM="Wózek inwalidzki Elite Tim",V500="Wózek Vermeiren V500",D200="Wózek Vermeiren D200";
      const sztuka=(id,type,code,serialNo,kupiona,price,reszta)=>({id,type,code,serialNo,purchaseDate:D(kupiona),price,notes:"",lastServiceDate:"",servicePeriodDays:365,serviceLog:[],archived:false,createdAt:D(kupiona),...reszta});
      const machines=[
        sztuka(1,K1,"S-01","DEMO-25-0417",-610,6400,{lastServiceDate:D(-352),serviceLog:[{id:1,date:D(-352),kind:"Przegląd",type:"Przegląd",desc:"Przegląd roczny",cost:180}]}),
        sztuka(2,K1,"S-02","DEMO-25-0533",-420,6400,{lastServiceDate:D(-60),serviceLog:[{id:1,date:D(-60),kind:"Przegląd",type:"Przegląd",desc:"Przegląd roczny",cost:180}]}),
        sztuka(3,KIN,"S-03","DEMO-SP-118",-820,3800,{lastServiceDate:D(-96),serviceLog:[{id:1,date:D(-96),kind:"Naprawa",type:"Naprawa",desc:"Wymiana przewodu pilota",cost:240}]}),
        sztuka(4,K1A,"S-04","DEMO-K1-072",-900,4100,{lastServiceDate:D(-140),serviceLog:[]}),
        sztuka(5,TIM,"W-01","",-700,620,{seatWidth:"46",totalWidth:"64",features:{brakes:true}}),
        sztuka(6,V500,"W-02","",-560,980,{seatWidth:"43",totalWidth:"61",features:{brakes:true,antitip:true}}),
        sztuka(7,D200,"W-03","",-380,1150,{seatWidth:"50",totalWidth:"69",features:{antitip:true}}),
        sztuka(8,AMB,"A-01","",-640,420,{}),sztuka(9,AMB,"A-02","",-640,420,{}),sztuka(10,AMB,"A-03","",-300,450,{}),
        sztuka(11,BAL,"B-01","",-500,160,{}),sztuka(12,BAL,"B-02","",-500,160,{})];
      const typ=(name,category,hidden)=>({name,category,hidden:!!hidden});
      const stock={
        equipment:[typ(K1,"szyny"),typ(K1A,"szyny"),typ(KIN,"szyny"),typ("Kinetec Spectra SZ","szyny",true),typ("Optiflex","szyny",true),typ("OrthoRehab","szyny",true),typ(TIM,"wozki"),typ(V500,"wozki"),typ(D200,"wozki"),typ(AMB,"balkoniki"),typ(BAL,"balkoniki")],
        qty:{[K1]:2,[K1A]:1,[KIN]:1,[TIM]:1,[V500]:1,[D200]:1,[AMB]:3,[BAL]:2},
        addedDate:{[K1]:D(-610),[K1A]:D(-900),[KIN]:D(-820),[TIM]:D(-700),[V500]:D(-560),[D200]:D(-380),[AMB]:D(-640),[BAL]:D(-500)},
        costs:{[K1]:{purchase:6400,repairs:[]},[K1A]:{purchase:4100,repairs:[]},[KIN]:{purchase:3800,repairs:[]},[TIM]:{purchase:620,repairs:[]},[V500]:{purchase:980,repairs:[]},[D200]:{purchase:1150,repairs:[]},[AMB]:{purchase:430,repairs:[]},[BAL]:{purchase:160,repairs:[]}},
        issues:{[KIN]:[{id:1,text:"Wymienić rzepy",created:D(-6),done:false,doneDate:"",machineId:3}],[TIM]:[{id:1,text:"Dopompować koła",created:D(-12),done:false,doneDate:"",machineId:5},{id:2,text:"Dokręcić podnóżek",created:D(-90),done:true,doneDate:D(-84),machineId:5}]}
      };

      // ── wypożyczenia ──
      const rentals=[];let rid=700000,pid=800000;
      const ZRODLA=["reklama","reklama","reklama","reklama","reklama","organicznie","organicznie","szpital","szpital","slawek"];
      const wyp=(i,m,od,reszta)=>{
        const p=patients[i],r={id:++rid,...kto(i),phone:p.phone,address:p.address,equipment:machines[m-1].type,machineId:m,startDate:D(od),startTime:z(["16:30","17:00","17:30","18:00"]),startAllDay:false,endDate:"",endTime:"10:00",endAllDay:true,
          renewable:false,amount:0,amountPaid:0,transport:"",transportPaid:false,transportPaidDate:null,notes:"",source:z(ZRODLA),payments:[],cycles:[],extensions:[],cpm:null,status:"zakończone",...reszta};
        rentals.push(r);return r;
      };
      const opis=(co,r)=>co+" – "+r.patientName+" ("+r.equipment+")";
      const dowoz=(r,oplacony)=>{r.transport=DOJAZD[r.address.split(", ").pop()]||60;if(oplacony){r.transportPaid=true;r.transportPaidDate=r.startDate;wplyw("transport-"+r.id,r.startDate,"Wypożyczalnia",r.transport,opis("Transport",r));}};
      const zaplata=(r,ile,date)=>{const id=++pid;r.payments.push({id,amount:ile,date});r.amountPaid+=ile;wplyw("payment-"+id,date,"Wypożyczalnia",ile,opis("Wypożyczenie",r));};
      const szyna=(i,m,od,dni,reszta)=>{
        const r=wyp(i,m,od,{endDate:D(od+dni),amount:450+200*(dni-14)/7,...reszta});
        r.cpm={brand:m===3?"Kinetec":"Artromot",thigh:38+(i*3)%9,shank:36+(i*5)%8};
        return r;
      };
      const przedluz=(r,zaplacone)=>{
        const id=++pid,stary=r.endDate,nowy=addDays(stary,7);
        r.extensions.push({id,prevEndDate:stary,newEndDate:nowy,endTime:"10:00",amountDue:200,amountPaid:zaplacone?200:0,notes:"",date:stary,paidDate:zaplacone?stary:null});r.endDate=nowy;
        if(zaplacone)wplyw("extend-"+r.id+"-"+id,stary,"Wypożyczalnia",200,opis("Przedłużenie",r));
      };
      // teraz: jedna w trakcie, jedna z odbiorem dziś, jedna po terminie z niezapłaconym przedłużeniem, jedna zarezerwowana
      let r=szyna(7,1,-9,14,{status:"aktywne",source:"reklama"});zaplata(r,450,r.startDate);dowoz(r,true);
      r=szyna(8,2,-14,14,{status:"aktywne",source:"szpital",endAllDay:false,endTime:"17:30",endUntil:"18:00"});zaplata(r,450,r.startDate);dowoz(r,true);
      r=szyna(9,3,-23,14,{status:"aktywne",source:"reklama",notes:"Odbiór po 18:00."});zaplata(r,450,r.startDate);dowoz(r,true);przedluz(r,false);Object.assign(r,{plannedReturn:D(1),plannedReturnAllDay:false,plannedReturnTime:"18:00",plannedReturnUntil:"18:30"});
      r=szyna(10,4,3,14,{status:"aktywne",source:"organicznie",reserved:true,reservedAt:D(-2)});dowoz(r,false);
      // dawniej: każda szyna wstecz, z przerwami między klientami
      let k=22;const kolej=()=>{const i=k;k=k>=35?22:k+1;return i;};
      [[1,-9],[2,-14],[3,-23],[4,-4]].forEach(([m,od])=>{
        let koniec=od-(2+Math.floor(los()*9));
        while(koniec>-335){
          const dni=z([14,14,14,21,21,28]),ext=dni===14&&los()<0.3,start=koniec-dni-(ext?7:0);
          const x=szyna(kolej(),m,start,dni,{});zaplata(x,x.amount,x.startDate);dowoz(x,true);if(ext)przedluz(x,true);
          koniec=start-(4+Math.floor(los()*(m===4?26:14)));
        }
      });
      // co miesiąc: wózki 100, ambonki 100, balkoniki 70; okres = 30 dni
      const comiesiac=(i,m,od,ile,okresy,niezaplacone,reszta)=>{
        const x=wyp(i,m,od,{renewable:true,amount:ile,...reszta});
        for(let n=0;n<okresy;n++){
          const due=D(od+30*n),paid=n<okresy-niezaplacone;
          x.cycles.push({dueDate:due,month:due.slice(0,7),amount:ile,paid,paidDate:paid?due:null});
          if(paid)wplyw("cycle-"+x.id+"-"+due,due,"Wypożyczalnia",ile,opis("Wypożyczenie",x)+" "+new Date(due+"T12:00:00").toLocaleDateString("pl-PL",{day:"numeric",month:"long",year:"numeric"}));
        }
        dowoz(x,true);
        if(x.status==="zakończone")x.endDate=D(od+30*okresy);
        return x;
      };
      const TERAZ={status:"aktywne"};
      comiesiac(11,5,-125,100,5,1,{...TERAZ,source:"szpital"});comiesiac(12,6,-70,100,3,0,{...TERAZ,source:"reklama"});
      comiesiac(13,8,-50,100,2,0,{...TERAZ,source:"organicznie"});comiesiac(14,9,-33,100,2,1,{...TERAZ,source:"szpital"});comiesiac(15,11,-40,70,2,0,{...TERAZ,source:"reklama"});
      [[36,5,-318,100,4],[37,6,-300,100,6],[38,7,-262,100,4],[39,7,-128,100,3],[40,8,-280,100,6],[41,9,-310,100,3],[42,9,-190,100,4],[43,10,-240,100,7],[36,11,-200,70,3],[38,12,-150,70,3]].forEach(a=>comiesiac(a[0],a[1],a[2],a[3],a[4],0,{}));

      // ── wózki na NFZ ──
      const nfz=[[16,-34,"Elite Tim",true,false,"Czeka na potwierdzenie z NFZ."],[17,-12,"Vermeiren D200",false,false,""],[18,null,"",true,false,"Zbiera dokumenty, oddzwonić w przyszłym tygodniu."],[19,-75,"Elite Tim",true,true,""],[20,-142,"Vermeiren V500",true,true,""],[21,-231,"Elite Tim",false,true,""]].map(([i,od,model,orz,gotowe,notes],n)=>{
        const p=patients[i],c={id:600001+n,...kto(i),phone:p.phone,address:p.address,email:p.email||"",hasDisabilityCert:orz,wheelchairModel:model,orderDate:od===null?"":D(od),notes,source:["szpital","reklama","organicznie"][n%3],realized:gotowe};
        if(gotowe)wplyw("wozek-"+c.id,c.orderDate,"Wózek",300,"Wózek – "+c.patientName);
        return c;
      });

      // ── kalendarz i zadania ──
      const events=[
        {id:650001,title:"Zawieźć ulotki do szpitala",date:D(1),allDay:true,time:"10:00",endTime:"",notes:"",address:"",cat:"",repeat:null,skip:[]},
        {id:650002,title:"Przegląd samochodu",date:D(2),allDay:false,time:"08:30",endTime:"09:30",notes:"Zabrać książkę serwisową",address:"ul. Warsztatowa 4, Gliwice",cat:"",repeat:null,skip:[]},
        {id:650003,title:"Szkolenie online",date:D(6),allDay:false,time:"18:00",endTime:"20:00",notes:"",address:"",cat:"",repeat:null,skip:[]},
        {id:650004,title:"Basen",date:D(-70),allDay:false,time:"16:30",endTime:"17:30",notes:"",address:"",cat:"dzieci",repeat:{days:[2],until:""},skip:[]},
        {id:650005,title:"Angielski",date:D(-70),allDay:false,time:"17:15",endTime:"18:00",notes:"",address:"",cat:"dzieci",repeat:{days:[4],until:""},skip:[]}];
      const todos=["Oddzwonić w sprawie szyny na przyszły tydzień","Zamówić rzepy do szyny S-03","Wydrukować umowy","Kupić baterie do pilotów"].map((text,n)=>({id:670001+n,text,done:n===3}));

      // ── budżet domowy i koszty firmy ──
      const ym=n=>ymAdd(T.slice(0,7),n),months={};
      let bid=680000;
      const wpis=(m,cat,subcat,desc,amount,dzien)=>({id:++bid,cat,subcat,desc,amount,date:m+"-"+String(dzien).padStart(2,"0")});
      for(let n=-11;n<=0;n++){
        const m=ym(n),ost=n===0?+T.slice(8):28,x=(a,b)=>Math.round(a+los()*(b-a)),dz=a=>Math.min(ost,a);
        months[m]={income:n%4===-1?[wpis(m,"Inne","","Sprzedaż starego roweru",x(150,400),dz(12))]:[],
          expenses:[wpis(m,"Firma","Marketing szyny","Google Ads",x(380,620),dz(28)),wpis(m,"Firma","Marketing wózki","Google Ads",x(140,260),dz(28)),wpis(m,"Firma","Marketing balkoniki","Google Ads",x(70,150),dz(28)),
            wpis(m,"Firma","Paliwo","",x(260,430),dz(20)),wpis(m,"Firma","Podatek","",x(180,420),dz(18)),
            wpis(m,"Jedzenie","Zakupy","",x(480,720),dz(7)),wpis(m,"Jedzenie","Zakupy","",x(420,690),dz(17)),wpis(m,"Jedzenie","Na mieście","",x(90,260),dz(22)),
            wpis(m,"Dzieci","Zajęcia","",260,dz(5)),wpis(m,"Transport","Paliwo","",x(180,320),dz(14)),wpis(m,"Inne","","",x(60,380),dz(24))]};
      }
      const stale=(id,type,cat,subcat,desc,amount,dayOfMonth)=>({id,type,cat,subcat,desc,amount,cycle:"monthly",dayOfMonth,startMonth:ym(-14)+"-01"});
      const budget={
        incomeCategories:[{name:"Wynagrodzenie",subs:["Etat"]},{name:"Inne",subs:[]}],
        expenseCategories:[{name:"Dzieci",subs:["Zajęcia"]},{name:"Firma",subs:["ZUS","Podatek","Marketing szyny","Marketing wózki","Marketing balkoniki","Paliwo","Księgowość"]},{name:"Jedzenie",subs:["Zakupy","Na mieście"]},{name:"Mieszkanie",subs:["Czynsz","Prąd","Internet"]},{name:"Transport",subs:["Paliwo"]},{name:"Inne",subs:[]}],
        months,
        recurring:[stale(690001,"income","Wynagrodzenie","Etat","Etat",5200,10),stale(690002,"expense","Mieszkanie","Czynsz","Czynsz",780,10),stale(690003,"expense","Mieszkanie","Prąd","Prąd",210,15),stale(690004,"expense","Mieszkanie","Internet","Internet",65,12),stale(690005,"expense","Firma","ZUS","ZUS",460,20),stale(690006,"expense","Firma","Księgowość","Księgowość",150,10)]
      };

      // ── majątek ──
      const wealth={...emptyWealth(),snapshots:[0,1,2,3,4,5,6,7].map(n=>({id:710001+n,date:D(-3-30*n),note:"",exchangeRates:{EUR:4.3},
        assets:[["cash","Konto osobiste",14200-620*n,"PLN"],["cash","Konto firmowe",9800-410*n,"PLN"],["cash","Oszczędności",1500-60*n,"EUR"],["stocks","Fundusz ETF",18600-700*n,"PLN"],["realestate","Mieszkanie",410000,"PLN"],["cars","Samochód",32000+250*n,"PLN"],["equipment","Sprzęt do wypożyczeń",21500,"PLN"]].map(([categoryId,name,amount,currency],j)=>({id:720000+n*20+j,categoryId,name,amount,currency,note:"",ticker:"",quantity:"",unitPrice:"",priceSource:"manual"})),
        liabilities:[{id:730000+n,categoryId:"mortgage",name:"Kredyt na mieszkanie",amount:243000+980*n,note:""}]}))};

      // ── ustawienia: zamknięcie poprzedniego miesiąca w połowie, jedna promocja bankowa ──
      const zad=(id,text,done)=>({id,text,done});
      const settings={backupReminder:true,lastBackupAt:new Date(Date.now()-2*86400000).toISOString(),
        monthClose:{lists:{},done:{[ym(-1)]:{s1:T,s2:T,s3:T,s6:T,s8:T}}},
        promos:[{id:"p1",name:"Konto w Banku Zielonym",months:{[ym(-1)]:[zad("q1","5 płatności kartą",D(-20)),zad("q2","Wpływ 1000 zł",D(-24))],[ym(0)]:[zad("q3","5 płatności kartą",D(-1)),zad("q4","Wpływ 1000 zł",null),zad("q5","Płatność BLIK",null)]}}],
        socialLinks:[{id:1,name:"Strona www",url:"https://example.com"}]};

      const poDacie=(a,b)=>String(b.date||b.startDate).localeCompare(String(a.date||a.startDate));
      return {"fizjo-visits":visits.sort(poDacie),"fizjo-patients":patients,"fizjo-rentals":rentals.sort(poDacie),"fizjo-finances":finances.sort(poDacie),"fizjo-stock":stock,"fizjo-nfz":nfz,"fizjo-todos":todos,"fizjo-events":events,"fizjo-settings":settings,"fizjo-budget":budget,"fizjo-machines":machines,"fizjo-wealth":wealth};
    }
