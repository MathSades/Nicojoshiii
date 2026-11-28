document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    const menuLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const headerHeight = document.querySelector('.header-fixo').offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    hamburger.classList.remove('active');
                }
            }
        });
    });

    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header-fixo');
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        if (scrollTop > 100) {
            header.style.background = 'rgba(255,245,240,0.98)';
            header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        } else {
            header.style.background = 'rgba(255,245,240,0.92)';
            header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        }
        lastScrollTop = scrollTop;
    });

    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

    function highlightNavItem() {
        const scrollPosition = window.scrollY + 150;
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === `#${sectionId}`) {
                        item.classList.add('active');
                    }
                });
            }
        });
    }
    window.addEventListener('scroll', highlightNavItem);

    const style = document.createElement('style');
    style.textContent = `
        .nav-links a.active { color: #fd79a8 !important; border-bottom: 2px solid #fd79a8; }
        @media (max-width: 768px) {
            .nav-links {
                position: fixed; top: 70px; right: -100%; width: 100%;
                height: calc(100vh - 70px); background: rgba(45,52,54,0.98);
                flex-direction: column; justify-content: flex-start;
                align-items: center; padding-top: 2rem; transition: right 0.3s ease;
            }
            .nav-links.active { right: 0; }
            .nav-links li { margin: 1rem 0; }
            .hamburger.active span:nth-child(1) { transform: rotate(-45deg) translate(-5px, 6px); }
            .hamburger.active span:nth-child(2) { opacity: 0; }
            .hamburger.active span:nth-child(3) { transform: rotate(45deg) translate(-5px, -6px); }
        }
    `;
    document.head.appendChild(style);

    // Carrossel
    let currentSlide = 0;
    const slides = document.querySelectorAll('.carousel-item');
    const dots = document.querySelectorAll('.dot');
    const track = document.querySelector('.carousel-track');
    let autoSlideInterval;

    function updateCarousel() {
        if (!slides.length || !dots.length || !track) return;
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        if (slides[currentSlide]) slides[currentSlide].classList.add('active');
        if (dots[currentSlide]) dots[currentSlide].classList.add('active');
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        updateCarousel();
    }

    function goToSlide(idx) { currentSlide = idx; updateCarousel(); }
    function startAutoSlide() { autoSlideInterval = setInterval(nextSlide, 5000); }
    function stopAutoSlide() { clearInterval(autoSlideInterval); }

    if (slides.length > 0) {
        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => { stopAutoSlide(); goToSlide(i); startAutoSlide(); });
        });
        slides.forEach(slide => {
            slide.addEventListener('click', () => {
                const obrasSection = document.querySelector('#obras');
                if (obrasSection) {
                    const h = document.querySelector('.header-fixo').offsetHeight;
                    window.scrollTo({ top: obrasSection.offsetTop - h, behavior: 'smooth' });
                }
            });
        });
        const carousel = document.querySelector('.stories-carousel');
        if (carousel) {
            carousel.addEventListener('mouseenter', stopAutoSlide);
            carousel.addEventListener('mouseleave', startAutoSlide);
        }

        // Touch/swipe no carrossel
        let touchStartX = 0;
        let touchEndX = 0;
        const carouselContainer = document.querySelector('.carousel-container');
        if (carouselContainer) {
            carouselContainer.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
            carouselContainer.addEventListener('touchend', e => {
                touchEndX = e.changedTouches[0].screenX;
                const diff = touchStartX - touchEndX;
                if (Math.abs(diff) > 50) {
                    stopAutoSlide();
                    if (diff > 0) currentSlide = (currentSlide + 1) % slides.length;
                    else currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                    updateCarousel();
                    startAutoSlide();
                }
            }, { passive: true });
        }

        startAutoSlide();
    }

    // Animação de contadores
    function animateCounter(element, target, duration = 2000) {
        const start = 0;
        const startTime = performance.now();
        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - (1 - progress) * (1 - progress);
            const current = Math.floor(start + (target - start) * easeProgress);
            element.textContent = target >= 1000
                ? (current / 1000).toFixed(current >= 10000 ? 0 : 1) + 'K'
                : current;
            if (progress < 1) requestAnimationFrame(updateCounter);
            else element.textContent = target >= 1000
                ? (target / 1000).toFixed(target >= 10000 ? 0 : 1) + 'K'
                : target;
        }
        requestAnimationFrame(updateCounter);
    }

    if ('IntersectionObserver' in window) {
        const statsObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
                    entry.target.classList.add('animated');
                    entry.target.querySelectorAll('[data-count]').forEach(el => {
                        animateCounter(el, parseInt(el.dataset.count));
                    });
                }
            });
        }, { threshold: 0.1 });
        const statsSection = document.querySelector('.estatisticas');
        if (statsSection) statsObserver.observe(statsSection);

        // Fade-in nas obras
        const fadeObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.05 });
        document.querySelectorAll('.obra-card-completa').forEach((card, i) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`;
            fadeObserver.observe(card);
        });
    }

    // Partículas flutuantes ocasionais
    function createFloatingEmoji() {
        const emojis = ['✨', '🌟', '💫', '⭐', '🔥', '💜', '🦊'];
        const emoji = document.createElement('div');
        emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        emoji.style.cssText = `position:fixed;font-size:1.5rem;pointer-events:none;z-index:1000;
            left:${Math.random() * window.innerWidth}px;top:${window.innerHeight}px;
            opacity:0.7;animation:float-up 4s ease-out forwards;`;
        document.body.appendChild(emoji);
        setTimeout(() => emoji.remove(), 4000);
    }
    const floatStyle = document.createElement('style');
    floatStyle.textContent = `@keyframes float-up {
        0% { transform: translateY(0) rotate(0deg); opacity:0.7; }
        100% { transform: translateY(-100vh) rotate(360deg); opacity:0; }
    }`;
    document.head.appendChild(floatStyle);
    setInterval(() => {
        const stats = document.querySelector('.estatisticas');
        if (stats && stats.classList.contains('animated')) {
            const rect = stats.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0 && Math.random() < 0.3)
                createFloatingEmoji();
        }
    }, 3000);
});
