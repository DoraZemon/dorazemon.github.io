(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const main = $('#main');
  const section = document.body.dataset.section;
  const sections = {
    engineering: '工程',
    photography: '摄影',
    journal: '周记',
  };
  const diagonal = '<svg class="icon diagonal" aria-hidden="true"><use href="#diagonal"/></svg>';
  const arrow = '<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg>';
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => entities[c]);
  const params = new URLSearchParams(location.search);
  let activeAlbum, displayed;
  const dateText = date => `<time datetime="${escape(date)}">${escape(date.replaceAll('-', '.'))}</time>`;
  const empty = text => `<p class="empty">${text}</p>`;
  const paragraphs = body => (body || '').split(/\n+/).filter(p => p.trim()).map(p => `<p>${escape(p)}</p>`).join('');
  function leadMedia(item, isNote) {
    // Omitting showcase follows the list cover. An empty choice explicitly hides it.
    const src = isNote ? item.cover : (item.showcase ?? item.cover);
    if (!src) return '';
    const label = escape(item.showcase ? item.title : (item.alt || item.title));
    if (/\.(mp4|webm)$/i.test(src)) {
      return `<video class="article-cover project-video" aria-label="${label} · 项目视频" src="${escape(src)}"
        controls playsinline preload="metadata"></video>
        <p class="video-error" hidden>无法播放此视频。<a href="${escape(src)}" download>下载视频</a></p>`;
    }
    return `<img class="article-cover${isNote ? '' : ' project-image'}" src="${escape(src)}" alt="${label}">`;
  }
  function shortText(item) {
    if (item.summary) return item.summary;
    const start = item.blocks.find(b => b.text)?.text || '';
    return start.length > 65 ? start.slice(0, 65) + '…' : start;
  }
  function projects() {
    if (!portfolio.projects.length) return empty('还没有公开的工程项目。');
    return `<div class="projects">
      ${portfolio.projects.map((item, i) => `
        <a class="tile project" href="engineering.html?post=${encodeURIComponent(item.id)}">
          <div class="cover">${item.cover
            ? `<img src="${escape(item.cover)}" alt="${escape(item.alt)}" loading="${i < 2 ? 'eager' : 'lazy'}">`
            : `<span class="project-mark" aria-hidden="true"><b>✳</b> ${escape(item.title)}</span>`}</div>
          <h2>${escape(item.title)} ${diagonal}</h2>
          <p class="summary">${escape([item.category, shortText(item)].filter(Boolean).join(' · '))}</p>
        </a>`).join('')}
    </div>`;
  }

  const independent = {id:'',title:'独立作品'};
  const albums = [...portfolio.albums];
  if (portfolio.photos.some(p=>!p.album)) albums.push(independent);
  activeAlbum=albums.find(a=>a.id===params.get('album'))||null;
  displayed=activeAlbum?portfolio.photos.filter(p=>p.album===activeAlbum.id):portfolio.photos;
  const groups = albums.map(album=>({album,photos:portfolio.photos.filter(p=>p.album===album.id)})).filter(g=>g.photos.length);
  const cards = [];
  for (const group of groups) {
    const pool = group.photos.slice();
    const count = Math.min(pool.length,groups.length===1?5:3);
    group.center = cards.length + Math.floor(count/2);
    for(let i=0;i<count;i++) cards.push({group,photo:pool.splice(Math.floor(Math.random()*pool.length),1)[0]});
  }
  let cursor = groups[0]?.center || 0, page = 0, layout=activeAlbum?.layout||"grid";
  const address = album => 'photography.html' + (album ? '?album='+encodeURIComponent(album.id) : '');
  const mod = (n,size) => (n%size+size)%size;
  function photographs() {
    const navigation = `<nav class="albums" aria-label="摄影项目">
      ${[null,...albums].map(a=>`<a href="${address(a)}" data-album="${albums.indexOf(a)}" ${a===activeAlbum?'aria-current="page"':''}>${escape(a?.title||'全部作品')}</a>`).join('')}
      </nav>`;
    document.title = (activeAlbum ? activeAlbum.title + ' · ' : '') + '摄影 · Dora Zemon';
    if (!displayed.length) return navigation + empty('这里还没有公开的照片。');
    if (!activeAlbum) return navigation + `<section class="orbit" aria-label="环绕画廊">
      <div class="space">${cards.map(({photo,group},i)=>`<button class="print" data-card="${i}" aria-label="进入${escape(group.album.title)}"><img draggable="false" alt="${escape(photo.alt)}" data-src="${escape(photo.src)}"><span>${escape(group.album.title)}</span></button>`).join('')}</div>
      <div class="dial"><button data-step="-1" aria-label="向左旋转">←</button><button class="enter" aria-live="polite"></button><button data-step="1" aria-label="向右旋转">→</button></div>
      <p class="orbit-tip">滚轮或左右拖动旋转 · 点击照片进入专栏</p></section>`;
    const intro = activeAlbum.summary ? `<p class="album-copy">${escape(activeAlbum.summary)}</p>` : '';
    const modes = Object.entries({grid:'网格排列',horizontal:'横屏翻页',vertical:'竖屏滚动'});
    return navigation + intro + `<div class="view-tools"><button data-album="-1">← 环绕画廊</button>
      <div>${modes.map(([k,v])=>`<button data-layout="${k}" aria-pressed="${layout===k}">${v}</button>`).join('')}</div></div>
      <div class="collection ${layout==='grid'?'gallery':layout}">
      ${displayed.map((item,index)=>`<button class="photo" data-photo="${index}" aria-label="放大查看：${escape(item.title)}" ${layout==='horizontal'&&index!==page?'hidden':''}>
        <span class="cover"><img src="${escape(item.src)}" alt="${escape(item.alt)}" loading="${index<2?'eager':'lazy'}"></span>
        <span class="caption">${escape(item.title)}<small>${escape(item.credit||item.date)}</small></span></button>`).join('')}
      ${layout==='horizontal'?`<div class="dial"><button data-step="-1" aria-label="上一张">←</button><span class="position" aria-live="polite">${page+1} / ${displayed.length}</span><button data-step="1" aria-label="下一张">→</button></div>`:''}
      </div>`;
  }
  function arrange(offset=0) {
    const space=$('.space');
    if (!space) return;
    const grouped=groups.length>1;
    const n=grouped ? groups.length : cards.length;
    const width=space.clientWidth;
    const mobile=width<620;
    const size=width*(grouped ? (mobile ? .49 : .246) : (mobile ? .65 : .32));
    const radius=size*(grouped ? 2.5 : 1.9);
    const angle=grouped ? .81 : .54;
    space.style.perspective=radius*1.8+'px';
    space.style.setProperty('--size',size+'px');
    space.classList.toggle('clustered',grouped);
    const group=cards[cursor].group;
    const current=grouped ? groups.indexOf(group) : cursor;
    space.querySelectorAll('.print').forEach((el,i)=>{
      const owner=cards[i].group;
      const index=grouped ? groups.indexOf(owner) : i;
      const slot=grouped ? i-owner.center : 0;
      const d=n===2 ? index-current : mod(index-current+Math.floor(n/2),n)-Math.floor(n/2);
      const near=Math.abs(d)<=(grouped?1:2);
      el.style.visibility=near?'visible':'hidden';
      el.tabIndex=near && !slot ? 0 : -1;
      if(!near) return;
      const img=el.querySelector('img');
      if (!img.hasAttribute('src')) img.src=img.dataset.src;
      const a=(d+offset)*angle;
      const x=n===2 ? (index-.5)*width*(mobile ? .61 : .48)+offset*size : Math.sin(a)*radius;
      const z=(Math.cos(a)-1)*radius;
      const tilt=slot*7;
      el.style.transform='translate(-50%,-50%) translate3d('+x+'px,0,'+z+'px) rotateY('+a*.76+'rad) translate3d('+(size*slot*.31)+'px,0,'+(-Math.abs(slot)*size*.2)+'px) rotateZ('+tilt+'deg)';
      el.style.zIndex=10-3*Math.abs(d)-Math.abs(slot);
      el.style.filter='brightness('+(d===0?1:Math.abs(d)===1 ? .93 : .78)+')';
      el.querySelector('span').hidden=!grouped||!!slot||!d;
    });
    $('.enter').innerHTML=escape(group.album.title)+' <small>'+group.photos.length+' 张 ↗</small>';
    document.querySelectorAll('.orbit [data-step]').forEach(b=>b.disabled=n<2);
  }
  function step(delta) {
    if (!activeAlbum && cards.length) {
      cursor=groups.length>1 ? groups[mod(groups.indexOf(cards[cursor].group)+delta,groups.length)].center : mod(cursor+delta,cards.length);
      arrange();
    } else if (layout==='horizontal' && displayed.length) {
      const nodes=document.querySelectorAll('.collection .photo');
      nodes[page].hidden=true;
      page=mod(page+delta,displayed.length);
      nodes[page].hidden=false;
      $('.position').textContent=(page+1)+' / '+displayed.length;
    }
  }
  function focusAlbum(album,push=true) {
    activeAlbum=album||null;
    displayed=album?portfolio.photos.filter(p=>p.album===album.id):portfolio.photos;
    const group=groups.find(g=>g.album===album);
    if(group && cards[cursor]?.group!==group) cursor=group.center;
    layout=album?.layout||'grid';
    page=0;
    if(push) history.pushState({},'',address(album));
    $('#entries').innerHTML=photographs();
    arrange();
    if ($('#entries').getBoundingClientRect().top<0) window.scrollTo(0,Math.max(0,main.offsetTop-12));
  }
  function bindGallery() {
    const root=$('#entries');
    arrange();
    window.addEventListener('resize',()=>arrange());
    window.addEventListener('popstate',()=>{
      if(dialog.open)dialog.close();
      const id=new URLSearchParams(location.search).get('album');
      focusAlbum(albums.find(a=>a.id===id),false);
    });
    let start=null, ignore=false;
    root.addEventListener('pointerdown',e=>{
      ignore=false;
      if(!e.target.closest('.space,.horizontal .photo')||!e.isPrimary)return;
      start=e.clientX;
    });
    root.addEventListener('pointermove',e=>{
      if(start===null||!e.isPrimary)return;
      const dx=e.clientX-start;
      if(Math.abs(dx)>8){
        $('.space')?.classList.add('dragging');
        ignore=true;
        root.setPointerCapture(e.pointerId);
        if(!activeAlbum)arrange(Math.max(-1,Math.min(1,dx/220)));
      }
    });
    root.addEventListener('pointerup',e=>{
      if(start===null)return;
      const dx=e.clientX-start;
      start=null;
      $('.space')?.classList.remove('dragging');
      if(Math.abs(dx)>36)step(dx<0?1:-1);
      else arrange();
    });
    root.addEventListener('pointercancel',()=>{start=null;$('.space')?.classList.remove('dragging');arrange()});
    root.addEventListener('dragstart',e=>e.preventDefault());
    root.addEventListener('click',e=>{
      if(ignore&&e.detail){ignore=false;e.stopPropagation();return}
      const btn=e.target.closest('button,a');
      if(!btn||e.ctrlKey||e.metaKey||e.shiftKey)return;
      const d=btn.dataset;
      if('album' in d){e.preventDefault();focusAlbum(albums[Number(d.album)])}
      else if('card' in d||btn.matches('.enter'))focusAlbum(cards[Number(d.card??cursor)].group.album);
      else if(d.step)step(Number(d.step));
      else if(d.layout){layout=d.layout;root.innerHTML=photographs();root.querySelector('[data-layout="'+layout+'"]').focus({preventScroll:true})}
    });
    // Leave the toolbar, grid and vertical feed to normal page scrolling.
    let wheelArea, lastWheel = 0, distance = 0, direction = 0, lastStep = 0;
    root.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey || dialog.open) return;
      const area = e.target.closest('.orbit, .collection.horizontal');
      if (!area || (activeAlbum ? displayed.length : cards.length) < 2) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta) return;
      e.preventDefault();
      const now = performance.now();
      const sign = Math.sign(delta);
      if (area !== wheelArea || sign !== direction || now - lastWheel > 150) {
        distance = 0;
        lastStep = -Infinity;
      }
      wheelArea = area;
      lastWheel = now;
      direction = sign;
      // Accumulate fine trackpad movement without flipping through the entire album.
      if (now - lastStep < 210) return;
      distance += e.deltaMode === 0 ? Math.abs(delta) : 40;
      if (distance < 36) return;
      distance = 0;
      lastStep = now;
      step(sign);
    }, {passive:false});
    document.addEventListener('keydown',e=>{
      if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape'&&activeAlbum)focusAlbum(null);
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(e.key==='ArrowRight'?1:-1);
    });
  }

  function journal() {
    const notes = [...portfolio.notes].sort((a, b) => b.date.localeCompare(a.date));
    if (!notes.length) return empty('还没有公开的周记。');
    return `<div class="notes">
      ${notes.map(note => `
        <a class="note" href="journal.html?post=${encodeURIComponent(note.id)}">
          ${dateText(note.date)}
          <div>
            <h2>${escape(note.title)}${note.sample ? '<span class="sample">示例</span>' : ''}</h2>
            <p class="summary">${escape(shortText(note))}</p>
          </div>
          ${diagonal}
        </a>`).join('')}
    </div>`;
  }

  function article(section, item) {
    const isNote = section === 'journal';
    const byline = isNote
      ? dateText(item.date) + (item.sample ? '　·　示例周记' : '')
      : escape(item.category);
    const content = item.blocks.map(b => `
      ${b.heading ? `<h2>${escape(b.heading)}</h2>` : ''}
      ${paragraphs(b.text)}
      ${b.image ? `<figure><img src="${escape(b.image)}" alt="${escape(b.caption || item.title)}" loading="lazy">
        ${b.caption ? `<figcaption>${escape(b.caption)}</figcaption>` : ''}</figure>` : ''}`).join('');
    const link = /^https?:\/\//i.test(item.url || '')
      ? `<a class="project-url" href="${escape(item.url)}" target="_blank" rel="noopener noreferrer">查看项目链接 ${diagonal}</a>` : '';
    return `<article class="article">
      <a class="back" href="${section}.html">${arrow} 全部${sections[section]}</a>
      <h1>${escape(item.title)}</h1>
      <p class="byline">${byline} ${link}</p>
      ${leadMedia(item, isNote)}
      <div class="prose">${content.trim() || paragraphs(item.summary)}</div>
    </article>`;
  }

  const lists = { engineering: projects, photography: photographs, journal };
  const id = new URLSearchParams(location.search).get('post');
  const collection = section === 'engineering' ? portfolio.projects : section === 'journal' ? portfolio.notes : [];
  const item = id && collection.find(entry => entry.id === id);
  if (item) {
    document.title = item.title + ' · Dora Zemon';
    main.innerHTML = article(section, item);
    const video = $('.project-video');
    if (video) {
      const onError = () => { video.hidden = true; $('.video-error').hidden = false; };
      video.addEventListener('error', onError, { once: true });
      if (video.error) onError();
    }
  } else {
    $('#entries').innerHTML = lists[section]();
  }

  const dialog = $('#viewer');
  if (!dialog) return;
  // Native dialog handles focus trapping, Escape and returning to the selected photo.
  bindGallery();
  let currentPhoto = 0;
  function showPhoto(index) {
    const photos = displayed;
    currentPhoto = (index + photos.length) % photos.length;
    const item = photos[currentPhoto];
    const img = $('#viewer img');
    img.src = item.src;
    img.alt = item.alt || item.title;
    $('#viewer figcaption').innerHTML = `
      <span class="photo-copy"><strong>${escape(item.title)}</strong><small>${escape(item.credit || item.date)}</small>${item.caption ? `<span>${escape(item.caption)}</span>` : ''}</span>
      <span class="counter">${currentPhoto + 1} / ${photos.length}</span>`;
    $('#viewer .previous').hidden = $('#viewer .next').hidden = photos.length < 2;
    if (!dialog.open) dialog.showModal();
    $('#viewer figcaption').scrollTop = 0;
  }
  main.addEventListener('click', event => {
    const button = event.target.closest('[data-photo]');
    if (button) showPhoto(Number(button.dataset.photo));
  });
  $('#viewer .close').onclick = () => dialog.close();
  $('#viewer .previous').onclick = () => showPhoto(currentPhoto - 1);
  $('#viewer .next').onclick = () => showPhoto(currentPhoto + 1);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
    if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
  });
  if (params.has('photo')) {
    const index = displayed.findIndex(photo => photo.id === params.get('photo'));
    if (index >= 0) showPhoto(index);
  }
  let touchStart;
  dialog.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  dialog.addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) showPhoto(currentPhoto + (dx < 0 ? 1 : -1));
    touchStart = null;
  });
})();
