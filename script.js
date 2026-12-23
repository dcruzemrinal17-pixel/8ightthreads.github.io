/* 8ightThreads storefront behaviour.
   The page is a static snapshot, so this file supplies everything the
   original app would have done: navigation, product
   quick view with sizes, cart, wishlist, search, newsletter feedback
   and order handoff to Instagram DM (there is no payment backend). */
(function () {
  'use strict';

  var INSTAGRAM_URL = 'https://www.instagram.com/8ightthreads';
  var INSTAGRAM_DM = 'https://ig.me/m/8ightthreads';

  var PRODUCTS = {
    'peace-hands-blue': {
      name: 'Peace Hands Tie-Dye Oversized Tee — Blue', price: 449, mrp: 599,
      category: 'Oversized Tees', isNew: true,
      description: 'Blue tie-dye oversized tee with orange peace-hand graphics front and back. Relaxed drop-shoulder fit, bold back print, made to move differently.'
    },
    'keep-moving-maroon': {
      name: 'Keep Moving Forward Tie-Dye Oversized Tee — Maroon', price: 449, mrp: 599,
      category: 'Oversized Tees', isNew: true,
      description: 'Maroon and pink tie-dye oversized tee. “Keep Moving Forward” chest print with a full Denim Core & Jeans back graphic.'
    },
    'infinite-possibilities-olive': {
      name: 'Infinite Possibilities Tie-Dye Oversized Tee — Olive', price: 449, mrp: 599,
      category: 'Oversized Tees', isNew: true,
      description: 'Olive and cream tie-dye oversized tee. World Wide chest mark with an Infinite Possibilities back print.'
    },
    'pro-active-swirl': {
      name: 'Pro-Active Swirl Oversized Tee — Blue & White', price: 449, mrp: 599,
      category: 'Oversized Tees', isNew: true,
      description: 'Blue and white swirl oversized tee with a graffiti chest graphic and a Pro-Active back print. Stay true to yourself.'
    },
    'rock-band-black': {
      name: 'Rock Band Tie-Dye Oversized Tee — Black', price: 449, mrp: 599,
      category: 'Oversized Tees', isNew: true,
      description: 'Black and grey tie-dye oversized tee. Rock Band — Just Vibing chest print with an oversized back graphic.'
    }
  };
  var SIZES = ['XS', 'S', 'M', 'L', 'XL'];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
  function money(n) { return '₹' + n.toLocaleString('en-IN'); }
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }

  var cart = load('8ightthreads-cart', []);
  var wishlist = load('8ightthreads-wishlist', []);
  if (!Array.isArray(cart)) cart = [];
  if (!Array.isArray(wishlist)) wishlist = [];
  cart = cart.filter(function (l) { return PRODUCTS[l.slug] && SIZES.indexOf(l.size) > -1 && l.qty > 0; });
  wishlist = wishlist.filter(function (s) { return PRODUCTS[s]; });

  function productImage(slug, view) {
    var img = document.querySelector(
      '[data-testid="product-card-' + slug + '"] img[data-product-img="' +
      slug + '-' + (view || 'front') + '"]');
    return img ? img.src : './favicon.png';
  }

  /* toast */
  var toast = document.createElement('div');
  toast.className = 'store-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }

  /* overlay / drawer / modal shells */
  var overlay = document.createElement('div');
  overlay.className = 'store-overlay';
  document.body.appendChild(overlay);

  var drawer = document.createElement('aside');
  drawer.className = 'store-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML =
    '<div class="drawer-head"><h2 id="drawer-title"></h2>' +
    '<button type="button" class="icon-close" aria-label="Close panel">×</button></div>' +
    '<div class="drawer-body"></div><div class="drawer-foot"></div>';
  document.body.appendChild(drawer);
  var drawerTitle = $('#drawer-title', drawer);
  var drawerBody = $('.drawer-body', drawer);
  var drawerFoot = $('.drawer-foot', drawer);
  drawer.setAttribute('aria-labelledby', 'drawer-title');

  var modal = document.createElement('div');
  modal.className = 'product-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  document.body.appendChild(modal);

  var lastFocus = null;
  function lockScroll(lock) { document.body.classList.toggle('drawer-open', lock); }
  function openDrawer(title) {
    lastFocus = document.activeElement;
    drawerTitle.textContent = title;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    overlay.classList.add('open');
    lockScroll(true);
    $('.icon-close', drawer).focus();
  }
  function closeAll() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('open');
    lockScroll(false);
    if (location.hash === '#cart' || location.hash === '#wishlist' ||
        location.hash === '#search' || location.hash.indexOf('#product-') === 0) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  overlay.addEventListener('click', closeAll);
  $('.icon-close', drawer).addEventListener('click', closeAll);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  /* badges */
  function addBadge(anchor) {
    if (!anchor) return null;
    var badge = document.createElement('span');
    badge.className = 'count-badge';
    badge.hidden = true;
    anchor.appendChild(badge);
    return badge;
  }
  var cartBadge = addBadge($('[data-testid="nav-cart-btn"]'));
  var wishBadge = addBadge($('[data-testid="nav-wishlist-btn"]'));
  function cartCount() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function cartTotal() { return cart.reduce(function (n, l) { return n + PRODUCTS[l.slug].price * l.qty; }, 0); }
  function refreshBadges() {
    if (cartBadge) { cartBadge.textContent = cartCount(); cartBadge.hidden = cartCount() === 0; }
    if (wishBadge) { wishBadge.textContent = wishlist.length; wishBadge.hidden = wishlist.length === 0; }
    $$('[data-testid^="wishlist-toggle-"]').forEach(function (btn) {
      var slug = btn.getAttribute('data-testid').replace('wishlist-toggle-', '');
      var active = wishlist.indexOf(slug) > -1;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('aria-label', (active ? 'Remove ' : 'Add ') + PRODUCTS[slug].name +
        (active ? ' from wishlist' : ' to wishlist'));
    });
  }

  /* cart */
  function addToCart(slug, size) {
    var line = cart.find(function (l) { return l.slug === slug && l.size === size; });
    if (line) line.qty += 1; else cart.push({ slug: slug, size: size, qty: 1 });
    save('8ightthreads-cart', cart);
    refreshBadges();
  }
  function renderCart() {
    drawerFoot.innerHTML = '';
    if (!cart.length) {
      drawerBody.innerHTML = '<div class="empty-state"><p>Your bag is empty. ' +
        'Add a signature piece and it will show up here.</p>' +
        '<button type="button" class="btn-dark" data-action="shop">Shop the collection</button></div>';
      return;
    }
    drawerBody.innerHTML = cart.map(function (line, i) {
      var p = PRODUCTS[line.slug];
      return '<div class="cart-line"><img src="' + productImage(line.slug) + '" alt="">' +
        '<div><h3>' + p.name + '</h3><p class="meta">Size ' + line.size + ' · ' + money(p.price) + '</p>' +
        '<div class="qty-row"><button type="button" data-dec="' + i + '" aria-label="Decrease quantity">−</button>' +
        '<span aria-label="Quantity">' + line.qty + '</span>' +
        '<button type="button" data-inc="' + i + '" aria-label="Increase quantity">+</button>' +
        '<button type="button" class="remove-line" data-remove="' + i + '">Remove</button></div></div>' +
        '<span class="line-price">' + money(p.price * line.qty) + '</span></div>';
    }).join('');
    var total = cartTotal();
    var savings = cart.reduce(function (n, l) { return n + (PRODUCTS[l.slug].mrp - PRODUCTS[l.slug].price) * l.qty; }, 0);
    drawerFoot.innerHTML =
      '<div class="subtotal-row"><span>Subtotal</span><span>' + money(total) + '</span></div>' +
      '<p class="drawer-note">You save ' + money(savings) + ' on this order. Shipping is confirmed in DM before payment.</p>' +
      '<button type="button" class="btn-dark" data-action="checkout">Order via Instagram DM</button>' +
      '<p class="drawer-note">We confirm availability, shipping and payment with you in DM before ' +
      'anything is charged. Your order details are copied so you can paste them straight into the chat.</p>';
    $$('[data-inc]', drawerBody).forEach(function (b) {
      b.addEventListener('click', function () { cart[+b.dataset.inc].qty += 1; save('8ightthreads-cart', cart); refreshBadges(); renderCart(); });
    });
    $$('[data-dec]', drawerBody).forEach(function (b) {
      b.addEventListener('click', function () {
        var line = cart[+b.dataset.dec];
        line.qty -= 1;
        if (line.qty < 1) cart.splice(+b.dataset.dec, 1);
        save('8ightthreads-cart', cart); refreshBadges(); renderCart();
      });
    });
    $$('[data-remove]', drawerBody).forEach(function (b) {
      b.addEventListener('click', function () {
        cart.splice(+b.dataset.remove, 1);
        save('8ightthreads-cart', cart); refreshBadges(); renderCart();
      });
    });
    $('[data-action="checkout"]', drawerFoot).addEventListener('click', checkout);
  }
  function checkout() {
    var lines = cart.map(function (l) {
      return '• ' + PRODUCTS[l.slug].name + ' — Size ' + l.size + ' × ' + l.qty +
        ' (' + money(PRODUCTS[l.slug].price * l.qty) + ')';
    });
    var message = 'Hi 8ightThreads! I would like to order:\n' + lines.join('\n') +
      '\nSubtotal: ' + money(cartTotal()) +
      '\nPlease confirm availability, shipping and payment details. Thank you!';
    function openDm() { window.open(INSTAGRAM_DM, '_blank', 'noopener'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).then(function () {
        showToast('Order copied — paste it into the Instagram DM');
        openDm();
      }, openDm);
    } else {
      openDm();
      showToast('Tell us the items and sizes in the DM and we will confirm your order');
    }
  }
  function openCart() { renderCart(); openDrawer('Your Bag'); }

  /* wishlist */
  function toggleWishlist(slug) {
    var i = wishlist.indexOf(slug);
    if (i > -1) { wishlist.splice(i, 1); showToast('Removed from wishlist'); }
    else { wishlist.push(slug); showToast('Saved to wishlist'); }
    save('8ightthreads-wishlist', wishlist);
    refreshBadges();
  }
  function renderWishlist() {
    drawerFoot.innerHTML = '';
    if (!wishlist.length) {
      drawerBody.innerHTML = '<div class="empty-state"><p>Nothing saved yet. ' +
        'Tap the heart on any piece to keep it here.</p>' +
        '<button type="button" class="btn-dark" data-action="shop">Browse signature pieces</button></div>';
      return;
    }
    drawerBody.innerHTML = wishlist.map(function (slug) {
      var p = PRODUCTS[slug];
      return '<div class="cart-line"><img src="' + productImage(slug) + '" alt="">' +
        '<div><h3>' + p.name + '</h3><p class="meta">' + p.category + ' · ' + money(p.price) + '</p>' +
        '<div class="qty-row"><button type="button" class="remove-line" data-view="' + slug + '">Choose size &amp; add</button>' +
        '<button type="button" class="remove-line" data-unwish="' + slug + '">Remove</button></div></div></div>';
    }).join('');
    $$('[data-view]', drawerBody).forEach(function (b) {
      b.addEventListener('click', function () { openProduct(b.dataset.view); });
    });
    $$('[data-unwish]', drawerBody).forEach(function (b) {
      b.addEventListener('click', function () { toggleWishlist(b.dataset.unwish); renderWishlist(); });
    });
  }
  function openWishlist() { renderWishlist(); openDrawer('Wishlist'); }

  drawerBody.addEventListener('click', function (e) {
    if (e.target.closest('[data-action="shop"]')) {
      closeAll();
      var shop = document.getElementById('shop');
      if (shop) shop.scrollIntoView({ behavior: 'smooth' });
    }
  });

  /* product modal */
  function openProduct(slug) {
    var p = PRODUCTS[slug];
    if (!p) return;
    lastFocus = document.activeElement;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="modal-card">' +
      '<button type="button" class="icon-close modal-close" aria-label="Close product view">×</button>' +
      '<div class="modal-media"><img data-modal-img src="' + productImage(slug) + '" alt="' + p.name + ', front">' +
      '<div class="view-toggle" role="group" aria-label="Product photo view">' +
      '<button type="button" data-view-btn="front" aria-pressed="true">Front</button>' +
      '<button type="button" data-view-btn="back" aria-pressed="false">Back</button></div></div>' +
      '<div class="modal-info"><p class="eyebrow">' + p.category + (p.isNew ? ' · New arrival' : '') + '</p>' +
      '<h2>' + p.name + '</h2><p class="modal-price">' + money(p.price) + ' <s style="opacity:.55;font-size:17px">' + money(p.mrp) + '</s> <span style="color:#137333;font-size:15px">25% off</span></p>' +
      '<p class="modal-desc">' + p.description + '</p>' +
      '<p class="size-label" id="size-label">Select size</p>' +
      '<div class="size-row" role="group" aria-labelledby="size-label">' +
      SIZES.map(function (s) {
        return '<button type="button" data-size="' + s + '" aria-pressed="false">' + s + '</button>';
      }).join('') + '</div>' +
      '<p class="size-error" role="alert"></p>' +
      '<div class="modal-actions"><button type="button" class="btn-dark" data-add>Add to bag</button>' +
      '<button type="button" class="btn-light" data-wish style="border-color:#000">' +
      (wishlist.indexOf(slug) > -1 ? 'Saved ♥' : 'Save to wishlist') + '</button></div>' +
      '<p class="drawer-note">Shipping is confirmed in DM before payment. Not sure about sizing? Message us on <a href="' + INSTAGRAM_URL +
      '" target="_blank" rel="noopener noreferrer">Instagram</a> and we will help you pick.</p>' +
      '</div></div>';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    overlay.classList.add('open');
    lockScroll(true);
history.replaceState(null, '', '#product-' + slug);
    $$('[data-view-btn]', modal).forEach(function (b) {
      b.addEventListener('click', function () {
        var img = $('[data-modal-img]', modal);
        img.src = productImage(slug, b.dataset.viewBtn);
        img.alt = p.name + ', ' + b.dataset.viewBtn;
        $$('[data-view-btn]', modal).forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
      });
    });
    var chosen = null;
    $$('[data-size]', modal).forEach(function (b) {
      b.addEventListener('click', function () {
        chosen = b.dataset.size;
        $$('[data-size]', modal).forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        $('.size-error', modal).textContent = '';
      });
    });
    $('[data-add]', modal).addEventListener('click', function () {
      if (!chosen) { $('.size-error', modal).textContent = 'Please choose a size first.'; return; }
      addToCart(slug, chosen);
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      showToast(p.name + ' (size ' + chosen + ') added to your bag');
      openCart();
    });
    $('[data-wish]', modal).addEventListener('click', function () {
      toggleWishlist(slug);
      this.textContent = wishlist.indexOf(slug) > -1 ? 'Saved ♥' : 'Save to wishlist';
    });
    $('.modal-close', modal).addEventListener('click', closeAll);
    $('.modal-close', modal).focus();
  }

  /* search & account */
  function openSearch() {
    drawerFoot.innerHTML = '';
    drawerBody.innerHTML =
      '<label class="size-label" for="store-search">Search pieces &amp; categories</label>' +
      '<input id="store-search" class="search-input" type="search" placeholder="Try blue, maroon or rock band" autocomplete="off">' +
      '<div id="search-results"></div>';
    openDrawer('Search');
    var input = $('#store-search', drawerBody);
    var results = $('#search-results', drawerBody);
    function render(query) {
      var q = query.trim().toLowerCase();
      var matches = Object.keys(PRODUCTS).filter(function (slug) {
        var p = PRODUCTS[slug];
        return !q || p.name.toLowerCase().indexOf(q) > -1 || p.category.toLowerCase().indexOf(q) > -1;
      });
      results.innerHTML = matches.length ? matches.map(function (slug) {
        var p = PRODUCTS[slug];
        return '<button type="button" class="search-result" data-open="' + slug + '">' +
          '<img src="' + productImage(slug) + '" alt=""><span>' + p.name +
          '<small>' + p.category + ' · ' + money(p.price) + '</small></span></button>';
      }).join('') : '<p class="drawer-note">No pieces match that yet. ' +
        'Try blue, maroon, olive or rock band — hoodies and more are coming soon.</p>';
      $$('[data-open]', results).forEach(function (b) {
        b.addEventListener('click', function () { openProduct(b.dataset.open); });
      });
    }
    input.addEventListener('input', function () { render(input.value); });
    render('');
    setTimeout(function () { input.focus(); }, 60);
  }
  function openAccount() {
    drawerFoot.innerHTML = '';
    drawerBody.innerHTML =
      '<p style="line-height:1.75;opacity:.85;margin-top:0">No account needed. Your bag and wishlist ' +
      'are saved on this device, and orders are confirmed personally over Instagram DM — ' +
      'so there is no password to remember and nothing to sign up for.</p>' +
      '<div class="panel-links">' +
      '<button type="button" class="btn-dark" data-go="cart">View your bag (' + cartCount() + ')</button>' +
      '<button type="button" class="btn-light" data-go="wishlist">View wishlist (' + wishlist.length + ')</button>' +
      '<a class="btn-light" href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener noreferrer">Follow @8ightthreads</a>' +
      '</div>';
    openDrawer('Account');
    $$('[data-go]', drawerBody).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.go === 'cart') openCart(); else openWishlist();
      });
    });
  }

  /* coming-soon categories */
  $$('[data-coming-soon]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      showToast(a.getAttribute('data-coming-soon') + ' are coming soon — oversized tees are live now');
      var shop = document.getElementById('shop');
      if (shop) shop.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* wire up existing controls */
  Object.keys(PRODUCTS).forEach(function (slug) {
    var quick = $('[data-testid="quick-add-' + slug + '"]');
    if (quick) {
      quick.type = 'button';
      quick.setAttribute('aria-label', 'Quick add ' + PRODUCTS[slug].name + ' — choose a size');
      quick.addEventListener('click', function (e) { e.preventDefault(); openProduct(slug); });
    }
    var wish = $('[data-testid="wishlist-toggle-' + slug + '"]');
    if (wish) {
      wish.type = 'button';
      wish.addEventListener('click', function (e) { e.preventDefault(); toggleWishlist(slug); });
    }
  });
  $$('a[href^="#product-"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      openProduct(a.getAttribute('href').replace('#product-', ''));
    });
  });

  var cartBtn = $('[data-testid="nav-cart-btn"]');
  if (cartBtn) cartBtn.addEventListener('click', openCart);
  var wishBtn = $('[data-testid="nav-wishlist-btn"]');
  if (wishBtn) wishBtn.addEventListener('click', function (e) { e.preventDefault(); openWishlist(); });
  var searchBtn = $('[data-testid="nav-search-btn"]');
  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  var accountBtn = $('[data-testid="nav-account-btn"]');
  if (accountBtn) accountBtn.addEventListener('click', openAccount);

  /* mobile menu */
  var toggle = $('[data-testid="nav-mobile-toggle"]');
  var mobileMenu = toggle && toggle.closest('header') &&
    toggle.closest('header').querySelector(':scope > div:nth-child(2)');
  if (toggle && mobileMenu) {
    mobileMenu.classList.add('mobile-menu');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    toggle.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('a', mobileMenu).forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* nav colour on scroll */
  var nav = $('[data-testid="site-nav"]');
  if (nav) {
    var updateNav = function () {
      var y = Math.max(window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body ? document.body.scrollTop || 0 : 0);
      nav.classList.toggle('is-scrolled', y > 60);
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
    document.addEventListener('scroll', updateNav, { passive: true, capture: true });
    window.addEventListener('load', updateNav);
  }

  /* newsletter */
  var form = $('[data-testid="newsletter"] form');
  if (form) {
    var input = $('[data-testid="newsletter-email-input"]', form);
    var msg = document.createElement('p');
    msg.className = 'newsletter-msg';
    msg.setAttribute('role', 'status');
    form.parentElement.appendChild(msg);
    if (input) { input.name = 'email'; input.autocomplete = 'email'; input.setAttribute('aria-label', 'Email address'); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (input.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = 'Please enter a valid email address.';
        msg.classList.add('error');
        input.focus();
        return;
      }
      msg.classList.remove('error');
      var list = load('8ightthreads-newsletter', []);
      if (list.indexOf(email) === -1) { list.push(email); save('8ightthreads-newsletter', list); }
      msg.textContent = 'You are on the list — welcome to 8ightThreads. ' +
        'For drop alerts right now, follow @8ightthreads on Instagram.';
      input.value = '';
      showToast('Subscribed — stay ahead of the next drop');
    });
  }

  /* footer year */
  $$('footer *').forEach(function (el) {
    if (el.children.length === 0 && /©\s*20\d\d/.test(el.textContent)) {
      el.textContent = el.textContent.replace(/©\s*20\d\d/, '© ' + new Date().getFullYear());
    }
  });

  /* Scroll-reveal: content is visible by default (CSS), JS only
     animates sections that start below the fold. No blank gaps if
     scripts are blocked or slow. */
  var revealEls = $$('.reveal:not(.in-view)').filter(function (el) {
    return el.getBoundingClientRect().top > window.innerHeight * 0.92;
  });
  if ('IntersectionObserver' in window && revealEls.length) {
    revealEls.forEach(function (el) { el.classList.add('reveal-pending'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          entry.target.classList.remove('reveal-pending');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      revealEls.forEach(function (el) {
        el.classList.add('in-view');
        el.classList.remove('reveal-pending');
      });
    }, 3500);
  }


  refreshBadges();

  /* deep links */
  function handleHash() {
    var hash = location.hash;
    if (hash === '#cart') openCart();
    else if (hash === '#wishlist') openWishlist();
    else if (hash === '#search') openSearch();
    else if (hash.indexOf('#product-') === 0) openProduct(hash.replace('#product-', ''));
  }
  window.addEventListener('hashchange', handleHash);
  handleHash();
})();
