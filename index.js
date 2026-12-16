/* Sinta Coffee Co. JS Rebuild */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const loader = document.getElementById('loader');
  const introVideo = document.getElementById('introVideo');
  const progressBar = document.getElementById('progressBar');
  const soundToggle = document.getElementById('soundToggle');
  const skipBtn = document.getElementById('skipBtn');
  const revealContainer = document.getElementById('revealContainer');
  const replayIntroBtn = document.getElementById('replayIntroBtn');

  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link');

  const mascotWidget = document.getElementById('mascotWidget');
  const mascotBubble = document.getElementById('mascotBubble');
  const mascotBubbleText = document.getElementById('mascotBubbleText');
  const bubbleClose = document.getElementById('bubbleClose');
  const notificationDot = mascotWidget.querySelector('.notification-dot');

  const packageButtons = document.querySelectorAll('[data-package]');
  const packageSelect = document.getElementById('package');
  const quoteForm = document.getElementById('quoteForm');
  const formSuccess = document.getElementById('formSuccess');
  const formError = document.getElementById('formError');
  const quoteSubmitBtn = document.getElementById('quoteSubmitBtn');

  const galleryTrack = document.querySelector('.gallery-track');

  let hasExited = false;
  const EXIT_LEAD_S = 1.1; // Dissolve 1.1s before video ends to avoid frozen frame

  // --- 1. Video Loader Logic ---

  function initVideoLoader() {
    // Skip loader overlay completely, keeping core logic in the file for later use
    if (loader) loader.style.display = 'none';
    if (revealContainer) {
      revealContainer.style.display = 'block';
      revealContainer.classList.add('revealed');
    }
    document.body.style.overflow = '';
    hasExited = true;
    return;
  }

  /*
    // Keep this logic archived for later use:
    // Try playing video with sound first
    introVideo.muted = false;
    const playPromise = introVideo.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateSoundToggleLabel(false);
        })
        .catch(() => {
          // Autoplay with sound blocked, fallback to muted autoplay
          introVideo.muted = true;
          updateSoundToggleLabel(true);
          introVideo.play().catch(err => {
            console.warn('Video failed to play entirely:', err);
            startExit(); // exit if video block is total
          });
        });
    }

    // Trigger title & layout animations inside loader
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        loader.classList.add('entered');
      });
    });

    // Time update for progress bar and early exit crossfade
    introVideo.addEventListener('timeupdate', () => {
      if (!introVideo.duration) return;
      const progress = introVideo.currentTime / introVideo.duration;
      progressBar.style.width = Math.min(100, Math.round(progress * 100)) + '%';

      // Start the dissolve overlay early before video fully freezes
      if (introVideo.duration - introVideo.currentTime <= EXIT_LEAD_S) {
        startExit();
      }
    });

    introVideo.addEventListener('ended', startExit);
    skipBtn.addEventListener('click', startExit);
    soundToggle.addEventListener('click', toggleSound);

    if (replayIntroBtn) {
      replayIntroBtn.addEventListener('click', replayIntro);
    }
  */

  function startExit() {
    if (hasExited) return;
    hasExited = true;

    // Fade out overlay
    loader.classList.add('fade-out');

    // Reveal main page container
    revealContainer.style.display = 'block';
    // Force reflow
    void revealContainer.offsetHeight;
    revealContainer.classList.add('revealed');

    // Restore page scroll
    document.body.style.overflow = '';

    // Hide loader overlay completely after transition completes (1.3s)
    setTimeout(() => {
      loader.style.display = 'none';
      introVideo.pause();
    }, 1300);
  }

  function toggleSound() {
    if (!introVideo) return;
    introVideo.muted = !introVideo.muted;
    updateSoundToggleLabel(introVideo.muted);
  }

  function updateSoundToggleLabel(isMuted) {
    if (!soundToggle) return;
    soundToggle.textContent = isMuted ? 'SOUND ON' : 'MUTE';
  }

  function replayIntro() {
    hasExited = false;

    // Lock scrolling
    document.body.style.overflow = 'hidden';

    // Reset loader display & transitions
    loader.style.display = 'block';
    loader.classList.remove('fade-out', 'entered');
    progressBar.style.width = '0%';

    // Hide main page container
    revealContainer.classList.remove('revealed');
    setTimeout(() => {
      revealContainer.style.display = 'none';
    }, 500);

    // Force reflow and restart loader
    void loader.offsetHeight;
    loader.classList.add('entered');

    // Ensure video src is loaded (if replaying)
    if (!introVideo.src || introVideo.src === '' || !introVideo.getAttribute('src')) {
      const isMobile = window.innerWidth <= 768;
      introVideo.src = isMobile 
        ? 'assets/CouplewithCoffee_Animation_mobile.m4v' 
        : 'assets/CouplewithCoffee_Animation.mp4';
      introVideo.preload = 'auto';
    }

    introVideo.currentTime = 0;
    introVideo.muted = false; // user clicked so sound is allowed
    updateSoundToggleLabel(false);

    introVideo.play().catch(() => {
      introVideo.muted = true;
      updateSoundToggleLabel(true);
      introVideo.play().catch(() => { });
    });
  }

  // Run video loader initialization
  initVideoLoader();


  // --- 2. Mobile Menu Toggle ---
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when clicking navigation links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', false);

        // Update active class
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }


  // --- 3. Infinite Gallery Duplication ---
  if (galleryTrack) {
    const slides = Array.from(galleryTrack.children);
    // Duplicate slides to allow smooth loop scroll
    slides.forEach(slide => {
      const clone = slide.cloneNode(true);
      galleryTrack.appendChild(clone);
    });
  }



  // --- 4. Package Auto-Selection ---
  packageButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      const pkgName = button.getAttribute('data-package');
      if (pkgName && packageSelect) {
        packageSelect.value = pkgName;
      }
    });
  });


  // --- 5. Quote Form Submission (Web3Forms) ---
  if (quoteForm && formSuccess && formError) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();

      formSuccess.style.display = 'none';
      formError.style.display = 'none';

      if (quoteSubmitBtn) {
        quoteSubmitBtn.disabled = true;
        quoteSubmitBtn.textContent = 'Sending...';
      }

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(quoteForm)
      })
        .then(response => response.json())
        .then(result => {
          if (result.success) {
            formSuccess.style.display = 'block';
            quoteForm.reset();
            setTimeout(() => {
              formSuccess.style.display = 'none';
            }, 8000);
          } else {
            formError.style.display = 'block';
          }
        })
        .catch(() => {
          formError.style.display = 'block';
        })
        .finally(() => {
          if (quoteSubmitBtn) {
            quoteSubmitBtn.disabled = false;
            quoteSubmitBtn.textContent = 'Send Quote Request';
          }
        });
    });
  }


  // --- 6. Mascot Speech Bubble Dialog System ---
  const dialogs = [
    "Hi! We're Mark and Alexis. Ready to elevate your event with handcrafted coffee? Click me to learn more!",
    "Sinta means beloved in Tagalog. We created Sinta Coffee to bring that feeling of warmth and care to every guest.",
    "We have 20+ years of coffee industry experience. From custom signature lattes to smooth matcha, we handle everything.",
    "We serve Solano County, Napa Valley, Sacramento, and the Bay Area. We bring our full mobile espresso bar directly to you!",
    "Ready to get started? Select a package and send us a quote request below!"
  ];

  let currentDialogIdx = 0;

  function showBubble() {
    mascotBubble.classList.add('show');
    if (notificationDot) {
      notificationDot.style.display = 'none'; // hide dot on interaction
    }
  }

  function hideBubble(e) {
    if (e) e.stopPropagation();
    mascotBubble.classList.remove('show');
  }

  if (mascotWidget && mascotBubble && mascotBubbleText && bubbleClose) {
    // Bubble only opens when the widget is clicked -- it stays tucked away
    // as a small icon otherwise, instead of popping open and covering content.
    mascotWidget.addEventListener('click', (e) => {
      // If user clicked the close button, don't open/cycle bubble
      if (e.target.closest('#bubbleClose')) return;

      // Cycle dialogue on successive clicks
      if (mascotBubble.classList.contains('show')) {
        currentDialogIdx = (currentDialogIdx + 1) % dialogs.length;
        mascotBubbleText.textContent = dialogs[currentDialogIdx];
      } else {
        showBubble();
      }
    });

    mascotWidget.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        mascotWidget.click();
      }
    });

    bubbleClose.addEventListener('click', hideBubble);

    // Close bubble if clicked outside widget
    document.addEventListener('click', (e) => {
      if (!mascotWidget.contains(e.target)) {
        hideBubble();
      }
    });
  }


  // --- 7. Packages Carousel ---
  const pkgTrack = document.getElementById('packagesTrack');
  const pkgPrevBtn = document.getElementById('pkgPrev');
  const pkgNextBtn = document.getElementById('pkgNext');
  const pkgSidePrevBtn = document.getElementById('pkgSidePrev');
  const pkgSideNextBtn = document.getElementById('pkgSideNext');
  const pkgDotBtns = document.querySelectorAll('.pkg-dot');

  if (pkgTrack && pkgPrevBtn && pkgNextBtn) {
    let currentPkg = 0;
    const totalPkgs = pkgTrack.children.length;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goToPkg(index) {
      currentPkg = Math.max(0, Math.min(index, totalPkgs - 1));
      pkgTrack.scrollTo({
        left: currentPkg * pkgTrack.offsetWidth,
        behavior: prefersReducedMotion ? 'instant' : 'smooth'
      });
      syncPkgUI();
    }

    function syncPkgUI() {
      const isFirst = currentPkg === 0;
      const isLast = currentPkg === totalPkgs - 1;
      pkgPrevBtn.disabled = isFirst;
      pkgNextBtn.disabled = isLast;
      if (pkgSidePrevBtn) pkgSidePrevBtn.disabled = isFirst;
      if (pkgSideNextBtn) pkgSideNextBtn.disabled = isLast;
      pkgDotBtns.forEach((dot, i) => {
        const isActive = i === currentPkg;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });
    }

    pkgPrevBtn.addEventListener('click', () => goToPkg(currentPkg - 1));
    pkgNextBtn.addEventListener('click', () => goToPkg(currentPkg + 1));
    if (pkgSidePrevBtn) pkgSidePrevBtn.addEventListener('click', () => goToPkg(currentPkg - 1));
    if (pkgSideNextBtn) pkgSideNextBtn.addEventListener('click', () => goToPkg(currentPkg + 1));

    pkgDotBtns.forEach((dot, i) => {
      dot.addEventListener('click', () => goToPkg(i));
    });

    // Sync indicators when user swipes natively
    let pkgScrollTimer;
    pkgTrack.addEventListener('scroll', () => {
      clearTimeout(pkgScrollTimer);
      pkgScrollTimer = setTimeout(() => {
        const snapped = Math.round(pkgTrack.scrollLeft / pkgTrack.offsetWidth);
        if (snapped !== currentPkg) {
          currentPkg = snapped;
          syncPkgUI();
        }
      }, 80);
    });

    // Initialize
    syncPkgUI();
  }


  // --- 8. Reviews Carousel ---
  const reviewTrack = document.getElementById('reviewsTrack');
  const reviewPrevBtn = document.getElementById('reviewPrev');
  const reviewNextBtn = document.getElementById('reviewNext');
  const reviewIndicators = document.querySelector('.review-indicators');

  if (reviewTrack && reviewPrevBtn && reviewNextBtn) {
    let currentReview = 0;
    const totalReviews = () => reviewTrack.children.length;
    const reviewDots = () => reviewIndicators ? reviewIndicators.querySelectorAll('.review-dot') : [];
    const prefersReducedMotionReviews = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goToReview(index) {
      currentReview = Math.max(0, Math.min(index, totalReviews() - 1));
      reviewTrack.scrollTo({
        left: currentReview * reviewTrack.offsetWidth,
        behavior: prefersReducedMotionReviews ? 'instant' : 'smooth'
      });
      syncReviewUI();
    }

    function syncReviewUI() {
      reviewPrevBtn.disabled = currentReview === 0;
      reviewNextBtn.disabled = currentReview >= totalReviews() - 1;
      reviewDots().forEach((dot, i) => {
        const isActive = i === currentReview;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });
    }

    reviewPrevBtn.addEventListener('click', () => goToReview(currentReview - 1));
    reviewNextBtn.addEventListener('click', () => goToReview(currentReview + 1));

    if (reviewIndicators) {
      reviewIndicators.addEventListener('click', (e) => {
        const dot = e.target.closest('.review-dot');
        if (dot) goToReview(Number(dot.dataset.slide));
      });
    }

    // Sync indicators when user swipes natively
    let reviewScrollTimer;
    reviewTrack.addEventListener('scroll', () => {
      clearTimeout(reviewScrollTimer);
      reviewScrollTimer = setTimeout(() => {
        const snapped = Math.round(reviewTrack.scrollLeft / reviewTrack.offsetWidth);
        if (snapped !== currentReview) {
          currentReview = snapped;
          syncReviewUI();
        }
      }, 80);
    });

    // Initialize
    syncReviewUI();

    // --- 8b. Live Google reviews ---
    // The hand-written cards above stay as the fallback; if /api/reviews answers with
    // reviews, they replace the cards and the rating badges show Google's live numbers.
    loadGoogleReviews().then((data) => {
      if (!data) return;
      currentReview = 0;
      reviewTrack.scrollLeft = 0;
      syncReviewUI();
    });
  }

  async function loadGoogleReviews() {
    if (location.protocol === 'file:') return null;
    let data;
    try {
      const res = await fetch('/api/reviews', { headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      data = await res.json();
    } catch {
      return null;
    }

    const rating = typeof data.rating === 'number' ? data.rating.toFixed(1) : null;
    if (rating && typeof data.count === 'number') {
      const label = `${rating} on Google · ${data.count} review${data.count === 1 ? '' : 's'}`;
      document.querySelectorAll('[data-google-rating]').forEach((el) => { el.textContent = label; });
      document.querySelectorAll('[data-google-chip]').forEach((el) => { el.textContent = `${rating} Reviews`; });
    }
    if (data.mapsUrl) {
      document.querySelectorAll('[data-google-maps-link]').forEach((a) => { a.href = data.mapsUrl; });
    }

    const reviews = Array.isArray(data.reviews) ? data.reviews : [];
    if (!reviewTrack || !reviews.length) return null;

    const starPath = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';
    const svgNS = 'http://www.w3.org/2000/svg';

    const cards = reviews.map((r) => {
      const card = document.createElement('div');
      card.className = 'review-card';

      const stars = document.createElement('div');
      stars.className = 'review-stars';
      const score = Math.round(r.rating || 5);
      stars.setAttribute('aria-label', `Rated ${score} out of 5 stars`);
      for (let i = 0; i < 5; i++) {
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'currentColor');
        svg.setAttribute('aria-hidden', 'true');
        if (i >= score) svg.classList.add('is-empty');
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', starPath);
        svg.appendChild(path);
        stars.appendChild(svg);
      }
      card.appendChild(stars);

      const paragraphs = String(r.text).split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
      paragraphs.forEach((text, i) => {
        const p = document.createElement('p');
        p.className = 'review-quote';
        const open = i === 0 ? '“' : '';
        const close = i === paragraphs.length - 1 ? '”' : '';
        p.textContent = open + text.replace(/\s*\n\s*/g, ' ') + close;
        card.appendChild(p);
      });

      const author = document.createElement('div');
      author.className = 'review-author';
      const name = document.createElement(r.authorUrl ? 'a' : 'span');
      name.className = 'review-name';
      name.textContent = r.author;
      if (r.authorUrl) {
        name.href = r.authorUrl;
        name.target = '_blank';
        name.rel = 'noopener noreferrer';
      }
      const when = document.createElement('span');
      when.className = 'review-tag';
      when.textContent = r.when || 'Google review';
      author.append(name, when);
      card.appendChild(author);
      return card;
    });
    reviewTrack.replaceChildren(...cards);

    if (reviewIndicators) {
      const dots = reviews.map((r, i) => {
        const first = String(r.author).split(/\s+/)[0] || `Review ${i + 1}`;
        const dot = document.createElement('button');
        dot.className = 'review-dot';
        dot.dataset.slide = String(i);
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', 'false');
        dot.setAttribute('aria-label', `${r.author}'s review`);
        const pip = document.createElement('span');
        pip.className = 'dot-pip';
        pip.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.className = 'dot-label';
        label.textContent = first;
        dot.append(pip, label);
        return dot;
      });
      reviewIndicators.replaceChildren(...dots);
    }

    document.querySelectorAll('[data-google-source]').forEach((el) => { el.hidden = false; });
    return data;
  }
});
