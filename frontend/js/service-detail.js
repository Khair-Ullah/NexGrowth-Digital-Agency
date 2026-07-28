document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug');
  const container = document.getElementById('serviceDetail');

  if (!slug) {
    container.innerHTML = '<p class="text-center" style="padding:2rem;">No service specified.</p>';
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/services/slug/${slug}`);
    const data = await res.json();
    if (data.success) {
      const s = data.data;
      const safeTitle = escapeHTML(s.title);
      const safeDesc = escapeHTML(s.description);
      const safeCta = s.ctaText || 'Get a Quote';

      container.innerHTML = `
        <div class="hero-grid">
          <div class="hero-text">
            <div class="featured-tag">Our Service</div>
            <h1>${safeTitle}</h1>
            <p>${safeDesc}</p>
            <div class="hero-buttons">
              <a href="contact.html" class="btn-cta-primary">${safeCta}</a>
              <a href="services.html" class="btn-cta-outline"><i class="fas fa-arrow-left"></i> Back to Services</a>
            </div>
          </div>
          <div class="hero-image-wrapper">
            ${s.image ? `<img src="${API_BASE_URL}${s.image}" alt="${safeTitle}" loading="lazy">` : '<div class="img-placeholder">No Image</div>'}
          </div>
        </div>

        <div class="service-content-wrapper">
          ${s.benefits && s.benefits.length > 0 ? `
            <div class="detail-section">
              <h3>Benefits</h3>
              <ul class="detail-list">
                ${s.benefits.map(b => `<li>${escapeHTML(b)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          ${s.process && s.process.length > 0 ? `
            <div class="detail-section">
              <h3>Our Process</h3>
              <div class="process-grid">
                ${s.process.map(p => `
                  <div class="process-card">
                    <div class="process-icon"><i class="fas fa-cogs"></i></div>
                    <h3>${escapeHTML(p.step)}</h3>
                    <p>${escapeHTML(p.description)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${s.pricing && s.pricing.length > 0 ? `
            <div class="detail-section">
              <h3>Pricing</h3>
              <div class="pricing-grid">
                ${s.pricing.map(p => `
                  <div class="pricing-card">
                    <h4>${escapeHTML(p.name)}</h4>
                    <p class="price">${escapeHTML(p.price)}</p>
                    <ul>
                      ${p.features.map(f => `<li>${escapeHTML(f)}</li>`).join('')}
                    </ul>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    } else {
      container.innerHTML = '<p class="text-center" style="padding:2rem; color:red;">Service not found.</p>';
    }
  } catch (err) {
    container.innerHTML = '<p class="text-center" style="padding:2rem; color:red;">Error loading service. Please try again later.</p>';
  }
});
