document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('servicesGrid');

  try {
    const res = await fetch(`${API_BASE_URL}/api/services`);
    const data = await res.json();
    if (data.success) {
      grid.innerHTML = data.data.map(service => `
        <div class="service-card-enhanced">
          ${service.image ? `
            <div class="service-img-wrapper">
              <img src="${API_BASE_URL}${service.image}" alt="${escapeHTML(service.title)}" class="service-img" onerror="this.style.display='none'">
            </div>
          ` : `
            <div class="service-img-wrapper service-img-placeholder">
              <i class="${service.icon || 'fas fa-cog'} service-icon"></i>
            </div>
          `}
          <div class="service-body">
            <h3>${escapeHTML(service.title)}</h3>
            <p>${escapeHTML(service.description.substring(0, 100))}...</p>
            <a href="service-detail.html?slug=${service.slug}" class="btn">Learn More →</a>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    grid.innerHTML = '<p class="text-center text-error" style="padding:2rem;">Failed to load services. Please try again later.</p>';
  }
});
