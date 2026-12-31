/* NostLink canonical doors dropdown — same on every NostLink surface */
(function(){
  if(document.querySelector('.nl-menu'))return;
  var B='https://nostlink.duckdns.org/brand/';
  var doors=[
    ['NostLink','https://nostlink.duckdns.org/','Home'],
    ['NostLink Directory','https://directory.nostlink.duckdns.org/','Discovery'],
    ['NostLink Mesh','https://mesh.nostlink.duckdns.org/','Call by npub'],
    ['NostLink Phone','https://phone.nostlink.duckdns.org/','Agent identity'],
    ['NostLink Caller','https://caller.nostlink.duckdns.org/?npub=npub1c3pm7warxh556ljg8lxvylj3gn3lgeransv3w8vk6vwkmp5lcchqczgar9&name=NostLink&auto=1','QR / WebRTC'],
    ['NostLink Relay','https://relay.nostlink.duckdns.org/','Our relay'],
    ['NostLink Dashboard','https://dashboard.nostlink.duckdns.org/','Operations'],
    ['NostLink SID','https://sid.nostlink.duckdns.org/','Identity']
  ];
  var wrap=document.createElement('span');wrap.className='nl-menu';
  wrap.innerHTML='<button type="button" aria-haspopup="true" aria-expanded="false">NostLink ▾</button><span class="nl-menu" role="menu">'+
    doors.map(function(d){return '<a role="menuitem" href="'+d[1]+'"><img src="'+B+'logo-mark.svg" alt=""><span>'+d[0]+'<small>'+d[2]+'</small></span></a>'}).join('')+'</span>';
  var nav=document.querySelector('header nav, nav');
  if(nav){nav.appendChild(wrap);}else{
    wrap.style.cssText='position:fixed;top:12px;right:12px;z-index:9999';document.body.appendChild(wrap);
  }
  var btn=wrap.querySelector('button');
  btn.addEventListener('click',function(e){e.stopPropagation();var o=wrap.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
  document.addEventListener('click',function(){wrap.classList.remove('open')});
})();
