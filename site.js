(function(){
  try{
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var heroImg = document.querySelector('.windshield img');
    if(reduceMotion || !heroImg){ return; }

    var GRID = 6;
    var STAGGER = 70;
    var TILE_DURATION = 600;

    var overlay = document.createElement('div');
    overlay.id = 'introOverlay';

    var stage = document.createElement('div');
    stage.className = 'intro-stage';
    var ring = document.createElement('div');
    ring.className = 'intro-ring';
    ring.setAttribute('aria-hidden', 'true');
    var puzzle = document.createElement('div');
    puzzle.className = 'intro-puzzle';
    stage.appendChild(ring);
    stage.appendChild(puzzle);

    var label = document.createElement('div');
    label.className = 'intro-label';
    label.setAttribute('data-en', 'Assembling the journey…');
    label.textContent = 'Assemblage du parcours…';

    overlay.appendChild(stage);
    overlay.appendChild(label);
    document.body.appendChild(overlay);
    document.documentElement.style.overflow = 'hidden';

    var imgSrc = heroImg.currentSrc || heroImg.src;

    var homes = [];
    for(var r = 0; r < GRID; r++){
      for(var c = 0; c < GRID; c++){ homes.push({r: r, c: c}); }
    }

    function shuffle(arr){
      for(var i = arr.length - 1; i > 0; i--){
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    }

    var scrambled = shuffle(homes.slice());
    var solveOrder = shuffle(homes.map(function(_, i){ return i; }));

    var tiles = [];
    for(var i = 0; i < homes.length; i++){
      var home = homes[i];
      var start = scrambled[i];
      var tile = document.createElement('div');
      tile.className = 'intro-tile';
      tile.style.backgroundImage = 'url(' + imgSrc + ')';
      tile.style.backgroundSize = (GRID * 100) + '% ' + (GRID * 100) + '%';
      tile.style.backgroundPosition = (home.c * 100 / (GRID - 1)) + '% ' + (home.r * 100 / (GRID - 1)) + '%';
      tile.style.transform = 'translate(' + ((start.c - home.c) * 100) + '%,' + ((start.r - home.r) * 100) + '%)';
      var solvePosition = solveOrder.indexOf(i);
      tile.style.transitionDelay = (solvePosition * STAGGER) + 'ms';
      puzzle.appendChild(tile);
      tiles.push(tile);
    }

    var done = false;
    function finishIntro(){
      if(done){ return; }
      done = true;
      overlay.classList.add('intro-hide');
      document.documentElement.style.overflow = '';
      setTimeout(function(){
        if(overlay.parentNode){ overlay.parentNode.removeChild(overlay); }
      }, 650);
    }

    var totalDuration = (tiles.length - 1) * STAGGER + TILE_DURATION + 500;
    var safety = setTimeout(finishIntro, totalDuration + 3000);

    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        tiles.forEach(function(tile){ tile.style.transform = 'translate(0,0)'; });
        setTimeout(function(){
          clearTimeout(safety);
          finishIntro();
        }, totalDuration);
      });
    });
  } catch(err){
    document.documentElement.style.overflow = '';
    var stuck = document.getElementById('introOverlay');
    if(stuck && stuck.parentNode){ stuck.parentNode.removeChild(stuck); }
  }
})();

(function(){
  var stops = Array.prototype.slice.call(document.querySelectorAll('.stop'));
  var busWrap = document.getElementById('busWrap');
  var stopsRow = document.getElementById('stopsRow');
  var routeTrack = document.querySelector('.route-track');
  var hasIO = 'IntersectionObserver' in window;

  function positionBus(){
    if(!busWrap || !stopsRow || !routeTrack){ return; }
    var activeStop = null;
    for(var i = 0; i < stops.length; i++){
      if(stops[i].getAttribute('aria-current') === 'page'){
        activeStop = stops[i];
        break;
      }
    }
    if(!activeStop){ return; }
    var stopRect = activeStop.getBoundingClientRect();
    var trackRect = routeTrack.getBoundingClientRect();
    if(stopRect.left < trackRect.left){ routeTrack.scrollLeft -= trackRect.left - stopRect.left; }
    else if(stopRect.right > trackRect.right){ routeTrack.scrollLeft += stopRect.right - trackRect.right; }
    var dot = activeStop.querySelector('.dot');
    if(!dot){ return; }
    trackRect = routeTrack.getBoundingClientRect();
    var dotRect = dot.getBoundingClientRect();
    var left = dotRect.left - trackRect.left + dotRect.width / 2 - busWrap.offsetWidth / 2;
    busWrap.style.transform = 'translateX(' + Math.max(0, left).toFixed(2) + 'px)';
  }

  window.addEventListener('load', positionBus);
  window.addEventListener('resize', positionBus);
  window.addEventListener('pageshow', positionBus);
  setTimeout(positionBus, 0);

  var fadeEls = document.querySelectorAll('.panel, .assoc-card, .project-card');
  fadeEls.forEach(function(el){ el.classList.add('reveal'); });

  function revealMeters(root){
    var meters = root.querySelectorAll('.lang-meter i[data-width]');
    meters.forEach(function(m){ m.style.width = m.dataset.width + '%'; });
  }

  if(hasIO){
    var fadeObs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          revealMeters(entry.target);
          fadeObs.unobserve(entry.target);
        }
      });
    }, {threshold:0.15});
    fadeEls.forEach(function(el){ fadeObs.observe(el); });
  } else {
    fadeEls.forEach(function(el){ el.classList.add('in'); });
    revealMeters(document);
  }

  var canTilt = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if(canTilt){
    var tiltEls = document.querySelectorAll('.project-card, .assoc-card');
    tiltEls.forEach(function(el){
      el.addEventListener('mousemove', function(e){
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transition = 'none';
        el.style.transform = 'perspective(700px) rotateX(' + (py * -10).toFixed(2) + 'deg) rotateY(' + (px * 12).toFixed(2) + 'deg) translateY(-4px)';
      });
      el.addEventListener('mouseleave', function(){
        el.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)';
        el.style.transform = '';
      });
    });
  }
})();

(function(){
  var langBtns = Array.prototype.slice.call(document.querySelectorAll('.lang-btn'));
  var i18nEls = Array.prototype.slice.call(document.querySelectorAll('[data-en]'));
  if(!langBtns.length || !i18nEls.length){ return; }

  var originals = i18nEls.map(function(el){ return el.textContent; });

  function applyLang(lang){
    i18nEls.forEach(function(el, i){
      el.textContent = lang === 'en' ? el.getAttribute('data-en') : originals[i];
    });
    document.documentElement.lang = lang;
    langBtns.forEach(function(btn){
      var isActive = btn.dataset.lang === lang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    try{ localStorage.setItem('portfolioLang', lang); }catch(e){}
  }

  langBtns.forEach(function(btn){
    btn.addEventListener('click', function(){ applyLang(btn.dataset.lang); });
  });

  var saved = null;
  try{ saved = localStorage.getItem('portfolioLang'); }catch(e){}
  if(saved === 'en'){ applyLang('en'); }
})();

(function(){
  var toggle = document.getElementById('routeToggle');
  var menu = document.getElementById('routeMenu');
  if(!toggle || !menu){ return; }

  function closeMenu(){
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
  function openMenu(){
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
  }

  toggle.addEventListener('click', function(e){
    e.stopPropagation();
    if(menu.hidden){ openMenu(); } else { closeMenu(); }
  });

  menu.addEventListener('click', function(e){
    if(e.target.closest('a')){ closeMenu(); }
  });

  document.addEventListener('click', function(e){
    if(!menu.hidden && !menu.contains(e.target) && e.target !== toggle){ closeMenu(); }
  });

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && !menu.hidden){ closeMenu(); toggle.focus(); }
  });
})();

(function(){
  try{
    var canHover = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var busSource = document.getElementById('busIcon');
    if(!canHover || reduceMotion || !busSource){ return; }

    var follower = document.createElement('div');
    follower.id = 'cursorFollower';
    follower.setAttribute('aria-hidden', 'true');
    var busClone = busSource.cloneNode(true);
    busClone.removeAttribute('id');
    follower.appendChild(busClone);
    document.body.appendChild(follower);
    document.body.classList.add('custom-cursor-active');

    var mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    var curX = mouseX, curY = mouseY;
    var lastPuff = 0;
    var shown = false;

    function spawnPuff(x, y){
      var puff = document.createElement('div');
      puff.className = 'cursor-puff';
      puff.style.left = x + 'px';
      puff.style.top = (y + 8) + 'px';
      document.body.appendChild(puff);
      setTimeout(function(){ if(puff.parentNode){ puff.parentNode.removeChild(puff); } }, 720);
    }

    document.addEventListener('mousemove', function(e){
      mouseX = e.clientX; mouseY = e.clientY;
      if(!shown){ shown = true; follower.style.opacity = '1'; }
      var now = performance.now();
      if(now - lastPuff > 90){
        lastPuff = now;
        spawnPuff(mouseX, mouseY);
      }
    }, {passive:true});

    document.addEventListener('mouseleave', function(){ follower.style.opacity = '0'; });
    document.addEventListener('mouseenter', function(){ if(shown){ follower.style.opacity = '1'; } });

    var hoverSelector = 'a, button, .tag, .project-card, .assoc-card';
    document.addEventListener('mouseover', function(e){
      if(e.target.closest(hoverSelector)){ follower.classList.add('hovering'); }
    });
    document.addEventListener('mouseout', function(e){
      if(e.target.closest(hoverSelector)){ follower.classList.remove('hovering'); }
    });

    function loop(){
      var dx = mouseX - curX;
      var dy = mouseY - curY;
      curX += dx * 0.16;
      curY += dy * 0.16;
      var tilt = Math.max(-18, Math.min(18, dx * 0.5));
      follower.style.transform = 'translate(' + curX.toFixed(1) + 'px,' + curY.toFixed(1) + 'px) translate(-50%,-50%) rotate(' + tilt.toFixed(1) + 'deg)';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  } catch(err){}
})();
