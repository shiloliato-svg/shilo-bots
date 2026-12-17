/* Shilo Liato — site-wide navigation: "כל העמודים" menu in the header + page links above the footer.
   To add a page: add a line to PAGES below. */
(function(){
  var PAGES = [
    { group: 'ראשי', items: [
      ['🏠', 'עמוד הבית', ''],
      ['📣', 'קורס: ChatGPT כקמפיינר', 'courses/chatgpt-campaigner/'],
      ['🎓', 'שיעורים 1:1', 'lessons/'],
      ['📊', 'מערכת CRM', 'crm/']
    ]},
    { group: 'מדריכים', items: [
      ['💬', 'עוזר אישי בוואטסאפ', 'guides/whatsapp-assistant/'],
      ['🤖', 'עוזר AI אישי לעסק', 'guides/ai-assistant/'],
      ['🧑‍💻', 'תאום דיגיטלי', 'guides/ai-twin/'],
      ['🎙️', 'שיבוט קול', 'guides/ai-voice/'],
      ['📸', 'אינסטגרם על אוטומט', 'guides/instagram-autopilot/'],
      ['🛍️', 'תמונות מוצר עם AI', 'guides/product-photos/'],
      ['✨', 'ערכת התחלה ל-Claude Duet', 'guides/claude-duet/']
    ]},
    { group: 'סקילים', items: [
      ['🧪', 'בדיקת אתרים (webapp-testing)', 'skills/webapp-testing/']
    ]}
  ];

  var me = document.currentScript && document.currentScript.src || '';
  var base = me.replace(/assets\/sitenav\.js.*$/, '');
  var local = location.protocol === 'file:';
  function url(p){ return base + p + (local && (p === '' || p.slice(-1) === '/') ? 'index.html' : ''); }
  var here = location.href.replace(/index\.html([?#].*)?$/, '').replace(/[?#].*$/, '');
  function isHere(p){ return here === url(p).replace(/index\.html$/, ''); }

  var css = document.createElement('style');
  css.textContent = [
    '.sn-wrap{position:relative;display:inline-flex;}',
    '.sn-btn{display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:.9rem;font-weight:700;color:#EAF6FF;background:rgba(0,229,255,.06);border:1px solid rgba(0,229,255,.38);border-radius:999px;padding:9px 16px;cursor:pointer;white-space:nowrap;transition:background .2s,box-shadow .2s;}',
    '.sn-btn:hover,.sn-wrap.open .sn-btn{background:rgba(0,229,255,.14);box-shadow:0 0 18px rgba(0,229,255,.25);}',
    '.sn-btn svg{width:15px;height:15px;transition:transform .3s;}',
    '.sn-wrap.open .sn-btn svg{transform:rotate(180deg);}',
    '.sn-panel{position:absolute;top:calc(100% + 12px);left:0;width:min(560px,92vw);display:grid;grid-template-columns:1fr 1.4fr;gap:6px 22px;padding:20px 22px;border-radius:22px;',
    '  background:rgba(8,11,24,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(0,229,255,.22);box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 40px rgba(0,229,255,.08);',
    '  opacity:0;transform:translateY(-8px) scale(.98);pointer-events:none;transition:opacity .25s,transform .3s cubic-bezier(.22,1,.36,1);z-index:200;text-align:right;}',
    '.sn-wrap.open .sn-panel{opacity:1;transform:none;pointer-events:auto;}',
    '.sn-group h6{font-size:.72rem;letter-spacing:1.5px;color:#00E5FF;margin:4px 0 8px;font-weight:700;}',
    '.sn-group a{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;color:#C9D6E8;font-size:.9rem;text-decoration:none;transition:background .2s,color .2s;}',
    '.sn-group a:hover{background:rgba(0,229,255,.08);color:#fff;}',
    '.sn-group a.here{color:#00E5FF;background:rgba(0,229,255,.06);}',
    '.sn-group a .e{width:22px;text-align:center;}',
    '.sn-side{display:flex;flex-direction:column;gap:14px;}',
    '@media (max-width:640px){.sn-btn .t,.sn-btn svg:first-child{display:none;}.sn-btn{padding:0;width:40px;height:40px;justify-content:center;}header .header-actions{flex-wrap:nowrap !important;gap:6px !important;}header .header-actions .btn-secondary{display:none !important;}.sn-panel{position:fixed;top:72px;left:4vw;right:4vw;width:auto;grid-template-columns:1fr;max-height:calc(100vh - 90px);overflow:auto;}}',
    '.sn-foot{border-top:1px solid rgba(0,229,255,.14);padding:44px 0 10px;margin-top:20px;}',
    '.sn-foot .in{max-width:1180px;margin:0 auto;padding:0 24px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;text-align:right;}',
    '.sn-foot h6{font-size:.75rem;letter-spacing:1.5px;color:#00E5FF;margin-bottom:10px;font-weight:700;}',
    '.sn-foot a .e{display:inline-block;width:26px;}',
    '.sn-foot a{display:block;color:#8FA3BF;font-size:.9rem;padding:4px 0;text-decoration:none;transition:color .2s;}',
    '.sn-foot a:hover,.sn-foot a.here{color:#00E5FF;}',
    '@media (max-width:700px){.sn-foot .in{grid-template-columns:1fr 1fr;}.sn-foot .in > div:nth-child(2){grid-row:span 2;}}'
  ].join('\n');
  document.head.appendChild(css);

  function links(g){
    return g.items.map(function(it){
      return '<a href="' + url(it[2]) + '"' + (isHere(it[2]) ? ' class="here" aria-current="page"' : '') + '><span class="e">' + it[0] + '</span>' + it[1] + '</a>';
    }).join('');
  }

  // header menu
  var host = document.querySelector('header .header-actions');
  if (host) {
    var w = document.createElement('div');
    w.className = 'sn-wrap';
    w.innerHTML = '<button type="button" class="sn-btn" aria-expanded="false" aria-haspopup="true">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg><span class="t">כל העמודים</span>'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="transform:none"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></button>'
      + '<div class="sn-panel" role="menu"><div class="sn-side"><div class="sn-group"><h6>' + PAGES[0].group + '</h6>' + links(PAGES[0]) + '</div>'
      + '<div class="sn-group"><h6>' + PAGES[2].group + '</h6>' + links(PAGES[2]) + '</div></div>'
      + '<div class="sn-group"><h6>' + PAGES[1].group + '</h6>' + links(PAGES[1]) + '</div></div>';
    host.insertBefore(w, host.firstChild);
    var btn = w.querySelector('.sn-btn');
    function setOpen(o){ w.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); }
    btn.addEventListener('click', function(e){ e.stopPropagation(); setOpen(!w.classList.contains('open')); });
    document.addEventListener('click', function(e){ if (!w.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setOpen(false); });
  }

  // footer links
  var foot = document.createElement('nav');
  foot.className = 'sn-foot'; foot.setAttribute('aria-label', 'כל העמודים באתר');
  foot.innerHTML = '<div class="in">' + PAGES.map(function(g){ return '<div><h6>' + g.group + '</h6>' + links(g) + '</div>'; }).join('') + '</div>';
  var f = document.querySelector('footer');
  if (f) f.parentNode.insertBefore(foot, f); else document.body.appendChild(foot);
})();
