// ==========================================================
// PARALLAX SCROLLING EFFECTS
// - Hero section: background image drifts slower than scroll
// - About image: subtle vertical drift as it passes the viewport
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {

  // Respect users who've asked their OS for reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const hero = document.querySelector('.hero-section');
  const aboutImg = document.querySelector('.about-image-wrapper img');

  // Skip entirely on small screens — parallax reads as jank on mobile
  // scroll and mobile browsers don't handle fixed/large backgrounds well.
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;

    // --- Hero background parallax ---
    if (hero && !isMobile) {
      const rect = hero.getBoundingClientRect();
      // Only bother updating while the hero is anywhere near the viewport
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const speed = 0.35; // lower = background moves slower/subtler
        hero.style.backgroundPosition = `center ${scrollY * speed}px`;
      }
    }

    // --- About image parallax ---
    if (aboutImg) {
      const rect = aboutImg.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        // progress: 0 when entering from bottom, 1 when leaving at top
        const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        const offset = (progress - 0.5) * 40; // roughly -20px to +20px drift
        aboutImg.style.setProperty('--parallax-offset', `${offset}px`);
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateParallax);

  updateParallax(); // run once on load so it's not stuck at defaults
});
