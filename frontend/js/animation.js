document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ============================================================
    // 1. SCROLL REVEAL ANIMATIONS (Profile Cards, etc.)
    // ============================================================
    const revealElements = document.querySelectorAll('.reveal');
    
    if (revealElements.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Unobserve after triggering so it only plays once
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15 // 15% visible hote hi trigger ho jayega
        });

        revealElements.forEach(el => observer.observe(el));
    }

    // ============================================================
    // 2. HERO CARDS PARALLAX (Smooth Up/Down & Left/Right Scroll)
    // ============================================================
    const heroWrapper = document.querySelector('.hero-cards-wrapper');
    if (heroWrapper) {
        const cards = heroWrapper.querySelectorAll('.hero-card');
        let lastScrollY = window.scrollY;
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const currentScrollY = window.scrollY;
                    const scrollDiff = currentScrollY - lastScrollY;
                    
                    // Hero section ka offset calculate karna (taake effect tabhi ho jab user neeche scroll kare)
                    const heroOffset = heroWrapper.offsetTop - window.innerHeight;
                    const currentOffset = currentScrollY - heroOffset;
                    
                    // Limit the movement range to prevent extreme jitter
                    const maxOffset = 300; 
                    const limitedOffset = Math.min(Math.max(currentOffset, 0), maxOffset);
                    const progress = limitedOffset / maxOffset; // 0 se 1 tak

                    cards.forEach((card, index) => {
                        // Har card ka thoda alag speed (stagger effect)
                        const speed = 0.5 + (index * 0.15);
                        let transform = '';

                        // Jabh hum scroll down kar rahe hain (Up/Down movement)
                        if (scrollDiff > 0) {
                            const yMove = progress * 60 * speed;
                            transform = `translateY(${yMove}px) rotateX(${progress * 4}deg)`;
                            card.style.transition = 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                        } 
                        // Jabh hum scroll up kar rahe hain (Left/Right movement)
                        else if (scrollDiff < 0) {
                            const xMove = (1 - progress) * 50 * speed;
                            transform = `translateX(${xMove}px) rotateY(${progress * 3}deg)`;
                            card.style.transition = 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                        } else {
                            // Default position
                            transform = `translateY(0) translateX(0) rotateX(0) rotateY(0)`;
                            card.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                        }

                        card.style.transform = transform;
                        card.style.willChange = 'transform'; // GPU Acceleration hint
                    });

                    lastScrollY = currentScrollY;
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true }); // Passive listener for better scroll performance
    }
});