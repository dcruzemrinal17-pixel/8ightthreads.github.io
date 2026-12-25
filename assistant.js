/* 8ightThreads FAQ assistant — static, no backend */
(function () {
  var WA = "https://wa.me/919123981968?text=" + encodeURIComponent("Hi 8ightThreads! I have a question.");
  var IG = "https://www.instagram.com/8ightthreads/";
  var KB = [
    { k: ["price","cost","how much","rate","449","599","discount","offer","sale"],
      a: "Every Season 08 oversized tee is ₹449 right now — launch price, 25% off the ₹599 MRP. 🖤" },
    { k: ["size","sizes","fit","fitting","xs","xl","large","medium","small","oversized fit"],
      a: "Sizes XS–XL. The cut is oversized: take your usual size for the relaxed fit, or size down for a regular fit. Unsure? Tell us your height on WhatsApp and we'll recommend one." },
    { k: ["colour","color","colours","colors","which tee","designs","collection","tees","products","available","stock"],
      a: "Five tie-dye tees are live: Peace Hands (blue), Keep Moving Forward (maroon), Infinite Possibilities (olive), Pro-Active Swirl (blue & white) and Rock Band (black) — all ₹449, front & back prints. Scroll to Shop the Drop to see them." },
    { k: ["order","buy","purchase","checkout","how to get","book"],
      a: "Easy: tap the green WhatsApp button (or DM us on Instagram), tell us the tee + your size, and we confirm availability, shipping and payment personally. No advance stress. 💬" },
    { k: ["delivery","shipping","ship","deliver","dispatch","courier","days","reach"],
      a: "Shipping is calculated and confirmed with you on WhatsApp/DM before payment, with a delivery estimate for your address. Share your city/pincode there for the exact quote." },
    { k: ["pay","payment","upi","cod","cash","card","advance"],
      a: "Payment details are confirmed on WhatsApp/Instagram DM once availability and shipping are agreed — nothing is charged on this website." },
    { k: ["return","exchange","refund","wrong size","damage","damaged"],
      a: "Message us on WhatsApp with your order details as soon as something's wrong — wrong size, damage or our mistake — and we'll confirm the exchange/return steps before you send anything back." },
    { k: ["hoodie","hoodies","sweatpants","jacket","jackets","accessories","coming soon","new drop","next drop"],
      a: "Hoodies, sweatpants, jackets and accessories are coming soon. 🔒 New arrivals land every Thursday during Season 08 — follow @8ightthreads so you don't miss the drop." },
    { k: ["where","location","kolkata","store","shop address","offline"],
      a: "8ightThreads is a Kolkata streetwear label, online-first at 8ightthreads.in. Orders and support happen over WhatsApp and Instagram DM." },
    { k: ["contact","whatsapp","number","phone","call","talk","human","support","help"],
      a: "You can reach a human on WhatsApp Business: +91 91239 81968, or DM @8ightthreads on Instagram. Tap the green button below-right to chat now." },
    { k: ["hi","hello","hey","yo","namaste"],
      a: "Hey! 👋 Welcome to 8ightThreads. Season 08 oversized tees are live at ₹449. Ask me about price, sizes, colours or ordering — or tap a button below." },
    { k: ["thank","thanks","great","nice","cool","awesome"],
      a: "Anytime! 🖤 If you're picking a tee, the maroon Keep Moving Forward and blue Peace Hands are the ones people ask about most." }
  ];
  var QUICK = ["Price?", "Sizes?", "Colours?", "How to order?", "Delivery?", "Coming soon?"];

  function answer(q) {
    var s = " " + q.toLowerCase() + " ", best = null, score = 0;
    KB.forEach(function (e) {
      var sc = 0;
      e.k.forEach(function (k) { if (s.indexOf(k) !== -1) sc += k.length; });
      if (sc > score) { score = sc; best = e; }
    });
    if (best) return best.a;
    return "I don't have that one yet — a human will. Chat on WhatsApp (+91 91239 81968) or DM @8ightthreads and we'll sort it personally. 🖤";
  }

  var root = document.createElement("div");
  root.className = "faq-assistant";
  root.innerHTML =
    '<button class="faq-toggle" aria-expanded="false" aria-label="Ask 8ightThreads assistant">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
      '<span>Ask us</span></button>' +
    '<div class="faq-panel" hidden role="dialog" aria-label="8ightThreads assistant">' +
      '<div class="faq-head"><div><strong>8ightThreads Assistant</strong><small>Price · sizes · ordering — instant answers</small></div>' +
      '<button class="faq-close" aria-label="Close assistant">×</button></div>' +
      '<div class="faq-msgs" aria-live="polite"></div>' +
      '<div class="faq-quick"></div>' +
      '<form class="faq-form"><input type="text" placeholder="Ask about price, sizes, delivery…" aria-label="Your question" autocomplete="off">' +
      '<button type="submit" aria-label="Send">➤</button></form>' +
      '<div class="faq-foot"><a href="' + WA + '" target="_blank" rel="noopener noreferrer">WhatsApp a human</a> · <a href="' + IG + '" target="_blank" rel="noopener noreferrer">@8ightthreads</a></div>' +
    '</div>';
  document.body.appendChild(root);

  var toggle = root.querySelector(".faq-toggle"),
      panel = root.querySelector(".faq-panel"),
      msgs = root.querySelector(".faq-msgs"),
      quick = root.querySelector(".faq-quick"),
      form = root.querySelector(".faq-form"),
      input = form.querySelector("input"),
      greeted = false;

  function add(text, who) {
    var d = document.createElement("div");
    d.className = "faq-msg faq-" + who;
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function ask(q) {
    add(q, "user");
    setTimeout(function () { add(answer(q), "bot"); }, 350);
  }
  QUICK.forEach(function (q) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = q;
    b.addEventListener("click", function () { ask(q); });
    quick.appendChild(b);
  });
  function openPanel(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open && !greeted) {
      greeted = true;
      add("Hey! 👋 I'm the 8ightThreads assistant. Season 08 tees are ₹449 (was ₹599). What do you want to know?", "bot");
    }
    if (open) input.focus();
  }
  toggle.addEventListener("click", function () { openPanel(panel.hidden); });
  root.querySelector(".faq-close").addEventListener("click", function () { openPanel(false); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    input.value = "";
    ask(q);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) openPanel(false);
  });
})();
