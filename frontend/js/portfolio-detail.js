document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const container = document.getElementById('portfolioDetail');

  showLoading('portfolioDetail', 'Loading portfolio details...');

  if (!id) {
    showError('portfolioDetail', 'No project specified in the URL.');
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/portfolio/${id}`);

    if (!res.ok) throw new Error(`HTTP Error ${res.status}`);

    const data = await res.json();

    if (data.success && data.data) {
      const p = data.data;
      const safeTitle = escapeHTML(p.title);
      const safeClient = escapeHTML(p.clientName);
      const safeIndustry = escapeHTML(p.industry);
      const safeCategory = escapeHTML(p.category);
      const safeDesc = escapeHTML(p.description);
      const safeResults = escapeHTML(p.results);
      const safeLiveUrl = safeUrl(p.liveUrl);

      container.innerHTML = `
        <div class="hero-grid">
          <div class="hero-text">
            <div class="featured-tag">Featured Project</div>
            <h1>${safeTitle}</h1>
            <div class="meta-row">
              <div class="meta-item">
                <i class="fas fa-briefcase"></i>
                <strong>Client:</strong> <span>${safeClient}</span>
              </div>
              <div class="meta-item">
                <i class="fas fa-heart"></i>
                <strong>Industry:</strong> <span>${safeIndustry}</span>
              </div>
              <div class="meta-item">
                <i class="fas fa-code-branch"></i>
                <strong>Category:</strong> <span>${safeCategory}</span>
              </div>
            </div>
            <p>${safeDesc}</p>
            ${safeResults ? `<div class="result-box"><strong>Results:</strong> <span>${safeResults}</span></div>` : ''}
            <div class="hero-buttons">
              ${safeLiveUrl ? `<a href="${safeLiveUrl}" target="_blank" rel="noopener noreferrer" class="btn-cta-primary">Visit Live Project</a>` : ''}
              <a href="portfolio.html" class="btn-cta-outline"><i class="fas fa-arrow-left"></i> Back to Portfolio</a>
            </div>
          </div>
          <div class="hero-image-wrapper">
            ${p.projectImage ? `<img src="${API_BASE_URL}${p.projectImage}" alt="${safeTitle}" loading="lazy">` : '<div class="img-placeholder">No Image</div>'}
          </div>
        </div>
      `;
    } else {
      showError('portfolioDetail', 'Project not found in database.');
    }
  } catch (err) {
    showError('portfolioDetail', 'Error loading project. Please try again later.');
  }
});
