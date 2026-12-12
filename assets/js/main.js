/* ==========================================================================
   Invigorating Creations LTD — v2 Temporal & Scroll-Scrubbed Motion Engine
   ========================================================================== */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1. Sticky Header, Scroll Progress, Sticky Mobile Bar & Scroll-Scrubbed Parallax */
  var header = document.querySelector('.site-header');
  var progressBar = document.querySelector('.scroll-progress__bar');
  var stickyCta = document.querySelector('.mobile-sticky-cta');
  var footer = document.querySelector('.site-footer');
  var scrubEls = document.querySelectorAll('[data-scroll-scrub]');
  var ticking = false;

  function updateOnScroll() {
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var vh = Math.max(window.innerHeight, 1);
    var docHeight = Math.max(document.documentElement.scrollHeight - vh, 1);
    var ratio = Math.min(1, Math.max(0, scrollY / docHeight));

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }
    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    if (stickyCta) {
      var footerNear = false;
      if (footer) {
        var fRect = footer.getBoundingClientRect();
        footerNear = fRect.top < vh + 40;
      }
      stickyCta.classList.toggle('is-visible', scrollY > 340 && !footerNear);
    }

    /* Scroll-Scrubbed Depth Parallax fallback (only runs if GSAP ScrollTrigger is absent) */
    if (!reducedMotion.matches && !window.ScrollTrigger && scrubEls.length > 0 && window.innerWidth > 768) {
      for (var i = 0; i < scrubEls.length; i++) {
        var el = scrubEls[i];
        var rect = el.getBoundingClientRect();
        if (rect.bottom > -120 && rect.top < vh + 120) {
          var speed = parseFloat(el.getAttribute('data-scroll-scrub') || '18');
          var centerProgress = ((rect.top + rect.height * 0.5) / vh) - 0.5;
          var yShift = (centerProgress * speed).toFixed(2);
          el.style.transform = 'translate3d(0, ' + yShift + 'px, 0)';
        }
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }, { passive: true });
  updateOnScroll();

  /* 2. Cursor-Tracking Radial Spotlight Cards (rAF throttled) */
  var spotlightCards = document.querySelectorAll('.spotlight-surface');
  if (spotlightCards.length > 0 && window.matchMedia('(pointer: fine)').matches) {
    var activeSpotCard = null;
    var spotX = 0;
    var spotY = 0;
    var spotRaf = false;

    function applySpot() {
      if (activeSpotCard) {
        activeSpotCard.style.setProperty('--mouse-x', spotX + 'px');
        activeSpotCard.style.setProperty('--mouse-y', spotY + 'px');
      }
      spotRaf = false;
    }

    spotlightCards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        activeSpotCard = card;
        spotX = Math.round(e.clientX - r.left);
        spotY = Math.round(e.clientY - r.top);
        if (!spotRaf) {
          spotRaf = true;
          window.requestAnimationFrame(applySpot);
        }
      }, { passive: true });
    });
  }

  /* 3. Mobile Navigation Drawer */
  var navToggle = document.querySelector('.nav-toggle');
  var mobileDrawer = document.querySelector('.mobile-drawer');

  function closeDrawer() {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', function () {
      var open = mobileDrawer.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) closeDrawer();
    });
  }

  /* 4. Staggered Scroll & Temporal Hero Reveal Animations */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
          if (delay > 0) {
            setTimeout(function () {
              entry.target.classList.add('is-visible');
            }, delay);
          } else {
            entry.target.classList.add('is-visible');
          }
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* 5. Temporal Rolling Number Counters */
  var counterEls = document.querySelectorAll('[data-count-to]');
  if (counterEls.length > 0) {
    function runCounter(el) {
      var target = parseFloat(el.getAttribute('data-count-to') || '0');
      var prefix = el.getAttribute('data-count-prefix') || '';
      var suffix = el.getAttribute('data-count-suffix') || '';
      var decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);
      if (reducedMotion.matches) {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
        return;
      }
      var duration = 1150;
      var start = performance.now();
      function step(now) {
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        var current = target * eased;
        el.textContent = prefix + current.toFixed(decimals) + suffix;
        if (t < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = prefix + target.toFixed(decimals) + suffix;
        }
      }
      window.requestAnimationFrame(step);
    }

    if ('IntersectionObserver' in window) {
      var countIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            countIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      counterEls.forEach(function (el) { countIO.observe(el); });
    } else {
      counterEls.forEach(runCounter);
    }
  }

  /* 6. Scroll-Spy Chapter Highlighter */
  var chapterPills = document.querySelectorAll('[data-chapter-link]');
  if (chapterPills.length > 0 && 'IntersectionObserver' in window) {
    var sections = [];
    chapterPills.forEach(function (pill) {
      var id = pill.getAttribute('data-chapter-link');
      var sec = document.getElementById(id);
      if (sec) sections.push({ id: id, el: sec, pill: pill });
    });

    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          sections.forEach(function (s) {
            s.pill.classList.toggle('is-current', s.el === entry.target);
          });
        }
      });
    }, { rootMargin: '-25% 0px -55% 0px' });

    sections.forEach(function (s) { spyObserver.observe(s.el); });
  }

  /* 7. Dual Counter-Scrolling Kinetic Ticker Ribbons */
  var ticker1 = document.getElementById('tickerTrackPrimary');
  var ticker2 = document.getElementById('tickerTrackSecondary');
  if (ticker1 && !reducedMotion.matches) {
    var drift1 = 0;
    var drift2 = 0;
    var lastScrollY = window.scrollY || 0;
    var scrollBoost = 0;
    var lastTime = performance.now();

    window.addEventListener('scroll', function () {
      var currentY = window.scrollY || 0;
      var dy = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollBoost = Math.max(-160, Math.min(160, scrollBoost + dy * 0.32));
    }, { passive: true });

    function animateTickers(now) {
      if (reducedMotion.matches) return;
      var dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      var w1 = ticker1.firstElementChild ? ticker1.firstElementChild.offsetWidth : 960;
      if (w1 < 100) w1 = 960;

      drift1 = (drift1 + dt * 30 + Math.abs(scrollBoost) * dt * 1.6) % w1;
      scrollBoost *= 0.92;

      ticker1.style.transform = 'translate3d(' + (-drift1).toFixed(2) + 'px, 0, 0)';

      if (ticker2) {
        var w2 = ticker2.firstElementChild ? ticker2.firstElementChild.offsetWidth : 960;
        if (w2 < 100) w2 = 960;
        drift2 = (drift2 + dt * 22 + Math.abs(scrollBoost) * dt * 1.25) % w2;
        ticker2.style.transform = 'translate3d(' + (-(w2 - drift2)).toFixed(2) + 'px, 0, 0)';
      }

      window.requestAnimationFrame(animateTickers);
    }
    window.requestAnimationFrame(animateTickers);
  }

  /* 8. Temporal Engineering Code & Telemetry Console */
  var codeConsole = document.querySelector('[data-code-console]');
  if (codeConsole) {
    var snippets = [
      {
        status: 'Kotlin • Android Runtime • Compute: 1.4ms',
        html:
          '<span class="tok-cmt">// OptiSpender — Shrinkflation &amp; Loyalty Unit-Price Engine</span>\n' +
          '<span class="tok-kw">fun</span> <span class="tok-fn">normalisePerKg</span>(item: GroceryItem, loyalty: Boolean): Double {\n' +
          '    <span class="tok-kw">val</span> gbp = <span class="tok-kw">if</span> (loyalty) item.cardPrice ?: item.price <span class="tok-kw">else</span> item.price\n' +
          '    <span class="tok-kw">val</span> kg = item.netGrams / <span class="tok-num">1000.0</span> <span class="tok-cmt">// Exposes 190g vs 200g traps</span>\n' +
          '    <span class="tok-kw">return</span> (gbp / kg).<span class="tok-fn">roundCurrency</span>(<span class="tok-num">2</span>)\n' +
          '}'
      },
      {
        status: 'C# • 3D Isometric Engine • Frame Budget: 60 FPS',
        html:
          '<span class="tok-cmt">// Saffronstead — Dynamic Mud-Lane Splatmap &amp; Bot Logistics</span>\n' +
          '<span class="tok-kw">public void</span> <span class="tok-fn">RecordFootstep</span>(Vector3 worldPos, <span class="tok-kw">float</span> loadWeight) {\n' +
          '    <span class="tok-kw">var</span> cell = terrainGrid.<span class="tok-fn">WorldToCell</span>(worldPos);\n' +
          '    cell.mudWear = Mathf.<span class="tok-fn">Clamp01</span>(cell.mudWear + <span class="tok-num">0.035f</span> * loadWeight);\n' +
          '    roadMesh.<span class="tok-fn">QueueDirtyChunk</span>(cell); <span class="tok-cmt">// Zero-alloc batched mesh update</span>\n' +
          '}'
      },
      {
        status: 'UK GDPR • TLS 1.3 • Third-Party Data Sale: 0%',
        html:
          '<span class="tok-cmt">// Invigorating Creations — Local-First Storage &amp; Privacy Architecture</span>\n' +
          '<span class="tok-kw">const</span> StudioSecurityPolicy = {\n' +
          '    jurisdiction: <span class="tok-str">"England &amp; Wales (UK GDPR / DPA 2018)"</span>,\n' +
          '    saffronsteadSaves: <span class="tok-str">"100% On-Device SharedPreferences (Offline Ready)"</span>,\n' +
          '    marketingEmailResale: <span class="tok-kw">false</span>, <span class="tok-cmt">// Strictly transactional auth &amp; support</span>\n' +
          '    transportSecurity: <span class="tok-str">"HTTPS / TLS 1.3 + Google Play Billing"</span>\n' +
          '};'
      }
    ];

    var cTabs = codeConsole.querySelectorAll('[data-code-tab]');
    var cPre = codeConsole.querySelector('[data-code-pre]');
    var cStatus = codeConsole.querySelector('[data-code-status]');
    var cFill = codeConsole.querySelector('[data-code-fill]');
    var cIdx = 0;
    var cPaused = false;
    var cElapsed = 0;
    var cDuration = 4800;
    var cLast = performance.now();

    function setCodeTab(idx) {
      cIdx = idx;
      cElapsed = 0;
      cTabs.forEach(function (btn, i) {
        btn.classList.toggle('is-active', i === idx);
        btn.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
      if (cPre && snippets[idx]) cPre.innerHTML = snippets[idx].html;
      if (cStatus && snippets[idx]) cStatus.textContent = snippets[idx].status;
      if (cFill) cFill.style.transform = 'scaleX(0)';
    }

    cTabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setCodeTab(parseInt(btn.getAttribute('data-code-tab') || '0', 10));
      });
    });

    codeConsole.addEventListener('pointerenter', function () { cPaused = true; });
    codeConsole.addEventListener('pointerleave', function () { cPaused = false; cLast = performance.now(); });
    codeConsole.addEventListener('focusin', function () { cPaused = true; });
    codeConsole.addEventListener('focusout', function () { cPaused = false; cLast = performance.now(); });

    setCodeTab(0);

    if (!reducedMotion.matches) {
      function tickCode(now) {
        var dt = Math.min(100, now - cLast);
        cLast = now;
        if (!cPaused) {
          cElapsed += dt;
          if (cFill) {
            cFill.style.transform = 'scaleX(' + Math.min(1, cElapsed / cDuration).toFixed(3) + ')';
          }
          if (cElapsed >= cDuration) {
            setCodeTab((cIdx + 1) % snippets.length);
          }
        }
        window.requestAnimationFrame(tickCode);
      }
      window.requestAnimationFrame(tickCode);
    }
  }

  /* 9. Interactive Widget: OptiSpender Live UK Unit-Price & Loyalty Simulator */
  document.querySelectorAll('[data-opti-sim]').forEach(function (simContainer) {
    var scenarios = {
      coffee: {
        unit: '/ 100g',
        noteOff: 'Without loyalty cards, Discounter C wins on pure unit price despite smaller shelf promos.',
        noteOn: 'Loyalty active: Supermarket B drops from £3.75 to £2.65/100g — saving 29% per kg!',
        items: [
          { store: 'Supermarket A (Standard Jar)', pack: '200g Gold Roast', regular: 6.50, loyalty: 6.50, unitMult: 0.5 },
          { store: 'Supermarket B (Loyalty Promo)', pack: '190g Shrinkflated Jar', regular: 7.12, loyalty: 5.04, loyaltyName: 'Loyalty Deal', unitMult: 1 / 1.9 },
          { store: 'Discounter C (Everyday Value)', pack: '200g Rich Roast', regular: 5.58, loyalty: 5.58, unitMult: 0.5 }
        ]
      },
      oliveoil: {
        unit: '/ Litre',
        noteOff: 'A "cheaper" £5.40 bottle is actually £10.80/L — the 750ml bottle saves £1.87/L!',
        noteOn: 'Loyalty active: The 1L Tin with loyalty card drops to £8.20/L — true best value.',
        items: [
          { store: 'Small Bottle "Low Sticker"', pack: '500ml Extra Virgin', regular: 5.40, loyalty: 5.40, unitMult: 2.0 },
          { store: 'Mid-Size Family Bottle', pack: '750ml Extra Virgin', regular: 6.70, loyalty: 6.70, unitMult: 1 / 0.75 },
          { store: '1L Tin (Loyalty Card Offer)', pack: '1000ml Extra Virgin', regular: 10.50, loyalty: 8.20, loyaltyName: 'Cardholder Price', unitMult: 1.0 }
        ]
      },
      cereal: {
        unit: '/ kg',
        noteOff: 'The 450g box looks cheap at £2.50, but costs £5.56/kg vs £4.44/kg on the 720g box.',
        noteOn: 'Loyalty active: The 630g Loyalty pack drops to £3.97/kg — beating the jumbo box!',
        items: [
          { store: 'Standard Box', pack: '450g Oat Clusters', regular: 2.50, loyalty: 2.50, unitMult: 1 / 0.45 },
          { store: 'Loyalty Promo Box', pack: '630g Oat Clusters', regular: 3.65, loyalty: 2.50, loyaltyName: 'Loyalty Price', unitMult: 1 / 0.63 },
          { store: 'Jumbo Value Box', pack: '720g Oat Clusters', regular: 3.20, loyalty: 3.20, unitMult: 1 / 0.72 }
        ]
      }
    };

    var keys = ['coffee', 'oliveoil', 'cereal'];
    var currentKey = 'coffee';
    var loyaltyActive = true;
    var userTouchedSim = false;
    var rowsBox = simContainer.querySelector('[data-sim-rows]');
    var noteBox = simContainer.querySelector('[data-sim-note]');
    var loyaltyBtn = simContainer.querySelector('[data-loyalty-btn]');
    var tabBtns = simContainer.querySelectorAll('[data-sim-tab]');

    function renderSim() {
      var sc = scenarios[currentKey];
      if (!sc || !rowsBox) return;

      tabBtns.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-sim-tab') === currentKey);
      });

      var computed = sc.items.map(function (it) {
        var price = loyaltyActive ? it.loyalty : it.regular;
        var unitPrice = price * it.unitMult;
        return {
          store: it.store,
          pack: it.pack,
          price: price,
          wasRegular: loyaltyActive && it.loyalty < it.regular ? it.regular : null,
          loyaltyName: it.loyaltyName,
          unitPrice: unitPrice
        };
      });

      var minUnit = Math.min.apply(null, computed.map(function (c) { return c.unitPrice; }));

      rowsBox.innerHTML = computed.map(function (c) {
        var isWin = Math.abs(c.unitPrice - minUnit) < 0.005;
        var shelfHtml = '£' + c.price.toFixed(2);
        if (c.wasRegular) {
          shelfHtml += ' <span style="text-decoration:line-through;color:#64748b;font-size:11.5px;">£' + c.wasRegular.toFixed(2) + '</span>';
        }
        return (
          '<div class="sim-row' + (isWin ? ' is-winner' : '') + '">' +
            '<div class="sim-store">' +
              '<span>' + c.store + '</span>' +
              '<span class="sim-pack">' + c.pack + (c.wasRegular ? ' • ' + c.loyaltyName : '') + '</span>' +
            '</div>' +
            '<div class="sim-shelf">Shelf: ' + shelfHtml + '</div>' +
            '<div class="sim-unit">' +
              '<span class="sim-unit__val">£' + c.unitPrice.toFixed(2) + ' ' + sc.unit + '</span>' +
              '<span class="sim-unit__tag">' + (isWin ? '✓ Best True Value' : 'Higher Unit Cost') + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      if (noteBox) {
        noteBox.textContent = loyaltyActive ? sc.noteOn : sc.noteOff;
      }
      if (loyaltyBtn) {
        loyaltyBtn.setAttribute('aria-pressed', loyaltyActive ? 'true' : 'false');
      }
    }

    simContainer.addEventListener('pointerdown', function () { userTouchedSim = true; }, { passive: true });
    simContainer.addEventListener('pointerenter', function () { userTouchedSim = true; }, { passive: true });

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        userTouchedSim = true;
        currentKey = btn.getAttribute('data-sim-tab');
        renderSim();
      });
    });

    if (loyaltyBtn) {
      loyaltyBtn.addEventListener('click', function () {
        userTouchedSim = true;
        loyaltyActive = !loyaltyActive;
        renderSim();
      });
    }

    renderSim();

    /* Gentle temporal auto-preview until user interacts */
    if (!reducedMotion.matches) {
      setInterval(function () {
        if (userTouchedSim) return;
        var rect = simContainer.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          var nextIdx = (keys.indexOf(currentKey) + 1) % keys.length;
          currentKey = keys[nextIdx];
          renderSim();
        }
      }, 5400);
    }
  });

  /* 10. Interactive Widget: Saffronstead 5-Era Homestead Evolution Explorer */
  var eraExplorer = document.querySelector('[data-era-explorer]');
  if (eraExplorer) {
    var basePath = eraExplorer.getAttribute('data-asset-prefix') || '';
    var eras = [
      {
        title: 'Tier 1 — Raw Wilderness & Hand-Cleared Plots',
        desc: 'Carve your first homestead out of untamed woodland. Plant organic wheat and pumpkin patches, tend your starter chicken coop, and wear real dynamic mud footsteps into the terrain as you haul baskets by hand.',
        img: basePath + 'assets/images/saffronstead-diorama.png',
        alt: 'Saffronstead Tier 1 isometric red barn surrounded by forest and starter wheat plot',
        chips: ['Dynamic Mud Paths', 'Starter Coop & Wheat', '100% Offline Ready']
      },
      {
        title: 'Tier 2 — Roadside Market Stand & Visitor Orders',
        desc: 'Open your bustling roadside market stand! Serve smart visitors arriving with multi-crop order cards, upgrade your Woven Basket and Leather Boots for faster hauling, and build daily check-in streaks.',
        img: basePath + 'assets/images/saffronstead-orders.png',
        alt: 'Saffronstead farmer near chicken pen fulfilling live wheat and egg order cards',
        chips: ['Smart Visitor AI', 'Order Cards', 'Gear Upgrades']
      },
      {
        title: 'Tier 3 — River Logistics & Building Evolution',
        desc: 'Harness riverside plots with Water Purifiers, timber bridges, and watermills. Evolve every barn, pen, and crop patch across tiered visual & productivity upgrades while unlocking Tailor avatar cosmetics.',
        img: basePath + 'assets/images/saffronstead-upgrades.png',
        alt: 'Saffronstead riverside farm plots with live building and gear upgrade panels',
        chips: ['Water Purifiers', 'Multi-Plot Expansion', 'Tailor Cosmetics']
      },
      {
        title: 'Tier 4 — Automated Farm Bots & Seasonal Events',
        desc: 'Deploy tireless autonomous farm bots to harvest, water, and ferry produce along your worn road network. Compete in Level 5+ Public Global Leaderboards via Google Play Games.',
        img: basePath + 'assets/images/saffronstead-valley.png',
        alt: 'Saffronstead thriving 3D isometric farm valley with full crop network and market',
        chips: ['Autonomous Farm Bots', 'Level 5+ Leaderboards', 'Seasonal Events']
      },
      {
        title: 'Tier 5 — Futuristic Convoy Contracts & Prestige Empire',
        desc: 'Scale into a high-tech agricultural powerhouse! Fulfil massive timed convoy contracts, Prestige your homestead for permanent multipliers, and climb the global Lifetime Coins & Prestige rankings.',
        img: basePath + 'assets/images/saffronstead-valley.png',
        alt: 'Saffronstead full-scale farm and convoy market empire',
        chips: ['Convoy Contracts', 'Prestige Multipliers', 'Play Games Achievements']
      }
    ];

    var eraBtns = eraExplorer.querySelectorAll('[data-era-idx]');
    var eraImg = eraExplorer.querySelector('[data-era-img]');
    var eraTitle = eraExplorer.querySelector('[data-era-title]');
    var eraDesc = eraExplorer.querySelector('[data-era-desc]');
    var eraChips = eraExplorer.querySelector('[data-era-chips]');
    var activeEraIdx = 0;
    var userTouchedEra = false;

    function selectEra(idx) {
      var e = eras[idx];
      if (!e) return;
      activeEraIdx = idx;
      eraBtns.forEach(function (b, i) {
        b.classList.toggle('is-active', i === idx);
        b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
      if (eraImg) {
        eraImg.src = e.img;
        eraImg.alt = e.alt;
      }
      if (eraTitle) eraTitle.textContent = e.title;
      if (eraDesc) eraDesc.textContent = e.desc;
      if (eraChips) {
        eraChips.innerHTML = e.chips.map(function (c) {
          return '<span class="chip">' + c + '</span>';
        }).join('');
      }
    }

    eraExplorer.addEventListener('pointerdown', function () { userTouchedEra = true; }, { passive: true });
    eraExplorer.addEventListener('pointerenter', function () { userTouchedEra = true; }, { passive: true });

    eraBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        userTouchedEra = true;
        var idx = parseInt(btn.getAttribute('data-era-idx') || '0', 10);
        selectEra(idx);
      });
    });

    if (!reducedMotion.matches) {
      setInterval(function () {
        if (userTouchedEra) return;
        var rect = eraExplorer.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          selectEra((activeEraIdx + 1) % eras.length);
        }
      }, 5200);
    }
  }

  /* 11. Copy-to-Clipboard Buttons */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var timer = null;
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy') || '';
      var labelEl = btn.querySelector('[data-copy-label]') || btn;
      var orig = labelEl.getAttribute('data-orig') || labelEl.textContent;
      labelEl.setAttribute('data-orig', orig);

      function done() {
        btn.classList.add('is-copied');
        labelEl.textContent = 'Copied!';
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('is-copied');
          labelEl.textContent = orig;
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(function () {
          fallbackCopy(val);
          done();
        });
      } else {
        fallbackCopy(val);
        done();
      }
    });
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(ta);
  }

  /* 12. Client-Side Contact Form Mailto Generator */
  var contactForm = document.getElementById('studioContactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('cf-name').value || '').trim();
      var email = (document.getElementById('cf-email').value || '').trim();
      var topic = (document.getElementById('cf-topic').value || 'General').trim();
      var message = (document.getElementById('cf-message').value || '').trim();
      var subject = '[' + topic + '] Contact from ' + (name || 'Website Visitor');
      var body = 'Name: ' + name + '\nEmail: ' + email + '\nApp / Topic: ' + topic + '\n\nMessage:\n' + message;
      var statusEl = document.getElementById('cf-status');
      if (statusEl) statusEl.textContent = 'Opening your email client...';
      window.location.href = 'mailto:HardenedWatchstrap10@proton.me?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  /* ========================================================================
     13. GSAP 3 + ScrollTrigger Apple-Like Scroll Choreography
     - Uses GPU-composited properties only (transform, opacity, clip-path).
     - Wrapped in gsap.matchMedia() for strict prefers-reduced-motion support.
     ======================================================================== */
  function initScrollChoreography() {
    /* Always keep sticky scrollytelling stage synced (instant swap under reduced-motion) */
    var scrollyRoot = document.querySelector('[data-scrolly]');
    if (reducedMotion.matches || !window.gsap || !window.ScrollTrigger) {
      document.querySelectorAll('.focus-pane:not([data-scrolly-step])').forEach(function (el) {
        el.classList.add('is-focus-active');
      });

      if (scrollyRoot && 'IntersectionObserver' in window) {
        var rSteps = scrollyRoot.querySelectorAll('[data-scrolly-step]');
        var rPanels = scrollyRoot.querySelectorAll('[data-scrolly-panel]');
        var setStaticStep = function (idx) {
          rSteps.forEach(function (s, i) { s.classList.toggle('is-focus-active', i === idx); });
          rPanels.forEach(function (p, i) { p.classList.toggle('is-active', i === idx); });
        };
        setStaticStep(0);
        var scrollyIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var i = parseInt(entry.target.getAttribute('data-scrolly-step') || '0', 10);
              setStaticStep(i);
            }
          });
        }, { rootMargin: '-40% 0px -40% 0px' });
        rSteps.forEach(function (s, idx) {
          scrollyIO.observe(s);
          s.addEventListener('click', function () { setStaticStep(idx); });
        });
      }
      return;
    }

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    /* Enable masked initial states only once GSAP is confirmed ready */
    document.documentElement.classList.add('js-motion');

    var mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', function () {
      /* --------------------------------------------------------------------
         A. Staggered Line-Mask Text Reveals ([data-text-reveal])
         - Tune speed: duration (0.88s) & stagger (0.08s)
         - Tune trigger: start ('top 88%')
         -------------------------------------------------------------------- */
      gsap.utils.toArray('[data-text-reveal]').forEach(function (block) {
        var lines = block.querySelectorAll('.reveal-line__inner');
        if (!lines.length) return;
        var isHero = !!block.closest('.hero');

        gsap.fromTo(
          lines,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power4.out', /* Apple-like exponential deceleration */
            delay: isHero ? 0.08 : 0,
            scrollTrigger: isHero ? undefined : {
              trigger: block,
              start: 'top 88%',
              once: true
            }
          }
        );
      });

      /* --------------------------------------------------------------------
         B. Dynamic Clip-Path Pane Reveals ([data-pane-reveal])
         - Tune trigger: start ('top 86%')
         - Tune speed: duration (0.95s)
         -------------------------------------------------------------------- */
      gsap.utils.toArray('[data-pane-reveal]').forEach(function (pane) {
        gsap.fromTo(
          pane,
          {
            opacity: 0,
            y: 28,
            clipPath: 'inset(0 0 14% 0 round 22px)'
          },
          {
            opacity: 1,
            y: 0,
            clipPath: 'inset(0 0 0% 0 round 22px)',
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: pane,
              start: 'top 86%',
              once: true
            }
          }
        );
      });

      /* --------------------------------------------------------------------
         C. Progressive Image Un-Zoom (1.15 -> 1.0) inside overflow-hidden
         - Tune scrub smoothness: scrub (0.75 = 750ms silky catch-up)
         - Tune range: start ('top 94%') to end ('center 52%')
         -------------------------------------------------------------------- */
      gsap.utils.toArray('[data-media-unzoom]').forEach(function (img) {
        gsap.fromTo(
          img,
          { scale: 1.15 },
          {
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.media-frame') || img,
              start: 'top 94%',
              end: 'center 52%',
              scrub: 0.75
            }
          }
        );
      });

      /* --------------------------------------------------------------------
         D. Sticky Scrollytelling Section (.scrolly-layout)
         - Desktop: Sticky visual stage stays pinned while steps scroll past;
           active step cross-fades & scales the matching preview panel.
         - Tune step activation zone: start ('top 58%'), end ('bottom 42%')
         -------------------------------------------------------------------- */
      if (scrollyRoot) {
        var steps = scrollyRoot.querySelectorAll('[data-scrolly-step]');
        var panels = scrollyRoot.querySelectorAll('[data-scrolly-panel]');
        var currentStepIdx = -1;

        function activateScrollyStep(idx) {
          if (idx === currentStepIdx) return;
          currentStepIdx = idx;

          steps.forEach(function (s, i) {
            s.classList.toggle('is-focus-active', i === idx);
          });

          panels.forEach(function (panel, i) {
            var active = i === idx;
            panel.classList.toggle('is-active', active);
            gsap.to(panel, {
              opacity: active ? 1 : 0,
              scale: active ? 1 : 0.95,
              y: active ? 0 : 14,
              duration: 0.52,
              ease: 'power3.out',
              overwrite: 'auto'
            });
          });
        }

        activateScrollyStep(0);

        steps.forEach(function (step, idx) {
          ScrollTrigger.create({
            trigger: step,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: function () { activateScrollyStep(idx); },
            onEnterBack: function () { activateScrollyStep(idx); }
          });

          step.addEventListener('click', function () { activateScrollyStep(idx); });
        });
      }

      /* --------------------------------------------------------------------
         E. Scroll-Linked Viewport-Center Focus Panes (.focus-pane)
         - Highlights cards passing through center of viewport (1.02 scale,
           100% opacity, subtle border glow) while dimming adjacent cards.
         - Excludes [data-scrolly-step] which has its own coupled trigger.
         -------------------------------------------------------------------- */
      gsap.utils.toArray('.focus-pane:not([data-scrolly-step])').forEach(function (pane) {
        ScrollTrigger.create({
          trigger: pane,
          start: 'top 74%',
          end: 'bottom 26%',
          toggleClass: { targets: pane, className: 'is-focus-active' }
        });
      });

      /* --------------------------------------------------------------------
         F. Scrubbed Parallax Depth Offsets ([data-scroll-scrub]) on Desktop
         - Tune depth travel via data-scroll-scrub="-24" attribute on HTML.
         -------------------------------------------------------------------- */
      if (window.innerWidth > 960) {
        gsap.utils.toArray('[data-scroll-scrub]').forEach(function (el) {
          var travel = parseFloat(el.getAttribute('data-scroll-scrub') || '-20');
          gsap.fromTo(
            el,
            { y: -travel },
            {
              y: travel,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65
              }
            }
          );
        });
      }
    });
  }

  initScrollChoreography();
})();
