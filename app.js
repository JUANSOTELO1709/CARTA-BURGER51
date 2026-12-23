/* BURGUER 51 · Carta-libro estática para GitHub Pages. */
(() => {
  'use strict';
  const groups = window.BURGUER51_MENU;
  const photos = window.BURGUER51_PHOTOS;
  if (!Array.isArray(groups) || !Array.isArray(photos) || !photos.length) return;
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.3 5.3 0 0 0-7.5 0L12 5.9l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-8.9a5.3 5.3 0 0 0 0-7.5Z"/></svg>';
  const storageKey = 'burguer51.guardados.v1';
  const itemsById = new Map(groups.flatMap(group => group.items.map(item => [item.id, {item, group}])));
  let saved;
  try { const values = JSON.parse(localStorage.getItem(storageKey) || '[]'); saved = new Set(Array.isArray(values) ? values.filter(id => itemsById.has(id)) : []); }
  catch { saved = new Set(); }
  const pages = [];
  const pageByItem = new Map();
  const firstByGroup = new Map();
  groups.forEach(group => {
    firstByGroup.set(group.id, pages.length);
    const max = group.id === 'bebidas' ? 5 : group.id === 'helados' ? 4 : 3;
    const count = Math.ceil(group.items.length / max);
    const base = Math.floor(group.items.length / count);
    const extra = group.items.length % count;
    let position = 0;
    for (let part = 0; part < count; part++) {
      const size = base + (part < extra ? 1 : 0);
      const items = group.items.slice(position, position + size); position += size;
      items.forEach(item => pageByItem.set(item.id, pages.length));
      pages.push({group, items, part:part + 1, parts:count});
    }
  });
  const photoChoices = {hamburguesas:[0,1],salchipapas:[2,0],mazorcadas:[2],crepes:[5,1],mexicana:[6,2],pataconazos:[2,0],especiales:[1,0,5],bebidas:[3],helados:[4]};
  const pictureFor = page => photos[(photoChoices[page.group.id] || [0])[(page.part - 1) % (photoChoices[page.group.id] || [0]).length]];
  const pictureHTML = (photo, eager = false) => `<div class="photo-frame${photo.poster ? ' poster' : ''}"><img src="${escape(photo.src)}" width="${photo.width}" height="${photo.height}" alt="${escape(photo.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" style="object-position:${photo.position || '50% 50%'}"></div>`;
  function saveButton(item, group) {
    const active = saved.has(item.id);
    return `<button type="button" class="save-button" data-save="${escape(item.id)}" aria-pressed="${active}" aria-label="${active ? 'Quitar de guardados:' : 'Guardar:'} ${escape(item.name)} (${escape(group.label)})">${heart}</button>`;
  }
  function prices(item) {
    const block = (label, value, combo = false, pending = false) => `<span class="item-price${combo ? ' combo-price' : ''}${pending ? ' pending' : ''}"><small>${label}</small><strong>${escape(value)}</strong></span>`;
    return `<div class="item-prices">${item.combo ? block('SOLO',item.solo) + block('COMBO',item.combo,true) : block('PRECIO',item.price || 'Consultar precio',false,!item.price)}</div>`;
  }
  function itemBody(item,group,book) {
    return `<div class="item-title-row"><${book ? 'h3' : 'h4'}>${escape(item.name)}</${book ? 'h3' : 'h4'}>${saveButton(item,group)}</div>${item.desc ? `<p class="item-description">${escape(item.desc)}</p>` : ''}${prices(item)}${item.note ? `<p class="item-note">${escape(item.note)}</p>` : ''}`;
  }
  let current = 0;
  let turning = false;
  let toastTimer;
  function notify(message) {
    const element = $('#toast'); element.textContent = message; element.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove('show'),2200);
  }
  function fitHeading() {
    // La mordida y el pan limitan el ancho real: se ajusta al contorno, no a un rectángulo.
    const leaf=$('#menu-leaf');const title=$('#page-title');
    if(!title||typeof Path2D==='undefined')return;
    const oldTransform=leaf.style.transform,oldTransition=leaf.style.transition;
    leaf.style.transition='none';leaf.style.transform='none';
    title.style.fontSize='';
    const heading=title.closest('.page-heading');heading.style.paddingTop='';
    const path=new Path2D(document.querySelector('#hamburger-clip path').getAttribute('d'));
    const ctx=document.createElement('canvas').getContext('2d');
    function fits(element){
      const bounds=leaf.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(element);
      return [...range.getClientRects()].filter(r=>r.width>2&&r.height>2).every(r=>[[r.left+1,r.top+1],[r.right-1,r.top+1],[r.left+1,r.bottom-1],[r.right-1,r.bottom-1]].every(([x,y])=>ctx.isPointInPath(path,(x-bounds.left)/bounds.width,(y-bounds.top)/bounds.height)));
    }
    let size=parseFloat(getComputedStyle(title).fontSize);
    const min=innerWidth<=760?24:30;
    while(!fits(title)&&size>min){size--;title.style.fontSize=`${size}px`;}
    let padding=0;const kicker=heading.querySelector('.page-kicker');
    while((!fits(title)||!fits(kicker))&&padding<48){padding+=4;heading.style.paddingTop=`${padding}px`;}
    while(!fits(title)&&size>22){size--;title.style.fontSize=`${size}px`;}
    leaf.style.transform=oldTransform;leaf.style.transition=oldTransition;
  }
  function renderPage() {
    const page = pages[current];
    const photo = pictureFor(page);
    const container = $('#page-content');
    container.className = `menu-inner count-${page.items.length}`;
    const title=page.group.id==='mexicana'?'Comida<br> mexicana':escape(page.group.label);
    container.innerHTML = `<header class="page-heading"><p class="page-kicker">BURGUER 51 · CARTA DIGITAL</p><h2 id="page-title">${title}</h2><div class="heading-rule" aria-hidden="true"></div><span class="page-part">${page.part} DE ${page.parts}</span></header><figure class="mobile-photo">${pictureHTML(photo,true)}<figcaption>${escape(photo.caption)}</figcaption></figure><div class="book-items">${page.items.map(item=>`<article class="book-item" data-book-item="${escape(item.id)}" tabindex="-1">${itemBody(item,page.group,true)}</article>`).join('')}</div><footer class="page-footer"><strong>${page.items.some(item=>item.combo) ? 'COMBO = PLATO + PAPAS + GASEOSA' : 'PRECIOS EN PESOS COLOMBIANOS'}</strong>${page.group.note ? `<p>${escape(page.group.note)}</p>` : ''}<span class="folio">BURGUER 51 · ${String(current+1).padStart(2,'0')}</span></footer>`;
    $('#story-photo').src = photo.src;
    $('#story-photo').alt = photo.alt;
    $('#story-photo').style.objectPosition = photo.position || '50% 50%';
    $('#story-frame').classList.toggle('poster',!!photo.poster);
    $('#photo-caption').textContent = photo.caption;
    $('#photo-count').textContent = `${photos.indexOf(photo)+1} / ${photos.length}`;
    $('#page-status').textContent = `${current+1} / ${pages.length} · ${page.group.label}`;
    $('#progress-fill').style.width = `${(current+1)/pages.length*100}%`;
    $('#previous-page').disabled = turning || current===0;
    $('#next-page').disabled = turning || current===pages.length-1;
    $('#chapter-nav').querySelectorAll('button').forEach(button=>{
      if(button.dataset.chapter===page.group.id) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    });
    $('#book').dataset.page = String(current+1);
    $('#saved-count').textContent = String(saved.size);
    fitHeading();
    try { history.replaceState(null,'',`#${page.group.id}`); } catch {}
  }
  const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
  async function goTo(index,{highlight=null,scroll=false}={}) {
    index=Math.max(0,Math.min(pages.length-1,index));
    if(turning) return;
    const leaf=$('#menu-leaf');
    if(index!==current) {
      turning=true;$('#book').dataset.turning='true';leaf.setAttribute('aria-busy','true');
      $('#previous-page').disabled=true;$('#next-page').disabled=true;
      const direction=index>current?'next':'prev';
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(!reduce){leaf.classList.add(`turn-${direction}`);await sleep(180);}
      current=index;renderPage();
      leaf.classList.remove('turn-next','turn-prev');
      if(!reduce){leaf.style.transition='none';leaf.classList.add(`arrive-${direction}`);void leaf.offsetWidth;leaf.style.transition='';leaf.classList.remove('arrive-next','arrive-prev');await sleep(200);}
      turning=false;$('#book').dataset.turning='false';leaf.setAttribute('aria-busy','false');
      $('#previous-page').disabled=current===0;$('#next-page').disabled=current===pages.length-1;
    }
    if(scroll || (innerWidth<=760 && $('#reader').getBoundingClientRect().top < -40)) $('#reader').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    if(highlight){const item=document.querySelector(`[data-book-item="${highlight}"]`);if(item){item.classList.add('flash');item.focus({preventScroll:true});setTimeout(()=>item.classList.remove('flash'),1800);}}
  }
  $('#chapter-nav').innerHTML=groups.map(group=>`<button type="button" data-chapter="${escape(group.id)}">${escape(group.label)}</button>`).join('');
  $('#chapter-nav').addEventListener('click',event=>{const button=event.target.closest('[data-chapter]');if(button)goTo(firstByGroup.get(button.dataset.chapter));});
  $('#previous-page').addEventListener('click',()=>goTo(current-1));
  $('#next-page').addEventListener('click',()=>goTo(current+1));
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||document.querySelector('dialog[open]')||event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    if(event.key==='ArrowRight'){event.preventDefault();goTo(current+1);}
    if(event.key==='ArrowLeft'){event.preventDefault();goTo(current-1);}
  });
  let touchStart;
  $('#menu-leaf').addEventListener('pointerdown',event=>{if(event.pointerType==='touch'&&!event.target.closest('button,a,input'))touchStart={x:event.clientX,y:event.clientY};else touchStart=null;});
  $('#menu-leaf').addEventListener('pointercancel',()=>{touchStart=null;});
  $('#menu-leaf').addEventListener('pointerup',event=>{
    if(!touchStart)return;const dx=event.clientX-touchStart.x;const dy=event.clientY-touchStart.y;touchStart=null;
    if(Math.abs(dx)>55&&Math.abs(dy)<75&&Math.abs(dx)>Math.abs(dy)*1.4)goTo(current+(dx<0?1:-1));
  });

  const catalogEntries=[];
  groups.forEach(group=>{
    const section=document.createElement('section');section.className='catalog-group';
    section.innerHTML=`<h3>${escape(group.label)}</h3>${group.note?`<p class="item-note">${escape(group.note)}</p>`:''}<div class="catalog-grid"></div>`;
    group.items.forEach(item=>{
      const card=document.createElement('article');card.className='catalog-item';card.dataset.catalogItem=item.id;
      card.innerHTML=itemBody(item,group,false)+`<button type="button" class="go-to-page" data-go="${escape(item.id)}">Ver en la carta <span aria-hidden="true">↗</span></button>`;
      section.querySelector('.catalog-grid').append(card);
      catalogEntries.push({card,section,item,group,search:normalize(`${item.name} ${item.desc} ${group.label}`)});
    });
    $('#catalog-list').append(section);
  });
  const catalogState={query:'',combos:false,saved:false};
  function updateCatalog(){
    const tokens=normalize(catalogState.query.trim()).split(/\s+/).filter(Boolean);let count=0;
    for(const entry of catalogEntries){const visible=tokens.every(token=>entry.search.includes(token))&&(!catalogState.combos||!!entry.item.combo)&&(!catalogState.saved||saved.has(entry.item.id));entry.card.hidden=!visible;if(visible)count++;}
    document.querySelectorAll('.catalog-group').forEach(section=>section.hidden=!section.querySelector('.catalog-item:not([hidden])'));
    $('#filter-combos').setAttribute('aria-pressed',String(catalogState.combos));$('#filter-saved').setAttribute('aria-pressed',String(catalogState.saved));
    $('#catalog-count').textContent=`${count} ${count===1?'opción':'opciones'} para tu antojo`;
    $('#catalog-empty').hidden=count>0;$('#clear-catalog').hidden=!catalogState.query&&!catalogState.combos&&!catalogState.saved;
  }
  function openCatalog({combos=false,savedOnly=false}={}){
    Object.assign(catalogState,{query:'',combos,saved:savedOnly});$('#catalog-search').value='';updateCatalog();
    if(!$('#catalog-dialog').open)$('#catalog-dialog').showModal();$('#catalog-search').focus();
  }
  $('#catalog-search').addEventListener('input',event=>{catalogState.query=event.target.value;updateCatalog();});
  $('#filter-combos').addEventListener('click',()=>{catalogState.combos=!catalogState.combos;updateCatalog();});
  $('#filter-saved').addEventListener('click',()=>{catalogState.saved=!catalogState.saved;updateCatalog();});
  $('#clear-catalog').addEventListener('click',()=>{Object.assign(catalogState,{query:'',combos:false,saved:false});$('#catalog-search').value='';updateCatalog();});
  $('#open-saved').addEventListener('click',()=>openCatalog({savedOnly:true}));
  $('#show-combos').addEventListener('click',()=>openCatalog({combos:true}));
  $('#gallery-grid').innerHTML=photos.map(photo=>`<figure>${pictureHTML(photo)}<figcaption>${escape(photo.caption)}</figcaption></figure>`).join('');
  document.addEventListener('click',event=>{
    const opener=event.target.closest('[data-open]');
    if(opener){opener.dataset.open==='catalog'?openCatalog():$('#gallery-dialog').showModal();return;}
    const closer=event.target.closest('[data-close]');
    if(closer){document.getElementById(closer.dataset.close).close();return;}
    const jump=event.target.closest('[data-go]');
    if(jump){const id=jump.dataset.go;if(pageByItem.has(id)){$('#catalog-dialog').close();goTo(pageByItem.get(id),{highlight:id,scroll:true});}return;}
    const save=event.target.closest('[data-save]');
    if(save){
      const id=save.dataset.save;if(!itemsById.has(id))return;
      const active=!saved.has(id);active?saved.add(id):saved.delete(id);
      let persists=true;try{localStorage.setItem(storageKey,JSON.stringify([...saved]));}catch{persists=false;}
      const {item,group}=itemsById.get(id);
      document.querySelectorAll(`[data-save="${id}"]`).forEach(button=>{button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',`${active?'Quitar de guardados:':'Guardar:'} ${item.name} (${group.label})`);});
      $('#saved-count').textContent=String(saved.size);notify(active?(persists?'Guardado para tu próximo antojo.':'Guardado durante esta visita.'):'Plato quitado de guardados.');updateCatalog();
      if(catalogState.saved&&!active&&$('#catalog-dialog').open)$('#filter-saved').focus({preventScroll:true});
    }
  });
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}}));
  const initial=decodeURIComponent(location.hash.slice(1));if(firstByGroup.has(initial))current=firstByGroup.get(initial);
  let resizeFrame;addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(fitHeading);});
  renderPage();updateCatalog();
})();
