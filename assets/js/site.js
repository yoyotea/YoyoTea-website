/* Yoyo Tea & Yoyo Moments — site scripts */
// Fade-in on scroll (content is visible immediately if IntersectionObserver is unavailable)
if (!('IntersectionObserver' in window)) { document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible')); }
const observer = ('IntersectionObserver' in window) && new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.08 });

if (observer) document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ── BOOKING FORM — EmailJS ────────────────────────────────────────────────
// SETUP INSTRUCTIONS (one-time, 5 minutes):
// 1. Go to https://www.emailjs.com and sign up free
// 2. Add Email Service: Connect your Gmail (yoyotea.catering@gmail.com)
//    → Services → Add New Service → Gmail → name it "yoyotea_service"
//    → Copy the Service ID and paste below as EMAILJS_SERVICE_ID
// 3. Create Email Template:
//    → Email Templates → Create New Template
//    → Subject: New Booking Enquiry — {{from_name}}
//    → Body: paste the template below
//    → Copy Template ID and paste below as EMAILJS_TEMPLATE_ID
// 4. Get your Public Key:
//    → Account → Public Key
//    → Paste below as EMAILJS_PUBLIC_KEY
//
// EMAIL TEMPLATE BODY (copy-paste into EmailJS template editor):
// New enquiry from {{from_name}} ({{from_email}} / {{phone}})
// Service: {{service}}
// Yoyo Tea Package: {{tea_package}}
// Yoyo Moments Package: {{moments_package}}
// Date: {{event_date}} at {{event_time}}
// Duration: {{duration}}
// Location: {{location}}
// Event type: {{event_type}}
// Cups: {{num_cups}} x {{cup_size}}
// Add-ons: {{addons}}
// How they heard: {{heard}}
// Notes: {{notes}}

const EMAILJS_SERVICE_ID  = 'service_xjzp99d';
const EMAILJS_TEMPLATE_ID = 'template_7kn3xsp';
const EMAILJS_PUBLIC_KEY  = 'DZ_OBn3Hziwf9P2VV';

(function() {
  const form = document.getElementById('bookingForm');
  const successBox = document.getElementById('formSuccess');
  if (!form) return;

  // Load EmailJS SDK
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
  script.onload = () => emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  document.head.appendChild(script);

  // Conditional fields
  function updateConditionals() {
    const svc    = form.querySelector('input[name="service"]:checked');
    const val    = svc ? svc.value : '';
    const isTea  = val === 'Yoyo Tea' || val === 'Both';
    const isMom  = val === 'Yoyo Moments' || val === 'Both';
    const teaPkg = document.getElementById('teaPkg').value;
    const onsite = isMom || (isTea && ['Full Service Catering','Self Service Bar','Alcoholic Boba Bar'].includes(teaPkg));
    document.getElementById('teaPkgField').classList.toggle('visible', isTea);
    document.getElementById('momentsPkgField').classList.toggle('visible', isMom);
    document.getElementById('cupsField').classList.toggle('visible', isTea);
    document.getElementById('cupSizeField').classList.toggle('visible', isTea);
    document.getElementById('durationField').classList.toggle('visible', onsite);
  }
  form.querySelectorAll('input[name="service"]').forEach(r => r.addEventListener('change', updateConditionals));
  document.getElementById('teaPkg').addEventListener('change', updateConditionals);

  // Pre-select a service when arriving from a page link, e.g. /book/?service=moments
  const preset = new URLSearchParams(location.search).get('service');
  const presetMap = { tea: 'svc-tea', moments: 'svc-moments', both: 'svc-both', ramen: 'svc-ramen', popcorn: 'svc-popcorn' };
  if (preset && presetMap[preset]) {
    const r = document.getElementById(presetMap[preset]);
    if (r) { r.checked = true; updateConditionals(); }
  }

  // Min date
  document.getElementById('eventDate').setAttribute('min', new Date().toISOString().split('T')[0]);

  // Validation
  function setErr(id, errId, show) {
    if (id) { const el = document.getElementById(id); if (el) el.classList.toggle('error', show); }
    if (errId) { const er = document.getElementById(errId); if (er) er.classList.toggle('visible', show); }
  }
  function validate() {
    let ok = true;
    [['fname','fname-err',v=>v.trim().length>0],['lname','lname-err',v=>v.trim().length>0],
     ['email','email-err',v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)],
     ['eventDate','date-err',v=>v!==''],['eventTime','time-err',v=>v!==''],
     ['location','location-err',v=>v.trim().length>0],['eventType','eventtype-err',v=>v.trim().length>0]
    ].forEach(([id,err,test])=>{ const el=document.getElementById(id); const p=el&&test(el.value); setErr(id,err,!p); if(!p)ok=false; });
    const svc=form.querySelector('input[name="service"]:checked'); setErr(null,'service-err',!svc); if(!svc)ok=false;
    const heard=form.querySelector('input[name="heard"]:checked'); setErr(null,'heard-err',!heard); if(!heard)ok=false;
    const dur=document.getElementById('durationField');
    if(dur&&dur.classList.contains('visible')){const d=document.getElementById('duration');if(!d.value){setErr('duration','duration-err',true);ok=false;}else setErr('duration','duration-err',false);}
    return ok;
  }
  form.querySelectorAll('input,select,textarea').forEach(el=>el.addEventListener('change',()=>el.classList.remove('error')));

  // Submit
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!validate()) return;
    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = 'Sending…';

    const svc   = form.querySelector('input[name="service"]:checked');
    const heard = form.querySelector('input[name="heard"]:checked');

    const templateParams = {
      from_name:       document.getElementById('fname').value + ' ' + document.getElementById('lname').value,
      from_email:      document.getElementById('email').value,
      phone:           document.getElementById('phone').value || 'Not provided',
      service:         svc ? svc.value : '',
      tea_package:     document.getElementById('teaPkg').value || 'N/A',
      moments_package: document.getElementById('momentsPkg').value || 'N/A',
      event_date:      document.getElementById('eventDate').value,
      event_time:      document.getElementById('eventTime').value,
      duration:        document.getElementById('duration').value || 'N/A',
      location:        document.getElementById('location').value,
      event_type:      document.getElementById('eventType').value,
      num_guests:      document.getElementById('numGuests').value || 'Not specified',
      num_cups:        document.getElementById('numCups').value || 'N/A',
      cup_size:        document.getElementById('cupSize').value || 'N/A',
      addons:          Array.from(document.querySelectorAll('input[name="addons"]:checked')).map(c=>c.value).join(', ') || 'None',
      heard:           heard ? heard.value : '',
      notes:           document.getElementById('notes').value || 'None',
      to_email:        'yoyotea.catering@gmail.com',
    };

    if (typeof emailjs === 'undefined') {
      btn.disabled = false;
      btn.textContent = 'Send Enquiry';
      alert('Sorry, the form could not load. Please email us directly at yoyotea.catering@gmail.com');
      return;
    }
    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
      .then(() => {
        form.style.display = 'none';
        successBox.classList.add('visible');
      })
      .catch((err) => {
        btn.disabled = false;
        btn.textContent = 'Send Enquiry';
        alert('Sorry, something went wrong. Please email us directly at yoyotea.catering@gmail.com\n\nError: ' + JSON.stringify(err));
      });
  });
})();

// Hamburger menu
(function() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.getElementById('mobileClose');
  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function(e) {
    e.stopPropagation();
    mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
  });

  mobileClose && mobileClose.addEventListener('click', closeMenu);

  document.querySelectorAll('.mobile-link').forEach(function(link) {
    link.addEventListener('click', closeMenu);
  });

  // Close if tapping outside the menu
  mobileMenu.addEventListener('click', function(e) {
    if (e.target === mobileMenu) closeMenu();
  });
})();

// Moments Carousel — infinite loop via clones
(function() {
  const track   = document.getElementById('momentsCarousel');
  if (!track) return;
  const dotsEl  = document.getElementById('carouselDots');
  const prevBtn = document.querySelector('.carousel-prev');
  const nextBtn = document.querySelector('.carousel-next');

  // Get real slides only (no clones yet)
  const realSlides = Array.from(track.querySelectorAll('.carousel-slide'));
  const total = realSlides.length; // 9
  let current = 0; // index into real slides
  let jumping = false;
  let timer;

  function spv() {
    if (window.innerWidth <= 500) return 2;
    if (window.innerWidth <= 900) return 3;
    return 4;
  }

  // Build clones: prepend last spv() slides, append first spv() slides
  function buildClones() {
    track.querySelectorAll('.clone').forEach(c => c.remove());
    const n = spv();
    // Append clones of first n real slides at the end
    for (let i = 0; i < n; i++) {
      const cl = realSlides[i % total].cloneNode(true);
      cl.classList.add('clone');
      track.appendChild(cl);
    }
    // Prepend clones of last n real slides at the start
    for (let i = n - 1; i >= 0; i--) {
      const cl = realSlides[(total - n + i) % total].cloneNode(true);
      cl.classList.add('clone');
      track.prepend(cl);
    }
  }

  // Jump to position (real index + prepended clones offset), optionally animated
  function jumpTo(idx, animate) {
    const n = spv();
    const pos = idx + n; // offset by prepended clones
    track.style.transition = animate ? 'transform 0.45s cubic-bezier(0.4,0,0.2,1)' : 'none';
    track.style.transform = 'translateX(-' + (pos * (100 / spv())) + '%)';
  }

  // After animated transition, silently correct position if on a clone
  track.addEventListener('transitionend', () => {
    if (jumping) return;
    const n = spv();
    if (current < 0) {
      current = total - 1;
      jumpTo(current, false);
    } else if (current >= total) {
      current = 0;
      jumpTo(current, false);
    }
  });

  function goTo(idx, animate) {
    current = idx;
    jumpTo(current, animate !== false);
    updateDots();
  }

  function updateDots() {
    const dotIdx = ((current % total) + total) % total;
    dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === dotIdx);
    });
  }

  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const d = document.createElement('button');
      d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Slide ' + (i + 1));
      d.addEventListener('click', () => { stop(); goTo(i); start(); });
      dotsEl.appendChild(d);
    }
  }

  function stop()  { clearInterval(timer); }
  function start() { timer = setInterval(() => goTo(current + 1), 4000); }

  prevBtn && prevBtn.addEventListener('click', () => { stop(); goTo(current - 1); start(); });
  nextBtn && nextBtn.addEventListener('click', () => { stop(); goTo(current + 1); start(); });

  // Touch/swipe
  let tx = 0;
  track.addEventListener('touchstart', e => { tx = e.touches[0].clientX; stop(); }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = tx - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
    start();
  });

  // Pause on hover
  const wrap = track.closest('.moments-carousel-bg');
  if (wrap) {
    wrap.addEventListener('mouseenter', stop);
    wrap.addEventListener('mouseleave', start);
  }

  // Reinit on resize
  function init() {
    stop();
    buildClones();
    buildDots();
    jumpTo(current, false);
    updateDots();
    start();
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 200);
  });

  init();
})();

// FAQ accordion
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const answer = btn.nextElementSibling;
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    // Close all
    document.querySelectorAll('.faq-q').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.classList.remove('open');
    });
    // Toggle clicked
    if (!isOpen) {
      btn.setAttribute('aria-expanded', 'true');
      answer.classList.add('open');
    }
  });
});
