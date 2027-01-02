// The explosion catalogue supplies translated labels and validates stored IDs.
function shoppingList(resolve,groupName) {
  const t=(de,en,fr,it,zh)=>({de,en,fr,it,zh}[ManualLanguages.code]||en);
  const title=t('Einkaufsliste','Shopping list','Liste d’achat','Lista della spesa','购物清单');
  const add=t('Zur Liste','Add to list','Ajouter','Aggiungi','加入清单');
  const added=t('Auf der Liste','On list','Dans la liste','In lista','已加入');
  const remove=t('Entfernen','Remove','Retirer','Rimuovi','移除');
  const clear=t('Liste leeren','Clear list','Vider la liste','Svuota lista','清空清单');
  const confirmClear=t('Alle Einträge aus der Einkaufsliste löschen?','Remove all items from your shopping list?','Supprimer tous les articles de la liste ?','Eliminare tutte le voci della lista?','确定清空购物清单？');
  const copy=t('Liste kopieren','Copy list','Copier la liste','Copia lista','复制清单');
  const empty=t('Wähle ein Teil in der Explosionsansicht und tippe auf «+ Zur Liste».','Select a part in the exploded view and tap “+ Add to list”.','Sélectionne une pièce dans la vue éclatée et touche « + Ajouter ».','Scegli un pezzo nella vista esplosa e tocca «+ Aggiungi».','在分解图中选择零件，然后点按“+ 加入清单”。');
  const temporary=t('Nur für diese Sitzung gespeichert.','Saved for this session only.','Enregistré pour cette session uniquement.','Salvato solo per questa sessione.','仅在本次会话中保存。');
  const key='tron.elite.shopping.v1';
  const items=new Map();
  const dialog=document.createElement('dialog');
  dialog.id='rxShopping';
  dialog.setAttribute('aria-labelledby','rxShopTitle');
  document.body.append(dialog);
  const find=q=>dialog.querySelector(q);
  let persistent=true;
  const indexOf=({id,code})=>code||'part-'+id;
  function load(){
    try {
      const data=JSON.parse(localStorage.getItem(key)||'[]');
      if(!Array.isArray(data))return;
      items.clear();
      for(const row of data){
        if(!row || !Number.isInteger(row.id) || !Number.isInteger(row.qty) || row.qty<1)continue;
        const part=resolve(row.id);
        if(!part || !(part.refs.length ? part.refs.some(r=>r.code===row.code) : row.code===''))continue;
        items.set(indexOf(row),row);
      }
    }catch{persistent=false;}
  }
  function update(){
    const count=document.querySelector('#rxShopCount');
    if(count)count.textContent=items.size;
    for(const btn of document.querySelectorAll('#rxDetail [data-add]')){
      const active=items.has(btn.dataset.add);
      btn.textContent=active?'✓ '+added:'+ '+add;
      btn.classList.toggle('listed',active);
      btn.setAttribute('aria-label',btn.textContent+' · '+(btn.dataset.code||resolve(+btn.dataset.part).label));
    }
  }
  function save(){
    try {
      if(items.size)localStorage.setItem(key,JSON.stringify([...items.values()]));
      else localStorage.removeItem(key);
    } catch {persistent=false;}
    update();
  }
  function control(){
    if(persistent)load();
    return `<button id="rxShopOpen" aria-haspopup="dialog">${title} <b id="rxShopCount" aria-live="polite">${items.size}</b></button>`;
  }
  function button(id,code=''){
    const index=indexOf({id,code});
    return `<button class="rxAdd" data-part="${id}" data-code="${code}" data-add="${index}"></button>`;
  }
  function label(row){
    const part=resolve(row.id);
    if(!row.code)return groupName(part.key)+' · № '+part.index+' · '+part.label;
    return (part.refs.find(r=>r.code===row.code)?.set?tr('Gruppe')+' · ':'')+part.label;
  }
  function line(row){
    const {id,code,qty}=row,part=resolve(id);
    const desc=label(row).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
    return `<li data-key="${indexOf(row)}">
      <div class="slName"><a href="#explosion/${part.key}/${id}">${desc} →</a>
        <button data-act="remove" aria-label="${remove} · ${desc}">${remove}</button></div>
      <div class="slTools"><div class="slCode">${code ? '<b>'+code+'</b>'+skuButton(code) : '<small>'+tr('Keine Artikelnummer hinterlegt')+'</small>'}</div>
      <div class="slQty"><button data-act="minus" aria-label="− 1 · ${desc}" ${qty===1?'disabled':''}>−</button>
      <b>${qty}</b><button data-act="plus" aria-label="+ 1 · ${desc}">+</button></div>
      ${code?Dealers.link(code,tr('Shop ↗')):''}</div></li>`;
  }
  function render(){
    dialog.innerHTML=`<div class="slHead"><h2 id="rxShopTitle">${title} (${items.size})</h2>
      <button data-act="close" aria-label="${tr('Schliessen')}">×</button></div>
      ${persistent?'':'<p>'+temporary+'</p>'}
      ${items.size?Dealers.control()+'<ul>'+[...items.values()].map(line).join('')+'</ul>':'<p>'+empty+'</p>'}
      <div class="slStatus" role="status"></div>
      ${items.size?'<div class="slFoot"><button data-act="clear">'+clear+'</button><button data-act="copy">'+copy+'</button></div>':''}`;
  }
  function open(){
    render();
    dialog.showModal();
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('#rxShopOpen,#rxDetail [data-add]');
    if(!btn)return;
    if(btn.id==='rxShopOpen'||items.has(btn.dataset.add))return open();
    items.set(btn.dataset.add,{id:+btn.dataset.part,code:btn.dataset.code,qty:1});
    save();
    if(!persistent)open();
  });
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('click',async e=>{
    if(e.target.closest('a[href^="#explosion/"]'))dialog.close();
    const btn=e.target.closest('[data-act]');
    if(!btn)return;
    const action=btn.dataset.act;
    if(action==='close')return dialog.close();
    if(action==='copy'){
      const text=[...items.values()].map(row=>[row.qty+' ×',row.code,label(row)].filter(Boolean).join(' ')).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        find('.slStatus').textContent='✓ '+tr('Kopiert');
      } catch {window.prompt(copy,text);}
      return;
    }
    if(action==='clear'){
      if(!window.confirm(confirmClear))return;
      items.clear();
    } else {
      const li=btn.closest('li'),index=li.dataset.key,row=items.get(index);
      if(action==='remove')items.delete(index);
      else {
        row.qty=Math.max(1,row.qty+(action==='plus'?1:-1));
        li.querySelector('.slQty b').textContent=row.qty;
        li.querySelector('[data-act="minus"]').disabled=row.qty===1;
        find('.slStatus').textContent='';
        save();
        return;
      }
    }
    const scroll=find('ul').scrollTop;
    save();
    render();
    if(find('ul'))find('ul').scrollTop=scroll;
    find('[data-act="close"]').focus({preventScroll:true});
  });
  window.addEventListener('storage',e=>{
    if(e.key!==key||!persistent||!document.querySelector('#rxShopOpen'))return;
    load();update();
    if(dialog.open)render();
  });
  return {button,control,update};
}
