/* NostLink header dropdown — the only routing menu. No floating tab.
   Routing (owner-locked): Phone/Caller/Mesh interlink + main + Directory.
   Main -> Directory only. Directory -> NostLink main only.
   Company -> own main/book/caller/phone/mesh + Directory. */
(function(){
 if(document.querySelector('.nl-menu'))return;
 var NPUB='npub1jklkzt76fj7gchx6m7kwyuhvvx6fnux06gd52q5jagkf7acyapps6rrx2r';
 var VOICE_NPUB='npub1c3pm7warxh556ljg8lxvylj3gn3lgeransv3w8vk6vwkmp5lcchqczgar9';
 var RELAY='wss://relay.nostlink.duckdns.org';
 var s=document.currentScript, surface=(s&&s.dataset.surface)||'', company=(s&&s.dataset.company)||'';
 var host=location.hostname;
 if(!surface){
   if(host.indexOf('directory.')===0||location.pathname.indexOf('/directory')===0)surface='directory';
   else if(host.indexOf('phone.')===0)surface='phone';
   else if(host.indexOf('caller.')===0)surface='caller';
   else if(host.indexOf('mesh.')===0)surface='mesh';
   else if(location.pathname.indexOf('/demo/')===0)surface='company';
   else surface='main';
 }
 var CALLER='https://caller.nostlink.duckdns.org/?npub='+VOICE_NPUB+'&company=nostlink&name=NostLink&auto=1';
 var own=[['NostLink','https://nostlink.duckdns.org/'],['NostLink Directory','https://directory.nostlink.duckdns.org/'],
          ['NostLink Mesh','https://mesh.nostlink.duckdns.org/'],['NostLink Phone','https://phone.nostlink.duckdns.org/'],
          ['NostLink Caller',CALLER]];
 var routes;
 if(surface==='main')routes=[own[1]];
 else if(surface==='directory')routes=[own[0]];
 else if(surface==='company'){
   var base=location.pathname.replace(/[^/]*$/,'');
   var slug=(location.pathname.match(/\/demo\/([a-z0-9-]+)\//)||[])[1]||'';
   /* Owner rule 2026-12-30: menu doors go to the ACTUAL caller/phone/mesh
      with the company tenant, never demo stub pages. */
   var cCaller='https://caller.nostlink.duckdns.org/?npub='+VOICE_NPUB+'&company='+encodeURIComponent(slug)+'&name='+encodeURIComponent(company||slug)+'&auto=1';
   routes=[[company||'Company main',base],['DNA Book',base+'book.html'],['3D Tour',base+'tour.html'],['Caller',cCaller],
           ['Phone','https://phone.nostlink.duckdns.org/?company='+encodeURIComponent(slug)],
           ['Mesh','https://mesh.nostlink.duckdns.org/?company='+encodeURIComponent(slug)],own[1]];
 } else routes=own;
 var info = surface==='company'
   ? (company||'Company')+' · npub pending claim'
   : 'NostLink Agent · '+NPUB.slice(0,18)+'… · '+RELAY.replace('wss://','');

 var style=document.createElement('style');
 style.textContent=
  '.nl-menu{position:relative;display:inline-block;font:600 14px Inter,system-ui,sans-serif}'+
  '.nl-menu>button{background:transparent;border:1px solid rgba(155,180,182,.45);color:inherit;border-radius:999px;padding:6px 14px;cursor:pointer;font:inherit}'+
  '.nl-menu>button:hover{border-color:#FF5A3C;color:#FF5A3C}'+
  '.nl-menu-panel{position:absolute;right:0;top:calc(100% + 10px);min-width:230px;background:#0B2E35;color:#F7F3EA;border:1px solid #23606C;border-radius:14px;padding:8px;box-shadow:0 18px 44px rgba(0,0,0,.35);display:none;z-index:9999;text-align:left}'+
  '.nl-menu.open .nl-menu-panel{display:block}'+
  '.nl-menu-panel a{display:block;padding:9px 12px;border-radius:9px;color:#F7F3EA;text-decoration:none;font-size:14px}'+
  '.nl-menu-panel a:hover{background:#14434D;color:#FFC24B}'+
  '.nl-menu-info{padding:9px 12px 6px;font-size:11px;color:#9BB4B6;border-top:1px solid #23606C;margin-top:6px;word-break:break-all}';
 document.head.appendChild(style);

 var wrap=document.createElement('span');wrap.className='nl-menu';
 wrap.innerHTML='<button type="button" aria-haspopup="true" aria-expanded="false">Menu ▾</button>'+
   '<span class="nl-menu-panel" role="menu">'+
   routes.map(function(r){return '<a role="menuitem" href="'+r[1]+'">'+r[0]+'</a>'}).join('')+
   '<span class="nl-menu-info" style="display:block">'+info+'</span></span>';
 var btn=wrap.querySelector('button');
 btn.addEventListener('click',function(e){e.stopPropagation();var o=wrap.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
 document.addEventListener('click',function(){wrap.classList.remove('open');btn.setAttribute('aria-expanded','false')});

 function mount(){
   var nav=document.querySelector('header nav.nav-desktop, header nav.topnav, header nav, nav');
   if(!nav)return false;
   /* routed surface links now live in the dropdown only; keep in-page anchors */
   nav.querySelectorAll('a[href]').forEach(function(a){
     var h=a.getAttribute('href')||'';
     if((/^(https?:\/\/)?([a-z-]+\.)?nostlink\.duckdns\.org/.test(h)||h==='/directory/'||h==='/') && !a.classList.contains('btn'))a.remove();
     else if(surface==='company' && /^(caller|phone|mesh)\.html$/.test(h))a.remove();
     else if(surface==='company' && h==='./')a.remove();
   });
   nav.appendChild(wrap);
   return true;
 }
 if(!mount())document.addEventListener('DOMContentLoaded',mount);
})();
