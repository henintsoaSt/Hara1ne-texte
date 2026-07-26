/* ================================================================
   APP — routing + rendu + interactions
   Vanilla JS uniquement, aucune dépendance.
   ================================================================ */

(function(){

  const app = document.getElementById('app');

  /* ---------------------------------------------------------
     Helpers de données
     --------------------------------------------------------- */
  function allTexts(){
    const out = [];
    SITE.categories.forEach(cat=>{
      cat.texts.forEach(t=> out.push(Object.assign({}, t, { catId:cat.id, catLabel:cat.label })));
    });
    return out;
  }

  function findCategory(id){ return SITE.categories.find(c=>c.id===id); }
  function findText(id){ return allTexts().find(t=>t.id===id); }
  function findBook(id){ return SITE.books.find(b=>b.id===id); }

  function wordCount(str){ return str.trim().split(/\s+/).length; }
  function readingTime(str){ return Math.max(1, Math.round(wordCount(str)/180)); }
  function excerptOf(str, n){
    const clean = str.replace(/\n+/g,' ').trim();
    return clean.length>n ? clean.slice(0,n).trim()+'…' : clean;
  }
  function totalTextCount(){ return allTexts().length; }

  /* ---------------------------------------------------------
     Router
     --------------------------------------------------------- */
  const routes = {
    'accueil': renderHome,
    'categorie': renderCategory,
    'texte': renderReading,
    'livres': renderBooks,
    'livre': renderBookDetail,
    'apropos': renderAbout
  };

  function parseHash(){
    let h = location.hash.replace(/^#\/?/, '');
    if(!h) h = 'accueil';
    return h.split('/');
  }

  function router(){
    const [route, param] = parseHash();
    const fn = routes[route] || renderHome;
    app.innerHTML = '';
    fn(param);
    updateActiveNav(route, param);
    window.scrollTo({top:0, behavior:'instant' in window ? 'instant':'auto'});
    closeSearch();
    closeBurger();
  }

  function updateActiveNav(route, param){
    document.querySelectorAll('.nav-links a[data-nav]').forEach(a=>a.classList.remove('active'));
    let key = null;
    if(route==='accueil') key='accueil';
    else if(route==='livres' || route==='livre') key='livres';
    else if(route==='apropos') key='apropos';
    else if(route==='categorie' && param==='amour') key='poemes';
    else if(route==='categorie' && param==='philosophie') key='reflexions';
    else if(route==='categorie' && param==='discours') key='discours';
    if(key){
      const el = document.querySelector('.nav-links a[data-nav="'+key+'"]');
      if(el) el.classList.add('active');
    }
  }

  window.addEventListener('hashchange', router);

  /* ---------------------------------------------------------
     HOME
     --------------------------------------------------------- */
  function renderHome(){
    const wrap = document.createElement('div');
    wrap.className='view active';

    const totalTexts = totalTextCount();
    const totalCats = SITE.categories.length;
    const totalBooks = SITE.books.length;

    wrap.innerHTML = `
      <section class="hero">
        <canvas id="starfield"></canvas>
        <div class="halo"></div>
        <div id="bgWords"></div>
        <div id="floatQuotes"></div>

        <p class="hero-eyebrow">Un carnet ouvert</p>
        <h1 class="hero-name">${SITE.author}</h1>
        <p class="hero-tagline">${SITE.taglines.map((t,i)=>`<span class="word">${t}</span>`).join(' <span style="color:var(--ink-faint);">·</span> ')}</p>

        <div class="hero-scroll"><span>Descendre</span><div class="line"></div></div>

        <div class="stats">
          <div class="stat"><b>${String(totalTexts).padStart(2,'0')}</b><span>Textes</span></div>
          <div class="stat"><b>${String(totalCats).padStart(2,'0')}</b><span>Catégories</span></div>
          <div class="stat"><b>${String(totalBooks).padStart(2,'0')}</b><span>Romans</span></div>
        </div>
      </section>

      <div class="divider"><i></i></div>

      <section class="container">
        <div class="section-head">
          <p class="eyebrow">Explorer</p>
          <h1>Entrer dans les catégories</h1>
          <p>Chaque salle du musée rassemble des textes qui se répondent — un thème, une blessure, une même heure de la nuit.</p>
        </div>
        <div class="cat-grid">
          ${SITE.categories.map((c,i)=>`
            <a class="cat-card" href="#/categorie/${c.id}">
              <div>
                <div class="num">0${i+1}</div>
                <h3>${c.label}</h3>
                <p>${c.short}</p>
              </div>
              <div class="count">${c.texts.length} texte${c.texts.length>1?'s':''}</div>
              <div class="ghost-word">${c.label.split(' ')[0]}</div>
            </a>
          `).join('')}
        </div>
      </section>

      <div class="divider"><i></i></div>

      <section class="container">
        <div class="section-head">
          <p class="eyebrow">Fiction longue</p>
          <h1>Les livres</h1>
          <p>Deux romans en construction — jamais terminés, jamais abandonnés.</p>
        </div>
        <div class="book-list">
          ${SITE.books.map((b,i)=>`
            <a class="book-row" href="#/livre/${b.id}">
              <div class="book-index">0${i+1}</div>
              <div>
                <div class="status">${b.status}</div>
                <h3>${b.title}</h3>
                <p>${excerptOf(b.summary, 160)}</p>
              </div>
              <div class="arrow">→</div>
            </a>
          `).join('')}
        </div>
      </section>

      <footer>
        <span class="fmark">${SITE.author}</span>
        Un espace consacré à l'écriture — la poésie, la philosophie, la nuit et l'art.
      </footer>
    `;
    app.appendChild(wrap);

    initStarfield();
    initBgWords();
    initFloatingQuotes();
  }

  /* ---------- fond : mots géants en filigrane ---------- */
  function initBgWords(){
    const holder = document.getElementById('bgWords');
    if(!holder) return;
    const picks = shuffle(SITE.keywords.slice()).slice(0,3);
    const positions = [
      {top:'8%', left:'4%'}, {top:'55%', left:'62%'}, {top:'80%', left:'8%'}
    ];
    picks.forEach((w,i)=>{
      const el = document.createElement('div');
      el.className='bg-word';
      el.textContent = w;
      Object.assign(el.style, positions[i]);
      holder.appendChild(el);
    });
  }

  /* ---------- citations flottantes aléatoires ---------- */
  function initFloatingQuotes(){
    const holder = document.getElementById('floatQuotes');
    if(!holder) return;
    const picks = shuffle(SITE.quotes.slice()).slice(0,3);
    const spots = [
      {top:'14%', left:'6%', rotate:'-4deg'},
      {top:'20%', right:'6%', left:'auto', rotate:'3deg'},
      {top:'72%', left:'8%', rotate:'2deg'},
      {top:'68%', right:'7%', left:'auto', rotate:'-3deg'}
    ];
    const chosenSpots = shuffle(spots.slice()).slice(0, picks.length);
    picks.forEach((q,i)=>{
      const el = document.createElement('div');
      el.className='floating-quote';
      el.textContent = '— ' + q;
      const s = chosenSpots[i];
      el.style.top = s.top;
      if(s.left!=='auto') el.style.left = s.left;
      if(s.right) el.style.right = s.right;
      el.style.transform = 'rotate('+s.rotate+')';
      el.style.animation = 'quoteFade '+(9+i*2)+'s ease-in-out '+(i*1.4)+'s infinite';
      holder.appendChild(el);
    });
    if(!document.getElementById('quoteFadeKeyframes')){
      const style = document.createElement('style');
      style.id='quoteFadeKeyframes';
      style.textContent = `@keyframes quoteFade{0%{opacity:0;transform-origin:center;}12%{opacity:0.55;}45%{opacity:0.55;}60%{opacity:0;}100%{opacity:0;}}`;
      document.head.appendChild(style);
    }
  }

  function shuffle(arr){
    for(let i=arr.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }

  /* ---------- champ d'étoiles (canvas, vanilla) ---------- */
  let starRAF = null;
  function initStarfield(){
    const canvas = document.getElementById('starfield');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w,h,stars;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize(){
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
      const count = Math.round((canvas.offsetWidth*canvas.offsetHeight)/9000);
      stars = new Array(count).fill(0).map(()=>({
        x:Math.random()*w, y:Math.random()*h,
        r:Math.random()*1.4*devicePixelRatio + 0.2,
        a:Math.random(), spd:Math.random()*0.015+0.003,
        drift:(Math.random()-0.5)*0.05
      }));
    }
    window.addEventListener('resize', resize);
    resize();

    function tick(){
      if(!document.body.contains(canvas)){ cancelAnimationFrame(starRAF); return; }
      ctx.clearRect(0,0,w,h);
      stars.forEach(s=>{
        s.a += s.spd;
        s.x += s.drift;
        const tw = (Math.sin(s.a)+1)/2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(236,233,245,'+(0.15+tw*0.65)+')';
        ctx.fill();
      });
      starRAF = requestAnimationFrame(tick);
    }
    tick();
    if(reduce) cancelAnimationFrame(starRAF);
  }

  /* ---------------------------------------------------------
     CATEGORIE (galerie de textes)
     --------------------------------------------------------- */
  function renderCategory(catId){
    const cat = findCategory(catId);
    const wrap = document.createElement('div');
    wrap.className='view active';

    if(!cat){
      wrap.innerHTML = `<div class="container reading"><p class="empty-state">Cette salle n'existe pas encore.</p></div>`;
      app.appendChild(wrap);
      return;
    }

    wrap.innerHTML = `
      <section class="container">
        <div class="section-head">
          <p class="eyebrow">Catégorie</p>
          <h1>${cat.label}</h1>
          <p>${cat.description}</p>
        </div>
        <div class="filter-bar" id="filterBar"></div>
        <div class="gallery" id="galleryGrid"></div>
      </section>
      <footer>
        <span class="fmark">${SITE.author}</span>
        Un espace consacré à l'écriture — la poésie, la philosophie, la nuit et l'art.
      </footer>
    `;
    app.appendChild(wrap);

    const filterBar = document.getElementById('filterBar');
    const grid = document.getElementById('galleryGrid');

    const filters = ['Tous', ...SITE.categories.map(c=>c.label)];
    filterBar.innerHTML = filters.map(f=>`<button class="filter-pill ${f===cat.label?'active':''}" data-f="${f}">${f}</button>`).join('');

    function draw(filterLabel){
      let texts;
      if(filterLabel==='Tous') texts = allTexts();
      else texts = allTexts().filter(t=>t.catLabel===filterLabel);

      if(texts.length===0){
        grid.innerHTML = `<p class="empty-state">Aucun texte ici pour l'instant.</p>`;
        return;
      }
      grid.innerHTML = texts.map(t=>`
        <a class="text-card" href="#/texte/${t.id}">
          <div class="kind">${t.kind} · ${t.catLabel}</div>
          <h4>${t.title}</h4>
          <div class="excerpt">${excerptOf(t.text, 150)}</div>
          <div class="meta"><span>${readingTime(t.text)} min de lecture</span><span>Lire →</span></div>
        </a>
      `).join('');
    }

    draw(cat.label);
    filterBar.addEventListener('click', e=>{
      const btn = e.target.closest('.filter-pill');
      if(!btn) return;
      filterBar.querySelectorAll('.filter-pill').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      draw(btn.dataset.f);
    });
  }

  /* ---------------------------------------------------------
     LECTURE (texte immersif)
     --------------------------------------------------------- */
  function renderReading(textId){
    const t = findText(textId);
    const wrap = document.createElement('div');
    wrap.className='view active';

    if(!t){
      wrap.innerHTML = `<div class="container reading"><p class="empty-state">Ce texte est introuvable.</p></div>`;
      app.appendChild(wrap);
      return;
    }

    const paras = t.text.split('\n\n');
    wrap.innerHTML = `
      <section class="reading container">
        <div class="reading-head">
          <div class="kind">${t.kind} · ${t.catLabel}</div>
          <h1>${t.title}</h1>
          <div class="reading-meta">
            <span>${readingTime(t.text)} min de lecture</span>
            <span>${wordCount(t.text)} mots</span>
          </div>
        </div>
        <div class="reading-body" id="readingBody">
          ${paras.map(p=>`<p>${escapeHtml(p)}</p>`).join('')}
        </div>
        <div class="reading-nav">
          <a href="#/categorie/${t.catId}">← Retour à ${t.catLabel}</a>
          <a href="#/accueil">Accueil</a>
        </div>
      </section>
    `;
    app.appendChild(wrap);

    const ps = wrap.querySelectorAll('.reading-body p');
    const io = new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting) en.target.classList.add('in'); });
    }, {threshold:0.15});
    ps.forEach(p=>io.observe(p));
  }

  function escapeHtml(s){
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ---------------------------------------------------------
     LIVRES (liste)
     --------------------------------------------------------- */
  function renderBooks(){
    const wrap = document.createElement('div');
    wrap.className='view active';
    wrap.innerHTML = `
      <section class="container" style="padding-top:150px;">
        <div class="section-head" style="padding-top:0;">
          <p class="eyebrow">Fiction longue</p>
          <h1>Livres</h1>
          <p>Des romans écrits, jamais finis, jamais abandonnés. Chaque fiche garde une trace de leur état.</p>
        </div>
        <div class="book-list">
          ${SITE.books.map((b,i)=>`
            <a class="book-row" href="#/livre/${b.id}">
              <div class="book-index">0${i+1}</div>
              <div>
                <div class="status">${b.status}</div>
                <h3>${b.title}</h3>
                <p>${excerptOf(b.summary, 220)}</p>
              </div>
              <div class="arrow">→</div>
            </a>
          `).join('')}
        </div>
      </section>
      <footer><span class="fmark">${SITE.author}</span>Un espace consacré à l'écriture.</footer>
    `;
    app.appendChild(wrap);
  }

  /* ---------------------------------------------------------
     FICHE LIVRE
     --------------------------------------------------------- */
  function renderBookDetail(bookId){
    const b = findBook(bookId);
    const wrap = document.createElement('div');
    wrap.className='view active';

    if(!b){
      wrap.innerHTML = `<div class="container reading"><p class="empty-state">Ce livre n'existe pas encore.</p></div>`;
      app.appendChild(wrap);
      return;
    }

    wrap.innerHTML = `
      <section class="book-detail container">
        <div class="book-detail-head">
          <div class="status">${b.status}</div>
          <h1>${b.title}</h1>
          <div class="pen">${b.pen_name}</div>
        </div>
        <p class="book-summary">${b.summary}</p>
        <div class="book-excerpt-label">${b.excerptLabel}</div>
        <div class="book-excerpt">${escapeHtml(b.excerptText)}</div>
        <div class="reading-nav">
          <a href="#/livres">← Tous les livres</a>
          <a href="#/accueil">Accueil</a>
        </div>
      </section>
      <footer><span class="fmark">${SITE.author}</span>Un espace consacré à l'écriture.</footer>
    `;
    app.appendChild(wrap);
  }

  /* ---------------------------------------------------------
     À PROPOS
     --------------------------------------------------------- */
  function renderAbout(){
    const wrap = document.createElement('div');
    wrap.className='view active';
    wrap.innerHTML = `
      <section class="about-view container">
        <div class="section-head" style="padding-top:0;">
          <p class="eyebrow">À propos</p>
          <h1>${SITE.author}</h1>
        </div>
        <div class="about-grid">
          <div class="about-lines">
            ${SITE.about.lines.map(l=>`<p>${l}</p>`).join('')}
          </div>
          <div class="about-keywords">
            ${SITE.keywords.map(k=>`<span>${k}</span>`).join('')}
          </div>
        </div>
      </section>
      <footer><span class="fmark">${SITE.author}</span>Un espace consacré à l'écriture.</footer>
    `;
    app.appendChild(wrap);
  }

  /* ---------------------------------------------------------
     RECHERCHE
     --------------------------------------------------------- */
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  function openSearch(){
    searchOverlay.classList.add('open');
    setTimeout(()=>searchInput.focus(), 200);
  }
  function closeSearch(){
    searchOverlay.classList.remove('open');
    searchInput.value='';
    searchResults.innerHTML='';
  }
  document.getElementById('searchOpen').addEventListener('click', openSearch);
  document.getElementById('searchClose').addEventListener('click', closeSearch);
  searchOverlay.addEventListener('click', e=>{ if(e.target===searchOverlay) closeSearch(); });
  document.addEventListener('keydown', e=>{
    if(e.key==='/' && document.activeElement.tagName!=='INPUT'){ e.preventDefault(); openSearch(); }
    if(e.key==='Escape') closeSearch();
  });

  searchInput.addEventListener('input', ()=>{
    const q = searchInput.value.trim().toLowerCase();
    if(q.length<2){ searchResults.innerHTML=''; return; }
    const texts = allTexts().filter(t=>
      t.title.toLowerCase().includes(q) || t.text.toLowerCase().includes(q) || t.catLabel.toLowerCase().includes(q)
    );
    const books = SITE.books.filter(b=>
      b.title.toLowerCase().includes(q) || b.summary.toLowerCase().includes(q) || b.excerptText.toLowerCase().includes(q)
    );
    if(texts.length===0 && books.length===0){
      searchResults.innerHTML = `<p class="empty-state" style="padding:30px 0;">Aucun résultat pour « ${searchInput.value} ».</p>`;
      return;
    }
    searchResults.innerHTML = [
      ...texts.map(t=>`<a class="search-result" href="#/texte/${t.id}"><div class="r-title">${t.title}</div><div class="r-cat">${t.catLabel}</div></a>`),
      ...books.map(b=>`<a class="search-result" href="#/livre/${b.id}"><div class="r-title">${b.title}</div><div class="r-cat">Livre</div></a>`)
    ].join('');
  });

  /* ---------------------------------------------------------
     BURGER MOBILE
     --------------------------------------------------------- */
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  burger.addEventListener('click', ()=> navLinks.classList.toggle('open'));
  navLinks.addEventListener('click', e=>{ if(e.target.tagName==='A') closeBurger(); });
  function closeBurger(){ navLinks.classList.remove('open'); }

  /* ---------------------------------------------------------
     SCROLL PROGRESS + BACK TO TOP
     --------------------------------------------------------- */
  const progress = document.getElementById('scrollProgress');
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', ()=>{
    const h = document.documentElement;
    const pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progress.style.width = (pct||0)+'%';
    if(h.scrollTop > 500) toTop.classList.add('show'); else toTop.classList.remove('show');
  }, {passive:true});
  toTop.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));

  /* ---------------------------------------------------------
     CURSEUR PERSONNALISÉ
     --------------------------------------------------------- */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let hasFinePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(hasFinePointer){
    document.body.classList.add('has-fine-pointer');
    let rx=0, ry=0, tx=0, ty=0;
    window.addEventListener('mousemove', e=>{
      dot.style.left = e.clientX+'px'; dot.style.top = e.clientY+'px';
      tx = e.clientX; ty = e.clientY;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if(el && el.closest('a,button,input,.cat-card,.text-card,.book-row')) ring.classList.add('hover');
      else ring.classList.remove('hover');
    });
    (function loop(){
      rx += (tx-rx)*0.18; ry += (ty-ry)*0.18;
      ring.style.left = rx+'px'; ring.style.top = ry+'px';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------------------------------------------------
     INIT
     --------------------------------------------------------- */
  router();

})();
