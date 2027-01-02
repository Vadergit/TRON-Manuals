// Approximate country centres, rounded from Google DSPL canonical countries
// https://developers.google.com/public-data/docs/canonical/countries_csv
const Dealers = (() => {
  const centres = {"AD":[42.5,1.6],"AE":[23.4,53.8],"AF":[33.9,67.7],"AG":[17.1,-61.8],"AI":[18.2,-63.1],"AL":[41.2,20.2],"AM":[40.1,45.0],"AO":[-11.2,17.9],"AQ":[-75.3,-0.1],"AR":[-38.4,-63.6],"AS":[-14.3,-170.1],"AT":[47.5,14.6],"AU":[-25.3,133.8],"AW":[12.5,-70.0],"AZ":[40.1,47.6],"BA":[43.9,17.7],"BB":[13.2,-59.5],"BD":[23.7,90.4],"BE":[50.5,4.5],"BF":[12.2,-1.6],"BG":[42.7,25.5],"BH":[25.9,50.6],"BI":[-3.4,29.9],"BJ":[9.3,2.3],"BM":[32.3,-64.8],"BN":[4.5,114.7],"BO":[-16.3,-63.6],"BR":[-14.2,-51.9],"BS":[25.0,-77.4],"BT":[27.5,90.4],"BV":[-54.4,3.4],"BW":[-22.3,24.7],"BY":[53.7,28.0],"BZ":[17.2,-88.5],"CA":[56.1,-106.3],"CC":[-12.2,96.9],"CD":[-4.0,21.8],"CF":[6.6,20.9],"CG":[-0.2,15.8],"CH":[46.8,8.2],"CI":[7.5,-5.5],"CK":[-21.2,-159.8],"CL":[-35.7,-71.5],"CM":[7.4,12.4],"CN":[35.9,104.2],"CO":[4.6,-74.3],"CR":[9.7,-83.8],"CU":[21.5,-77.8],"CV":[16.0,-24.0],"CX":[-10.4,105.7],"CY":[35.1,33.4],"CZ":[49.8,15.5],"DE":[51.2,10.5],"DJ":[11.8,42.6],"DK":[56.3,9.5],"DM":[15.4,-61.4],"DO":[18.7,-70.2],"DZ":[28.0,1.7],"EC":[-1.8,-78.2],"EE":[58.6,25.0],"EG":[26.8,30.8],"EH":[24.2,-12.9],"ER":[15.2,39.8],"ES":[40.5,-3.7],"ET":[9.1,40.5],"FI":[61.9,25.7],"FJ":[-16.6,179.4],"FK":[-51.8,-59.5],"FM":[7.4,150.6],"FO":[61.9,-6.9],"FR":[46.2,2.2],"GA":[-0.8,11.6],"GB":[55.4,-3.4],"GD":[12.3,-61.6],"GE":[42.3,43.4],"GF":[3.9,-53.1],"GG":[49.5,-2.6],"GH":[7.9,-1.0],"GI":[36.1,-5.3],"GL":[71.7,-42.6],"GM":[13.4,-15.3],"GN":[9.9,-9.7],"GP":[17.0,-62.1],"GQ":[1.7,10.3],"GR":[39.1,21.8],"GS":[-54.4,-36.6],"GT":[15.8,-90.2],"GU":[13.4,144.8],"GW":[11.8,-15.2],"GY":[4.9,-58.9],"GZ":[31.4,34.3],"HK":[22.4,114.1],"HM":[-53.1,73.5],"HN":[15.2,-86.2],"HR":[45.1,15.2],"HT":[19.0,-72.3],"HU":[47.2,19.5],"ID":[-0.8,113.9],"IE":[53.4,-8.2],"IL":[31.0,34.9],"IM":[54.2,-4.5],"IN":[20.6,79.0],"IO":[-6.3,71.9],"IQ":[33.2,43.7],"IR":[32.4,53.7],"IS":[65.0,-19.0],"IT":[41.9,12.6],"JE":[49.2,-2.1],"JM":[18.1,-77.3],"JO":[30.6,36.2],"JP":[36.2,138.3],"KE":[-0.0,37.9],"KG":[41.2,74.8],"KH":[12.6,105.0],"KI":[-3.4,-168.7],"KM":[-11.9,43.9],"KN":[17.4,-62.8],"KP":[40.3,127.5],"KR":[35.9,127.8],"KW":[29.3,47.5],"KY":[19.5,-80.6],"KZ":[48.0,66.9],"LA":[19.9,102.5],"LB":[33.9,35.9],"LC":[13.9,-61.0],"LI":[47.2,9.6],"LK":[7.9,80.8],"LR":[6.4,-9.4],"LS":[-29.6,28.2],"LT":[55.2,23.9],"LU":[49.8,6.1],"LV":[56.9,24.6],"LY":[26.3,17.2],"MA":[31.8,-7.1],"MC":[43.8,7.4],"MD":[47.4,28.4],"ME":[42.7,19.4],"MG":[-18.8,46.9],"MH":[7.1,171.2],"MK":[41.6,21.7],"ML":[17.6,-4.0],"MM":[21.9,96.0],"MN":[46.9,103.8],"MO":[22.2,113.5],"MP":[17.3,145.4],"MQ":[14.6,-61.0],"MR":[21.0,-10.9],"MS":[16.7,-62.2],"MT":[35.9,14.4],"MU":[-20.3,57.6],"MV":[3.2,73.2],"MW":[-13.3,34.3],"MX":[23.6,-102.6],"MY":[4.2,102.0],"MZ":[-18.7,35.5],"NA":[-23.0,18.5],"NC":[-20.9,165.6],"NE":[17.6,8.1],"NF":[-29.0,168.0],"NG":[9.1,8.7],"NI":[12.9,-85.2],"NL":[52.1,5.3],"NO":[60.5,8.5],"NP":[28.4,84.1],"NR":[-0.5,166.9],"NU":[-19.1,-169.9],"NZ":[-40.9,174.9],"OM":[21.5,55.9],"PA":[8.5,-80.8],"PE":[-9.2,-75.0],"PF":[-17.7,-149.4],"PG":[-6.3,144.0],"PH":[12.9,121.8],"PK":[30.4,69.3],"PL":[51.9,19.1],"PM":[46.9,-56.3],"PN":[-24.7,-127.4],"PR":[18.2,-66.6],"PS":[32.0,35.2],"PT":[39.4,-8.2],"PW":[7.5,134.6],"PY":[-23.4,-58.4],"QA":[25.4,51.2],"RE":[-21.1,55.5],"RO":[45.9,25.0],"RS":[44.0,21.0],"RU":[61.5,105.3],"RW":[-1.9,29.9],"SA":[23.9,45.1],"SB":[-9.6,160.2],"SC":[-4.7,55.5],"SD":[12.9,30.2],"SE":[60.1,18.6],"SG":[1.4,103.8],"SH":[-24.1,-10.0],"SI":[46.2,15.0],"SJ":[77.6,23.7],"SK":[48.7,19.7],"SL":[8.5,-11.8],"SM":[43.9,12.5],"SN":[14.5,-14.5],"SO":[5.2,46.2],"SR":[3.9,-56.0],"ST":[0.2,6.6],"SV":[13.8,-88.9],"SY":[34.8,39.0],"SZ":[-26.5,31.5],"TC":[21.7,-71.8],"TD":[15.5,18.7],"TF":[-49.3,69.3],"TG":[8.6,0.8],"TH":[15.9,101.0],"TJ":[38.9,71.3],"TK":[-9.0,-171.9],"TL":[-8.9,125.7],"TM":[39.0,59.6],"TN":[33.9,9.5],"TO":[-21.2,-175.2],"TR":[39.0,35.2],"TT":[10.7,-61.2],"TV":[-7.1,177.6],"TW":[23.7,121.0],"TZ":[-6.4,34.9],"UA":[48.4,31.2],"UG":[1.4,32.3],"US":[37.1,-95.7],"UY":[-32.5,-55.8],"UZ":[41.4,64.6],"VA":[41.9,12.5],"VC":[13.0,-61.3],"VE":[6.4,-66.6],"VG":[18.4,-64.6],"VI":[18.3,-64.9],"VN":[14.1,108.3],"VU":[-15.4,167.0],"WF":[-13.8,-177.2],"WS":[-13.8,-172.1],"XK":[42.6,20.9],"YE":[15.6,48.5],"YT":[-12.8,45.2],"ZA":[-30.6,22.9],"ZM":[-13.1,27.8],"ZW":[-19.0,29.2],"AX":[60,20],"BL":[17.9,-62.8],"BQ":[12,-68],"CW":[12,-69],"MF":[18,-63],"SS":[7,30],"SX":[18,-63],"UM":[19,-166]};
  // https://tronhelicopters.com/network/ — only include working stores.
  const stores = [
    ['ch','CH','Modellsport','www.modellsport.ch','/index.php?cl=search&searchparam=','/kontakt/'],
    ['rc','DE','RC Helicopter Service','rchelicopterservice.de','/?s='],
    ['ac','DE','Acrowood','www.acrowood.net','/?ObjectID=295946&ViewAction=FacetedSearchProducts&SearchString='],
    ['hub','BE','Hubtech RC','www.hubtech-rc.com','/search?q='],
    ['nl','NL','Heligear','www.heligear.nl'],
    ['mid','GB','Midland Helicopters','modelhelicopters.co.uk','/search?q='],
    ['at','GB','AT Models','www.align-trex.co.uk','/catalogsearch/result/?q='],
    ['hely','GB','Hely-Shop','www.hely-shop.co.uk'],
    ['amain','US','AMain Hobbies','www.amainhobbies.com','/search?s='],
    ['hd','US','HeliDirect','www.helidirect.com','/pages/search-results-page?q='],
    ['bk','US','BK Hobbies','www.bkhobbies.com','/search?q='],
    ['rq','CA','RotorQuest','rotorquest.com','/search?q='],
    ['zen','AU','ZEN RC','www.zenrc.com.au','/?post_type=product&s=']
  ].map(([id,country,name,host,search,contact])=>({id,country,name,host,search,contact,base:'https://'+host}));
  const lang=ManualLanguages.code;
  const t=(de,en,fr,it,zh)=>({de,en,fr,it,zh}[lang]||en);
  const labels=new Intl.DisplayNames([lang],{type:'region'});
  const country=c=>labels.of(c);
  const countries=Object.keys(centres).sort((a,b)=>country(a).localeCompare(country(b),lang));
  const key='tron.dealer.v1';
  let saved;
  try {saved=JSON.parse(localStorage.getItem(key));} catch {}
  let shop=stores.find(s=>s.id===saved?.id), persist=true;
  const region=navigator.languages.map(l=>l.split('-').slice(1).find(c=>centres[c])).find(Boolean);
  let origin=centres[saved?.country] ? saved.country :
    ({'Europe/Zurich':'CH','Europe/Vienna':'AT','Europe/Berlin':'DE','Europe/Paris':'FR','Europe/Rome':'IT','Europe/London':'GB','Europe/Brussels':'BE','Europe/Amsterdam':'NL'}[Intl.DateTimeFormat().resolvedOptions().timeZone] || region || '');
  const choose=t('Händler wählen','Choose a dealer','Choisir un revendeur','Scegli rivenditore','选择经销商');
  const change=t('Händler wechseln','Change dealer','Changer de revendeur','Cambia rivenditore','更换经销商');
  const all=t('Alle Länder','All countries','Tous les pays','Tutti i Paesi','所有国家');
  const local=t('Händler im Land','Local dealers','Revendeurs du pays','Rivenditori locali','本地经销商');
  const near=t('Nahegelegene Länder','Nearby countries','Pays proches','Paesi vicini','邻近国家');
  const close=t('Schliessen','Close','Fermer','Chiudi','关闭');
  const ask=t('Artikel nicht gefunden? Frage beim Händler nach, ob er ihn ins Sortiment aufnehmen kann, oder wähle einen anderen Händler.','Part not found? Ask the dealer to carry it or choose another dealer.','Article introuvable ? Demande au revendeur de le référencer ou choisis-en un autre.','Articolo non trovato? Chiedi al rivenditore di inserirlo in catalogo o scegline un altro.','找不到零件？可联系经销商询问能否上架，或选择其他经销商。');
  const missing=t('Kein Treffer im Händlerkatalog','No match in dealer catalogue','Aucun résultat dans le catalogue','Nessun risultato nel catalogo','经销商目录中未找到');
  const search=t('Im Shop suchen','Search store','Chercher en boutique','Cerca nel negozio','店内搜索');
  const open=t('Zum Shop','Visit store','Voir la boutique','Vai al negozio','进入商店');
  const product=t('Zum Artikel','View product','Voir le produit','Vedi articolo','查看商品');
  const dialog=document.createElement('dialog');
  dialog.id='dealerDialog';
  dialog.setAttribute('aria-labelledby','dealerTitle');
  document.body.append(dialog);
  const find=q=>dialog.querySelector(q);
  const known=(s,sku)=>TronListings.shops[s.id]?.links[sku];
  const absent=(s,sku)=>TronListings.shops[s.id]?.missing.includes(sku);
  function url(s,sku){
    const path=known(s,sku);
    if(path?.startsWith('/') && !path.startsWith('//')) return s.base+path;
    return s.base+(s.search ? s.search+encodeURIComponent(sku) : '/');
  }
  const action=(s,sku)=>known(s,sku)?product:s.search?search:open;
  const control=()=>'<button type="button" class="dealerChoice">'+(shop?shop.name+' · '+change:choose)+' ›</button>';
  function link(sku,label,cls=''){
    return '<a aria-label="'+sku+' · '+(shop?action(shop,sku):choose)+'" class="'+cls+'" data-order="'+sku+'" href="'+(shop?url(shop,sku):'#dealerDialog')+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
  }
  function save(s){
    document.querySelector('#dealerFeedback')?.remove();
    shop=s;
    origin=find('select').value;
    try {
      localStorage.setItem(key,JSON.stringify({id:s.id,country:origin}));
    } catch {persist=false;}
    document.querySelectorAll('.dealerChoice').forEach(b=>b.textContent=s.name+' · '+change+' ›');
    document.querySelectorAll('[data-order]').forEach(a=>{
      a.href=url(s,a.dataset.order);
      a.setAttribute('aria-label',a.dataset.order+' · '+action(s,a.dataset.order));
    });
  }
  function distance(c,d){
    // Rank bordering dealer countries ahead of more remote country centres.
    if(c===d)return -2;
    const borders={CH:'AT DE IT FR LI',DE:'CH AT FR BE NL DK PL CZ LU',BE:'FR NL DE LU',NL:'BE DE',GB:'IE',CA:'US',US:'CA MX'};
    if(borders[d]?.split(' ').includes(c))return -1;
    const [a,b]=centres[c], [x,y]=centres[d], rad=Math.PI/180;
    return Math.sin((a-x)*rad/2)**2+Math.cos(a*rad)*Math.cos(x*rad)*Math.sin((b-y)*rad/2)**2;
  }
  const normal=s=>s.toLowerCase().replace(/^https?:\/\//,'').replace(/\/$/,'').normalize('NFD').replace(/[\u0300-\u036f\s.-]/g,'');
  let pending='',lookup;
  function render(){
    const c=find('select').value, query=normal(find('input').value.trim());
    const list=find('.dealerList');
    list.replaceChildren();
    const matches=stores.filter(s=>[s.name,s.host,country(s.country)].some(value=>normal(value).includes(query)));
    const sorted=c ? matches.sort((a,b)=>distance(c,a.country)-distance(c,b.country)) : matches;
    const here=sorted.filter(s=>s.country===c);
    const groups=query||!c ? [[all,sorted]] : [[local+' · '+country(c),here],[near,sorted.filter(s=>s.country!==c)]];
    for(const [title,rows] of groups){
      const h=document.createElement('h3');
      h.textContent=title;
      list.append(h);
      if(!rows.length){
        const p=document.createElement('p');
        p.textContent=t('Kein Händler gefunden.','No dealer found.','Aucun revendeur trouvé.','Nessun rivenditore trovato.','未找到经销商。');
        list.append(p);
      }
      for(const s of rows){
        const direct=pending && !absent(s,pending);
        const item=document.createElement(direct?'a':'button');
        if(direct){item.href=url(s,pending);item.target='_blank';item.rel='noopener noreferrer';}
        item.className='dealerRow';
        if(s===shop)item.setAttribute('aria-current','true');
        const hint=!pending?'›':direct?action(s,pending)+' ↗':missing;
        item.innerHTML='<span><b>'+(s===shop?'✓ ':'')+s.name+'</b><small>'+country(s.country)+' · '+s.host.replace(/^www\./,'')+'</small></span><strong>'+hint+'</strong>';
        item.onclick=()=>{
          save(s);
          if(pending && absent(s,pending)){showMissing();render();return;}
          dialog.close();
          if(pending)feedback(pending);
        };
        list.append(item);
      }
    }
    list.scrollTop=0;
  }
  function showMissing(){
    const box=find('.dealerAlert');
    box.hidden=false;
    box.innerHTML='<b>'+shop.name+' · '+pending+'</b><br>'+missing+' ('+TronListings.date+'). '+ask+
      '<div><a target="_blank" rel="noopener noreferrer" href="'+shop.base+(shop.contact||'/')+'">'+t('Händler kontaktieren','Contact dealer','Contacter le revendeur','Contatta il rivenditore','联系经销商')+' ↗</a> · <a target="_blank" rel="noopener noreferrer" href="'+url(shop,pending)+'">'+search+' ↗</a></div>';
    dialog.scrollTop=0;
  }
  function feedback(sku){
    const trigger=[...document.querySelectorAll('[data-order]')].find(a=>a.dataset.order===sku && a.getClientRects().length);
    if(!trigger)return;
    const box=document.querySelector('#dealerFeedback')||document.createElement('div');
    box.id='dealerFeedback';
    const group=trigger.closest('.catalog,.rxActions,.kitLink');
    const anchor=trigger.closest('.catalog > div')||group||trigger;
    anchor.after(box);
    box.hidden=false;
    box.innerHTML='<b>'+shop.name+' · '+sku+'</b> '+ask+' <button>'+change+' ›</button>';
    const contact=document.createElement('a');
    contact.href=shop.base+(shop.contact||'/');
    contact.target='_blank';
    contact.rel='noopener noreferrer';
    contact.textContent=shop.host.replace(/^www[.]/,'')+' ↗';
    box.append(' ',contact);
    box.querySelector('button').onclick=()=>show(sku);
    if(!persist)box.prepend(t('Nur für diese Sitzung. ','Session only. ','Session uniquement. ','Solo per questa sessione. ','仅限本次会话。'));
  }
  function show(sku=''){
    pending=sku;
    const caption=t('Wo möchtest du bestellen?','Where would you like to order?','Où souhaites-tu commander ?','Dove vuoi ordinare?','你想在哪里订购？');
    dialog.innerHTML=`
      <div class="dealerTop"><h2 id="dealerTitle">${caption}</h2><button aria-label="${close}">×</button></div>
      <p>${sku?'<b>'+sku+'</b> · ':''}${t('Du bestellst direkt beim Händler. Wir merken uns deine Wahl in diesem Browser.','Order directly from a dealer. This browser remembers your choice.','Commande directement chez le revendeur. Ton choix est mémorisé dans ce navigateur.','Ordina direttamente dal rivenditore. Questo browser ricorda la scelta.','请直接向经销商订购。此浏览器会记住你的选择。')}</p>
      <div class="dealerAlert" hidden></div>
      <div class="dealerFields">
        <label>${t('Land','Country','Pays','Paese','国家或地区')}<select><option value="">${all}</option></select></label>
        <label>${t('Händler weltweit suchen','Search all dealers','Rechercher un revendeur','Cerca tra tutti i rivenditori','搜索全球经销商')}<input type="search" autocomplete="off" placeholder="Modellsport.ch"></label>
      </div>
      <button class="dealerGeo">${t('Land per IP ermitteln','Detect country by IP','Détecter le pays par IP','Rileva Paese via IP','通过 IP 识别国家')} · country.is</button>
      <span role="status"></span><div class="dealerList"></div>
      <div class="dealerFoot">${t('Lagerbestand und Versand im Shop prüfen.','Check stock and shipping in the store.','Vérifie le stock et la livraison en boutique.','Verifica disponibilità e spedizione nel negozio.','库存和配送请以商店为准。')}
      <a href="https://tronhelicopters.com/network/" target="_blank" rel="noopener noreferrer">TRON Network ↗</a></div>`;
    const select=find('select'),input=find('input');
    for(const c of countries)select.add(new Option(country(c),c));
    select.value=origin;
    function cancel(){lookup?.abort();find('.dealerGeo').disabled=false;find('[role=status]').textContent='';}
    select.onchange=()=>{cancel();input.value='';render();};
    input.oninput=()=>{cancel();render();};
    find('.dealerTop button').onclick=()=>dialog.close();
    find('.dealerGeo').onclick=async e=>{
      const btn=e.currentTarget;
      btn.disabled=true;
      const request=lookup=new AbortController();
      const timeout=setTimeout(()=>request.abort(),5000);
      try {
        const r=await fetch('https://api.country.is/',{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
        const data=await r.json();
        if(!r.ok||!countries.includes(data.country))throw Error();
        if(request!==lookup||request.signal.aborted)return;
        select.value=data.country;
        input.value='';
        find('[role=status]').textContent=' ✓ '+country(data.country);
        render();
      } catch {
        if(request===lookup && btn.disabled && dialog.open)find('[role=status]').textContent=t('Bitte Land auswählen.','Select a country.','Choisis un pays.','Scegli un Paese.','请选择国家。');
      } finally {clearTimeout(timeout);btn.disabled=false;}
    };
    if(shop && sku && absent(shop,sku))showMissing();
    render();
    if(!dialog.open)showAssemblyDialog(dialog);
  }
  dialog.addEventListener('close',()=>lookup?.abort());
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-order],.dealerChoice,#spares');
    if(!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    if(a.id==='spares'){
      if(!shop)setTimeout(()=>show(),0);
      return;
    }
    const sku=a.dataset.order;
    if(!sku||!shop||absent(shop,sku)){
      e.preventDefault();
      show(sku);
    }else feedback(sku);
  });
  return {link,control};
})();
