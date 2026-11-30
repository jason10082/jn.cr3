function initSite() {
    /* =========================================================
       1. MOBILE SIDEBAR MENU & STICKY HEADER STATE
       ========================================================= */
    const header = document.querySelector('header');
    const hamburger = document.getElementById('hamburger');
    const navContainer = document.getElementById('nav-container');
    const closeMenu = document.getElementById('close-menu');
    const menuOverlay = document.getElementById('menu-overlay');
    const navItems = document.querySelectorAll('.nav-item, .nav-cta');

    function openMenu() {
        if (!navContainer || !menuOverlay) return;
        navContainer.classList.add('active');
        menuOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMenuFunc() {
        if (!navContainer || !menuOverlay) return;
        navContainer.classList.remove('active');
        menuOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (hamburger) hamburger.addEventListener('click', openMenu);
    if (closeMenu) closeMenu.addEventListener('click', closeMenuFunc);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMenuFunc);
    navItems.forEach((item) => item.addEventListener('click', closeMenuFunc));

    window.addEventListener('scroll', () => {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });

    /* =========================================================
       2. SCROLL-REVEAL ANIMATIONS
       ========================================================= */
    const revealTargets = document.querySelectorAll(
        '.reveal, .category-item, .pricing-card, .faq-item, .about-content, .contact-card, .gear-card, .video-item, .photo-item'
    );

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

        revealTargets.forEach((el) => {
            el.classList.add('reveal');
            observer.observe(el);
        });
    } else {
        revealTargets.forEach((el) => el.classList.add('is-visible'));
    }

    /* =========================================================
       3. FULL-SCREEN PHOTO LIGHTBOX (EVENT, PORTRAIT, WILDLIFE)
       ========================================================= */
    const photoItems = Array.from(document.querySelectorAll('.photo-item'));
    const galleryImages = photoItems
        .map((item) => item.querySelector('img'))
        .filter(Boolean);

    if (galleryImages.length > 0) {
        let currentIndex = 0;
        let touchStartX = 0;

        const photoLightbox = document.createElement('div');
        photoLightbox.className = 'lightbox';
        photoLightbox.setAttribute('role', 'dialog');
        photoLightbox.setAttribute('aria-modal', 'true');
        photoLightbox.innerHTML = `
            <button type="button" class="close-btn" aria-label="Close gallery">&times;</button>
            <button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous photo">&#8592;</button>
            <div class="lightbox-photo-wrap">
                <div class="lightbox-stage">
                    <img id="lightbox-img" src="" alt="Expanded photograph">
                </div>
                <div class="lightbox-counter" id="lightbox-counter"></div>
            </div>
            <button type="button" class="lightbox-nav lightbox-next" aria-label="Next photo">&#8594;</button>
        `;
        document.body.appendChild(photoLightbox);

        const photoWrap = photoLightbox.querySelector('.lightbox-photo-wrap');
        const lightboxImg = photoLightbox.querySelector('#lightbox-img');
        const counter = photoLightbox.querySelector('#lightbox-counter');
        const closeBtn = photoLightbox.querySelector('.close-btn');
        const prevBtn = photoLightbox.querySelector('.lightbox-prev');
        const nextBtn = photoLightbox.querySelector('.lightbox-next');

        function formatNum(n) {
            return String(n).padStart(2, '0');
        }

        function updatePhoto() {
            const img = galleryImages[currentIndex];
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt || 'JN.CR3 Photography';
            counter.textContent = `${formatNum(currentIndex + 1)} / ${formatNum(galleryImages.length)}`;
        }

        function openPhoto(index) {
            currentIndex = index;
            updatePhoto();
            photoLightbox.classList.add('active');
            photoLightbox.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }

        function closePhoto() {
            photoLightbox.classList.remove('active');
            photoLightbox.style.display = 'none';
            document.body.style.overflow = '';
        }

        function stepPhoto(delta) {
            currentIndex = (currentIndex + delta + galleryImages.length) % galleryImages.length;
            updatePhoto();
        }

        photoItems.forEach((item, index) => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                openPhoto(index);
            });
            item.addEventListener('contextmenu', (e) => e.preventDefault());
        });

        photoLightbox.addEventListener('contextmenu', (e) => e.preventDefault());
        closeBtn.addEventListener('click', closePhoto);
        prevBtn.addEventListener('click', (e) => { e.stopPropagation(); stepPhoto(-1); });
        nextBtn.addEventListener('click', (e) => { e.stopPropagation(); stepPhoto(1); });

        photoLightbox.addEventListener('click', (e) => {
            if (e.target === photoLightbox || e.target === photoWrap) {
                closePhoto();
            }
        });

        // Mobile swipe left/right inside enlarged view
        photoLightbox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        photoLightbox.addEventListener('touchend', (e) => {
            const diff = e.changedTouches[0].screenX - touchStartX;
            if (Math.abs(diff) > 50) {
                stepPhoto(diff < 0 ? 1 : -1);
            }
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            if (!photoLightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closePhoto();
            if (e.key === 'ArrowRight') stepPhoto(1);
            if (e.key === 'ArrowLeft') stepPhoto(-1);
        });
    }

    /* =========================================================
       4. VIDEO LIGHTBOX MODAL (CINEMATOGRAPHY PAGE)
       ========================================================= */
    const videoLightbox = document.getElementById('video-lightbox');
    const videoFrame = document.getElementById('lightbox-video');
    const videoItems = document.querySelectorAll('.video-item[data-video]');

    if (videoLightbox && videoFrame && videoItems.length > 0) {
        const videoCloseBtn = videoLightbox.querySelector('.close-btn');

        function openVideo(url) {
            videoFrame.src = url;
            videoLightbox.classList.add('active');
            videoLightbox.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }

        function closeVideo() {
            videoLightbox.classList.remove('active');
            videoLightbox.style.display = 'none';
            videoFrame.src = '';
            document.body.style.overflow = '';
        }

        videoItems.forEach((item) => {
            item.addEventListener('click', () => {
                openVideo(item.getAttribute('data-video'));
            });
        });

        if (videoCloseBtn) videoCloseBtn.addEventListener('click', closeVideo);

        videoLightbox.addEventListener('click', (e) => {
            if (e.target === videoLightbox) closeVideo();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && videoLightbox.classList.contains('active')) {
                closeVideo();
            }
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
} else {
    initSite();
}