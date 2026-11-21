// Shared navigation, lead capture and conversion measurement.
document.addEventListener('DOMContentLoaded', function () {
  const WHATSAPP_NUMBER = '919028939352'; // Confirm with the business owner before publishing.
  const PHONE_NUMBER = '+919028939352';
  const toggle = document.querySelector('.mobile-toggle');
  const links = document.querySelector('.nav-links');

  if (toggle && links) {
    function closeMenu() {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'primary-navigation');
    if (!toggle.getAttribute('aria-label')) toggle.setAttribute('aria-label', 'Menu');
    links.id = links.id || 'primary-navigation';
    toggle.addEventListener('click', function () {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
      if (open && typeof window.gtag === 'function') window.gtag('event', 'menu_open');
    });
    links.addEventListener('click', function (event) {
      if (event.target.closest('a') && window.matchMedia('(max-width: 960px)').matches) closeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', function (event) {
      if (links.classList.contains('open') && !event.target.closest('.nav-wrap')) closeMenu();
    });
    window.addEventListener('resize', function () {
      if (!window.matchMedia('(max-width: 960px)').matches) closeMenu();
    });
  }

  document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  function trackLead(method, location) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', { method: method, link_location: location || window.location.pathname });
    }
  }

  document.addEventListener('click', function (event) {
    const link = event.target.closest('a');
    if (!link) return;
    if (link.href.indexOf('wa.me/') !== -1) trackLead('whatsapp', link.textContent.trim());
    if (link.href.indexOf('tel:') === 0) trackLead('phone', link.textContent.trim());
  });

  // Give every WhatsApp enquiry useful context so the sales team knows which page generated it.
  document.querySelectorAll('a[href*="wa.me/"]').forEach(function (link) {
    const url = new URL(link.href);
    if (!url.searchParams.get('text')) {
      url.searchParams.set('text', 'Hello Qutbi Tours, I am interested in: ' + document.title + '. Please share details and a quote.');
      link.href = url.toString();
    }
  });

  const form = document.querySelector('[data-whatsapp-enquiry]');
  if (form) {
    const requestedService = new URLSearchParams(window.location.search).get('service');
    const serviceSelect = form.querySelector('[name="service"]');
    if (requestedService && serviceSelect) {
      const matchingOption = Array.from(serviceSelect.options).find(function (option) { return option.text === requestedService; });
      if (matchingOption) serviceSelect.value = matchingOption.value;
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const lines = [
        'Hello Qutbi Tours, I would like a travel quote.', '',
        'Name: ' + data.get('name'), 'Mobile: ' + data.get('mobile'),
        'Service: ' + data.get('service'), 'Destination: ' + (data.get('destination') || 'Not decided'),
        'Travel dates: ' + (data.get('dates') || 'Flexible'), 'Travellers: ' + (data.get('travellers') || 'Not specified'),
        'Budget: ' + (data.get('budget') || 'Not specified'), 'Email: ' + (data.get('email') || 'Not provided'),
        'Notes: ' + (data.get('notes') || 'None')
      ];
      trackLead('enquiry_form', 'contact_form');
      window.location.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
    });
  }

  if (!document.querySelector('.mobile-lead-bar')) {
    const bar = document.createElement('aside');
    bar.className = 'mobile-lead-bar';
    bar.setAttribute('aria-label', 'Quick contact');
    bar.innerHTML = '<a class="mobile-call" href="tel:' + PHONE_NUMBER + '">Call now</a>' +
      '<a class="mobile-whatsapp" href="https://wa.me/' + WHATSAPP_NUMBER + '?text=' +
      encodeURIComponent('Hello Qutbi Tours, I would like help planning a trip.') + '">WhatsApp</a>';
    document.body.appendChild(bar);
  }

  const videoTestimonials = document.querySelector('[data-video-testimonials]');
  const videoDialog = document.querySelector('[data-video-dialog]');
  const videoPlayer = document.querySelector('[data-video-player]');
  if (videoTestimonials && videoDialog && videoPlayer) {
    const track = videoTestimonials.querySelector('[data-video-track]');
    const cards = videoTestimonials.querySelectorAll('[data-video-src]');
    const reels = videoTestimonials.querySelectorAll('[data-video-id]');
    const previous = videoTestimonials.querySelector('[data-video-prev]');
    const next = videoTestimonials.querySelector('[data-video-next]');
    const close = videoDialog.querySelector('[data-video-close]');
    let activeCard = 0;
    let railInteraction = false;

    function showCard(index) {
      activeCard = (index + cards.length) % cards.length;
      track.scrollTo({ left: reels[activeCard].offsetLeft - track.offsetLeft, behavior: 'smooth' });
    }

    if (previous) previous.addEventListener('click', function () { showCard(activeCard - 1); });
    if (next) next.addEventListener('click', function () { showCard(activeCard + 1); });
    track.addEventListener('pointerenter', function () { railInteraction = true; });
    track.addEventListener('pointerleave', function () { railInteraction = false; });
    track.addEventListener('focusin', function () { railInteraction = true; });
    track.addEventListener('focusout', function () { railInteraction = false; });
    track.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); showCard(activeCard + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); showCard(activeCard - 1); }
    });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.setInterval(function () {
        if (!videoDialog.open && !document.hidden && !railInteraction) showCard(activeCard + 1);
      }, 4500);
    }
    track.addEventListener('scrollend', function () {
      let nearest = 0;
      let distance = Infinity;
      reels.forEach(function (reel, index) {
        const currentDistance = Math.abs(reel.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (currentDistance < distance) {
          distance = currentDistance;
          nearest = index;
        }
      });
      activeCard = nearest;
    });
    const autoplayObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const preview = entry.target.querySelector('video');
        if (!preview) return;
        if (entry.isIntersecting) preview.play().catch(function () {});
        else preview.pause();
      });
    }, { threshold: 0.15 }) : null;
    cards.forEach(function (card) {
      const preview = card.querySelector('video');
      if (preview) {
        preview.muted = true;
        preview.defaultMuted = true;
        preview.autoplay = true;
        preview.loop = true;
        preview.play().catch(function () {});
        if (autoplayObserver) autoplayObserver.observe(card);
        card.addEventListener('pointerenter', function () {
          preview.play().catch(function () {});
        });
      }
      card.addEventListener('click', function () {
        if (preview) preview.pause();
        videoPlayer.src = card.dataset.videoSrc;
        videoPlayer.dataset.videoId = card.closest('[data-video-id]').dataset.videoId;
        videoPlayer.muted = false;
        videoPlayer.volume = 1;
        videoDialog.showModal();
        videoPlayer.play().catch(function () {});
        if (typeof window.gtag === 'function') window.gtag('event', 'video_start', { video_id: videoPlayer.dataset.videoId });
      });
    });

    function closeVideo() {
      videoPlayer.pause();
      videoPlayer.removeAttribute('src');
      delete videoPlayer.dataset.videoId;
      videoPlayer.load();
      if (videoDialog.open) videoDialog.close();
      cards.forEach(function (card) {
        const preview = card.querySelector('video');
        if (preview) preview.play().catch(function () {});
      });
    }

    close.addEventListener('click', closeVideo);
    videoDialog.addEventListener('click', function (event) {
      if (event.target === videoDialog) closeVideo();
    });
    videoDialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeVideo();
    });
    videoPlayer.addEventListener('ended', function () {
      if (typeof window.gtag === 'function') window.gtag('event', 'video_complete', { video_id: videoPlayer.dataset.videoId || '' });
    });
  }

  const revealables = document.querySelectorAll('.service-card, .dest-card, .why-card, .test-card, .stat, .info-card, .day');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.style.opacity = 1; entry.target.style.transform = 'translateY(0)'; io.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    revealables.forEach(function (el) {
      el.style.opacity = 0; el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity .6s ease, transform .6s ease'; io.observe(el);
    });
  }
});
