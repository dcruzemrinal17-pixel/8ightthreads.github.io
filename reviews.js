/* 8ightThreads customer reviews carousel.
   Renders with textContent (no HTML injection), pauses on hover,
   focus, touch and for reduced-motion visitors, and exposes proper
   button/dot controls. */
(function () {
  'use strict';

  var REVIEWS = [
    { name: 'Arjun Sharma', location: 'Mumbai, Maharashtra', rating: 5, avatar: 'AS',
      review: 'Absolutely love the quality! The oversized tees fit perfectly and the fabric is so comfortable. Best streetwear brand in India!' },
    { name: 'Priya Verma', location: 'Delhi, Delhi', rating: 5, avatar: 'PV',
      review: 'The tie-dye oversized tee is insanely good. The colours pop and the fit is perfect. Will definitely order again!' },
    { name: 'Rahul Patel', location: 'Bangalore, Karnataka', rating: 5, avatar: 'RP',
      review: 'Great quality, fast delivery, and amazing customer service. 8ightThreads is my go-to for streetwear now.' },
    { name: 'Anjali Singh', location: 'Pune, Maharashtra', rating: 5, avatar: 'AS',
      review: 'The oversized tee is so comfortable! Been wearing it every day. Love the back print. Highly recommend!' },
    { name: 'Vivek Kumar', location: 'Hyderabad, Telangana', rating: 5, avatar: 'VK',
      review: 'Finally found a brand that understands Indian style. The quality is premium and prices are fair. Keep it up!' },
    { name: 'Neha Gupta', location: 'Jaipur, Rajasthan', rating: 5, avatar: 'NG',
      review: 'Ordered the Rock Band tee and I am obsessed! The fit is perfect and it looks so good. Worth every penny.' },
    { name: 'Aditya Reddy', location: 'Kolkata, West Bengal', rating: 5, avatar: 'AR',
      review: '8ightThreads is setting new standards for Indian streetwear. The tie-dye tees are fire!' },
    { name: 'Simran Kaur', location: 'Chandigarh, Punjab', rating: 5, avatar: 'SK',
      review: 'Amazing quality and designs! Wearing my 8ightThreads gear everywhere. Everyone asks where I got it from!' }
  ];

  var container = document.querySelector('[data-reviews-container]');
  if (!container) return;
  var section = container.closest('.reviews-section') || container.parentElement;
  var prevBtn = section.querySelector('[data-review-prev]');
  var nextBtn = section.querySelector('[data-review-next]');
  var dotsBox = section.querySelector('[data-review-dots]');
  var index = 0;
  var timer = null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function render() {
    var r = REVIEWS[index];
    var card = el('article', 'review-card');
    var stars = el('div', 'review-stars', '★'.repeat(r.rating));
    stars.setAttribute('aria-label', r.rating + ' out of 5 stars');
    card.appendChild(stars);
    card.appendChild(el('blockquote', 'review-text', '“' + r.review + '”'));
    var person = el('div', 'review-person');
    var avatar = el('span', 'review-avatar', r.avatar);
    avatar.setAttribute('aria-hidden', 'true');
    person.appendChild(avatar);
    var who = el('div');
    who.appendChild(el('div', 'review-name', r.name));
    who.appendChild(el('div', 'review-location', r.location));
    person.appendChild(who);
    card.appendChild(person);
    container.replaceChildren(card);
    if (dotsBox) {
      Array.from(dotsBox.children).forEach(function (dot, i) {
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
    }
  }

  function go(next) {
    index = (next + REVIEWS.length) % REVIEWS.length;
    render();
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop();
    if (!reduced) timer = setInterval(function () { go(index + 1); }, 5000);
  }

  if (dotsBox) {
    REVIEWS.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show review ' + (i + 1) + ' of ' + REVIEWS.length);
      dot.addEventListener('click', function () { go(i); start(); });
      dotsBox.appendChild(dot);
    });
  }
  if (prevBtn) prevBtn.addEventListener('click', function () { go(index - 1); start(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { go(index + 1); start(); });

  section.addEventListener('mouseenter', stop);
  section.addEventListener('mouseleave', start);
  section.addEventListener('focusin', stop);
  section.addEventListener('focusout', start);
  section.addEventListener('touchstart', stop, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  render();
  start();
})();
