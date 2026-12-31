(function(){
 var grid=document.getElementById("dir-grid"),empty=document.getElementById("empty-state"),
     none=document.getElementById("no-results"),input=document.getElementById("dir-search"),
     count=document.getElementById("dir-count"),tabsEl=document.getElementById("dir-tabs"),
     chipsEl=document.getElementById("dir-chips"),sortEl=document.getElementById("dir-sort");
 var state={type:"all",group:"all",q:"",sort:"featured"},ALL=[],AGENTS={};
 /* Roster, palettes and identity come from the identity registry
    (agent-registry.json) + directory API — never hard-coded here.
    Minting a tenant in the registry is the only roster step.
    Extracted DNA palettes live on registry agents (agent.palette);
    tenants without one use the category covers below. Every demo
    tenant gets a tour page, so there is no tour allowlist. */
 var PLATFORM="nostlink"; /* the platform tenant itself, not a roster */
 var GROUP_COVER={"Hotels & stays":["#0B2E35","#0E6B7A"],"Tours & experiences":["#0E6B7A","#14532D"],
  "Vacation rentals":["#7C2D12","#C9341B"],"Agents":["#0B2E35","#3E5458"],"Businesses":["#0B2E35","#0E6B7A"]};
 function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(ch){
   return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]})}
 function canon(u){return String(u||"").replace(/^https:\/\/(api\.|mesh\.|caller\.)?[^.]+\.duckdns\.org/,function(m,sub){return "https://"+(sub||"")+"nostlink.duckdns.org"})}
 function slugOf(c){
   /* Registry name match first (canonical slug), then the book slug
      from the directory API doors as fallback. */
   for(var s in AGENTS)if(AGENTS[s].name===c.name)return s;
   var m=((c.doors&&c.doors.chat)||"").match(/books\/([a-z0-9-]+)\.html/);
   return m?m[1]:null}
 function groupOf(c){
   var cat=((c.public_view||{}).identity||{}).category||"";
   if(slugOf(c)===PLATFORM)return"Agents";
   if(/tour|airboat|helicopter|boat/i.test(cat))return"Tours & experiences";
   if(/rental|property management|vacation home/i.test(cat))return"Vacation rentals";
   if(/hotel|resort|lodge|villa/i.test(cat+" "+c.name))return"Hotels & stays";
   return"Businesses"}
 function typeOf(c){return slugOf(c)===PLATFORM?"agents":"businesses"}
 function initials(name){return name.split(/\s+/).filter(Boolean).slice(0,2)
   .map(function(w){return w[0].toUpperCase()}).join("")}
 function cardHTML(c,i){
   var slug=slugOf(c),own=slug===PLATFORM,pv=c.public_view||{},id=pv.identity||{},
       offer=own?(id.tagline||""):((pv.offerings&&pv.offerings[0]&&pv.offerings[0].name)||""),
       group=groupOf(c),pal=(AGENTS[slug]||{}).palette||null,
       cov=pal?[pal[0],pal[1]]:(GROUP_COVER[group]||GROUP_COVER.Businesses),
       links=[];
   /* Owner rule 2026-12-30: every door link goes to the ACTUAL destination,
      never a demo stub page. Caller = canonical caller (same working href
      pattern as the main NostLink page) + company tenant so the agent
      grounds in that company's CARD. */
   /* Per-agent identity (2026-12-30): each agent has its OWN npub;
      doors call that agent, never a shared demo identity. */
   var agent=AGENTS[slug]||{};
   function callerURL(slug,name){return "https://caller.nostlink.duckdns.org/?npub="
     +encodeURIComponent(agent.npub||"")
     +"&company="+encodeURIComponent(slug)+"&name="+encodeURIComponent(name)+"&auto=1"}
   function doorURL(host,slug){return "https://"+host+".nostlink.duckdns.org/?company="
     +encodeURIComponent(slug)+"&npub="+encodeURIComponent(agent.npub||"")}
   if(own){
     links.push('<a class="door-link door-primary" href="https://nostlink.duckdns.org/">Main</a>');
     links.push('<a class="door-link" href="'+callerURL(slug,c.name)+'">Caller</a>');
     links.push('<a class="door-link" href="'+doorURL("phone",slug)+'">Phone</a>');
     links.push('<a class="door-link" href="'+doorURL("mesh",slug)+'">Mesh</a>');
   } else if(slug){
     var base="https://nostlink.duckdns.org/demo/"+slug+"/";
     links.push('<a class="door-link door-primary" href="'+base+'">Main</a>');
     links.push('<a class="door-link" href="'+base+'book.html">DNA book</a>');
     links.push('<a class="door-link" href="'+base+'tour.html">3D Tour</a>');
     links.push('<a class="door-link" href="'+callerURL(slug,c.name)+'">Caller</a>');
     links.push('<a class="door-link" href="'+doorURL("phone",slug)+'">Phone</a>');
     links.push('<a class="door-link" href="'+doorURL("mesh",slug)+'">Mesh</a>');
   }
   if(id.phone)links.push('<a class="door-link" href="tel:'+esc(id.phone.replace(/[^+\d]/g,""))+'">Call</a>');
   if(id.website)links.push('<a class="door-link" href="'+esc(canon(id.website))+'" rel="noopener">Website</a>');
   var meta=[id.location].filter(Boolean).join(" · ");
   var dots=pal?'<span class="cover-dots">'+pal.map(function(h){
     return '<i data-bg="'+h+'"></i>'}).join("")+"</span>":"";
   return '<article class="card'+(own?" card-featured":"")+'">'
     +'<div class="cover" data-a="'+cov[0]+'" data-b="'+cov[1]+'">'
     +'<span class="cover-mono" aria-hidden="true">'+esc(initials(c.name))+"</span>"
     +'<span class="cover-cat">'+esc(id.category||group)+(pal?"<br>DNA palette":"")+dots+"</span></div>"
     +'<div class="card-body"><div class="card-top"><span class="card-num">'+String(i+1).padStart(2,"0")+" · "+esc(group)+'</span>'
     +'<span class="badge'+(own?" badge-live":"")+'">'+(own?"Claimed · live":"Demo / unclaimed")+"</span></div>"
     +"<h3>"+esc(c.name)+"</h3>"
     +(meta?'<p class="card-meta">'+esc(meta)+"</p>":"")
     +(id.phone?'<p class="card-meta">'+esc(id.phone)+"</p>":"")
     +(agent.npub?'<p class="card-meta" title="'+esc(agent.npub)+'">Agent '+esc(agent.npub.slice(0,14))+"…</p>":"")
     +(offer?'<p class="card-offer">'+esc(offer)+"</p>":(id.tagline&&!own?'<p class="card-offer">'+esc(id.tagline)+"</p>":""))
     +'<div class="card-doors">'+links.join("")+"</div></div></article>";
 }
 function render(){
   var list=ALL.filter(function(c){
     if(state.type!=="all"&&typeOf(c)!==state.type)return false;
     if(state.group!=="all"&&groupOf(c)!==state.group)return false;
     if(state.q&&!(c.name+" "+JSON.stringify((c.public_view||{}).identity||{})+" "+groupOf(c))
        .toLowerCase().includes(state.q))return false;
     return true});
   if(state.sort==="az")list.sort(function(a,b){return a.name.localeCompare(b.name)});
   else if(state.sort==="claimed")list.sort(function(a,b){
     return (slugOf(b)===PLATFORM)-(slugOf(a)===PLATFORM)||a.name.localeCompare(b.name)});
   else list.sort(function(a,b){return slugOf(a)===PLATFORM?-1:slugOf(b)===PLATFORM?1:a.name.localeCompare(b.name)});
   grid.innerHTML=list.map(cardHTML).join("");
   grid.querySelectorAll(".cover").forEach(function(el){
     el.style.setProperty("--cov-a",el.dataset.a);el.style.setProperty("--cov-b",el.dataset.b)});
   grid.querySelectorAll("[data-bg]").forEach(function(el){el.style.background=el.dataset.bg});
   grid.hidden=list.length===0;empty.hidden=true;none.hidden=list.length!==0;
   if(count)count.textContent=list.length+" of "+ALL.length+" listed cards";
 }
 function buildFilters(){
   var types=[["all","Everyone"],["agents","Agents"],["businesses","Businesses"],["people","People"]];
   tabsEl.innerHTML=types.map(function(t){
     var n=t[0]==="all"?ALL.length:ALL.filter(function(c){return typeOf(c)===t[0]}).length;
     return '<button type="button" class="tab" data-type="'+t[0]+'" aria-pressed="'+(state.type===t[0])+'">'
       +t[1]+'<span class="n">'+n+"</span></button>"}).join("");
   tabsEl.querySelectorAll(".tab").forEach(function(b){b.addEventListener("click",function(){
     state.type=b.dataset.type;buildFilters();render()})});
   var groups=["all"].concat(Array.from(new Set(ALL.map(groupOf))).sort());
   chipsEl.innerHTML=groups.map(function(g){
     return '<button type="button" class="chip" data-group="'+esc(g)+'" aria-pressed="'+(state.group===g)+'">'
       +(g==="all"?"All categories":esc(g))+"</button>"}).join("");
   chipsEl.querySelectorAll(".chip").forEach(function(b){b.addEventListener("click",function(){
     state.group=b.dataset.group;buildFilters();render()})});
 }
 Promise.all([fetch("/directory-api").then(function(r){return r.json()}),
   fetch("https://nostlink.duckdns.org/static/agent-registry.json").then(function(r){return r.json()}).catch(function(){return{agents:{}}})
 ]).then(function(res){var d=res[0];AGENTS=(res[1]&&res[1].agents)||{};
   ALL=d.cards||[];buildFilters();render();
   input.addEventListener("input",function(){state.q=input.value.trim().toLowerCase();render()});
   sortEl.addEventListener("change",function(){state.sort=sortEl.value;render()});
 }).catch(function(e){empty.textContent="Directory unavailable: "+e;if(count)count.textContent=""});
})();
