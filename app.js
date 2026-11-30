(() => {
  "use strict";
  const games = window.OMEGABLOX_GAMES || [];
  const $ = (id) => document.getElementById(id);
  const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  let favorites = read("omegablox_favorites", []);
  let recent = read("omegablox_recent", []);
  let displayName = read("omegablox_name", "Player");
  let activeCategory = "All";
  let currentGame = null;
  let toastTimer;

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const number = n => n >= 1000 ? (n/1000).toFixed(1).replace(".0","")+"K" : String(n);
  const getGame = id => games.find(g => g.id === id);
  const toast = message => { const el=$("toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2300); };
  const gameCard = game => `
    <article class="game-card" data-open="${game.id}" tabindex="0" role="button" aria-label="View ${escapeHTML(game.title)}">
      <div class="game-thumb-wrap">
        <img class="game-thumb" src="${escapeHTML(game.image)}" alt="${escapeHTML(game.title)} thumbnail" loading="lazy" onerror="this.src='https://placehold.co/640x400/e9edff/5368c9?text=OmegaBlox+Game'">
        <span class="game-category">${escapeHTML(game.category)}</span>
        <button class="favorite-button ${favorites.includes(game.id)?"saved":""}" data-favorite="${game.id}" aria-label="${favorites.includes(game.id)?"Remove from":"Add to"} favorites" title="Favorite">${favorites.includes(game.id)?"♥":"♡"}</button>
        <div class="game-hover"></div>
      </div>
      <div class="game-title">${escapeHTML(game.title)}</div>
      <div class="game-meta"><span class="game-creator">${escapeHTML(game.creator)}</span><span class="game-players"><i class="online-dot"></i>${number(game.players)} playing</span></div>
    </article>`;
  const render = (target, list) => { $(target).innerHTML = list.map(gameCard).join(""); };
  const showPage = page => {
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
    const pageEl = $(`${page}Page`) || $("homePage");
    pageEl.classList.add("active");
    document.querySelectorAll(".nav-link[data-page]").forEach(a=>a.classList.toggle("active",a.dataset.page===page));
    $("sidebar").classList.remove("open");
    window.scrollTo({top:0,behavior:"smooth"});
    if(page==="favorites") renderFavorites();
    if(page==="recent") renderRecent();
  };
  const renderHome = () => {
    render("popularGrid", [...games].sort((a,b)=>b.players-a.players).slice(0,4));
    if(recent.length){ $("continueSection").hidden=false; render("continueGrid",recent.map(getGame).filter(Boolean).slice(0,4)); }
    else $("continueSection").hidden=true;
  };
  const renderFavorites = () => { const list=favorites.map(getGame).filter(Boolean); render("favoritesGrid",list); $("favoritesEmpty").hidden=list.length>0; };
  const renderRecent = () => { const list=recent.map(getGame).filter(Boolean); render("recentGrid",list); $("recentEmpty").hidden=list.length>0; };
  const applyCatalog = () => {
    const q=$("catalogSearch").value.trim().toLowerCase();
    let list=games.filter(g=>(activeCategory==="All"||g.category===activeCategory) && (!q||`${g.title} ${g.category} ${g.creator} ${g.description}`.toLowerCase().includes(q)));
    const sort=$("sortSelect").value;
    if(sort==="name") list.sort((a,b)=>a.title.localeCompare(b.title));
    if(sort==="newest") list.sort((a,b)=>a.created-b.created);
    if(sort==="popular") list.sort((a,b)=>b.players-a.players);
    render("catalogGrid",list);
    $("resultsCount").textContent=`${list.length} experience${list.length===1?"":"s"}`;
    $("emptyState").hidden=list.length>0;
  };
  const openDetail = id => {
    const game=getGame(id); if(!game)return; currentGame=game;
    $("detailContent").innerHTML=`
      <div class="detail-hero"><img src="${escapeHTML(game.image)}" alt=""><div class="detail-hero-title"><span class="pill pill-light">${escapeHTML(game.category.toUpperCase())}</span><h1>${escapeHTML(game.title)}</h1></div></div>
      <div class="detail-layout"><div class="detail-main"><h2>About this experience</h2><p>${escapeHTML(game.description)}</p><h2>Created by</h2><p>${escapeHTML(game.creator)}</p><h2>About OmegaBlox demos</h2><p>This is a sample catalog entry used to demonstrate game discovery and launch navigation. A full game can be connected to this page in a later development stage.</p></div>
      <aside class="detail-side"><button class="primary-button" id="detailPlay">▶ &nbsp; Play</button><button class="secondary-button" id="detailFavorite" style="width:100%">${favorites.includes(id)?"♥ Saved to favorites":"♡ Add to favorites"}</button><div class="detail-stats"><span>Players</span><strong>${number(game.players)}</strong></div><div class="detail-stats"><span>Likes</span><strong>${game.likes}%</strong></div><div class="detail-stats"><span>Genre</span><strong>${escapeHTML(game.category)}</strong></div></aside></div>`;
    showPage("detail");
    $("detailPlay").addEventListener("click",()=>launchGame(id));
    $("detailFavorite").addEventListener("click",()=>{toggleFavorite(id);$("detailFavorite").textContent=favorites.includes(id)?"♥ Saved to favorites":"♡ Add to favorites";});
  };
  const launchGame = id => {
    const game=getGame(id); if(!game)return; currentGame=game;
    recent=[id,...recent.filter(x=>x!==id)].slice(0,12); write("omegablox_recent",recent);
    $("playTitle").textContent=game.title;
    $("playDescription").textContent=game.description;
    $("scenePlayer").style.left="48%";
    showPage("play"); renderHome();
  };
  const toggleFavorite = id => {
    favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
    write("omegablox_favorites",favorites);
    renderHome(); applyCatalog(); renderFavorites(); renderRecent();
    toast(favorites.includes(id)?"Added to favorites":"Removed from favorites");
  };
  const navigateCatalog = () => { showPage("catalog"); applyCatalog(); };
  document.addEventListener("click",e=>{
    const fav=e.target.closest("[data-favorite]");
    if(fav){e.stopPropagation();toggleFavorite(fav.dataset.favorite);return;}
    const card=e.target.closest("[data-open]");
    if(card){openDetail(card.dataset.open);return;}
    const nav=e.target.closest("[data-page]");
    if(nav){e.preventDefault();const page=nav.dataset.page;if(page==="discover"||page==="catalog"){navigateCatalog();return;}showPage(page);return;}
    const go=e.target.closest("[data-go]");
    if(go){navigateCatalog();return;}
    const coming=e.target.closest("[data-coming]");
    if(coming){e.preventDefault();toast(`${coming.dataset.coming} is planned for a later stage.`);}
  });
  document.addEventListener("keydown",e=>{
    if((e.key==="Enter"||e.key===" ") && e.target.matches(".game-card")){e.preventDefault();openDetail(e.target.dataset.open);}
    if(e.key==="/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("globalSearch").focus();}
  });
  document.querySelectorAll("[data-category]").forEach(btn=>btn.addEventListener("click",()=>{
    activeCategory=btn.dataset.category;
    document.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("selected",b===btn));
    applyCatalog();
  }));
  $("catalogSearch").addEventListener("input",applyCatalog);
  $("sortSelect").addEventListener("change",applyCatalog);
  $("globalSearch").addEventListener("input",()=>{ $("catalogSearch").value=$("globalSearch").value; activeCategory="All";document.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("selected",b.dataset.category==="All"));navigateCatalog(); });
  $("exploreFeatured").addEventListener("click",navigateCatalog);
  $("discoverButton").addEventListener("click",navigateCatalog);
  $("backFromDetail").addEventListener("click",navigateCatalog);
  $("backFromPlay").addEventListener("click",()=>currentGame?openDetail(currentGame.id):navigateCatalog());
  $("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
  $("creatorInfo").addEventListener("click",()=>toast("OmegaBlox Studio is planned for Stage 4."));
  $("notificationsButton").addEventListener("click",()=>toast("You're all caught up!"));
  $("profileButton").addEventListener("click",()=>{showPage("settings");$("displayNameInput").value=displayName;});
  $("settingsLink").addEventListener("click",e=>{e.preventDefault();showPage("settings");$("displayNameInput").value=displayName;});
  $("saveProfile").addEventListener("click",()=>{displayName=$("displayNameInput").value.trim().slice(0,18)||"Player";write("omegablox_name",displayName);$("profileButton").querySelector(".profile-name").textContent=displayName;$("avatarName");$("settingsStatus").textContent="Display name saved on this device.";});
  $("clearLocalData").addEventListener("click",()=>{if(confirm("Clear OmegaBlox favorites, recent games, and display name from this browser?")){["omegablox_favorites","omegablox_recent","omegablox_name"].forEach(k=>localStorage.removeItem(k));favorites=[];recent=[];displayName="Player";$("profileButton").querySelector(".profile-name").textContent=displayName;renderHome();renderFavorites();renderRecent();$("settingsStatus").textContent="Local OmegaBlox data cleared.";toast("Local data cleared.");}});
  $("clearFilters").addEventListener("click",()=>{$("catalogSearch").value="";$("globalSearch").value="";activeCategory="All";document.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("selected",b.dataset.category==="All"));applyCatalog();});
  $("restartDemo").addEventListener("click",()=>{$("scenePlayer").style.left="48%";toast("Demo restarted.");});
  $("scenePlayer").dataset.x="48";
  document.addEventListener("keydown",e=>{
    if(!$("playPage").classList.contains("active"))return;
    if(["ArrowLeft","ArrowRight","a","d","A","D"].includes(e.key)){
      e.preventDefault();let x=Number($("scenePlayer").dataset.x||48);x+=["ArrowLeft","a","A"].includes(e.key)?-3:3;x=Math.max(4,Math.min(92,x));$("scenePlayer").dataset.x=String(x);$("scenePlayer").style.left=x+"%";
    }
  });
  $("coinBalance").textContent="1,250";
  $("profileButton").querySelector(".profile-name").textContent=displayName;
  renderHome();applyCatalog();renderFavorites();renderRecent();
  const hash=location.hash.replace("#","");
  if(["catalog","discover","favorites","recent","settings"].includes(hash))showPage(hash==="discover"?"catalog":hash);
})();