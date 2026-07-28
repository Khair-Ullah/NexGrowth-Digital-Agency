document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('caseStudiesGrid');

  showLoading('caseStudiesGrid', 'Loading case studies...');

  try {
    const res = await fetch(`${API_BASE_URL}/api/case-studies`);

    if (!res.ok) throw new Error(`HTTP Error ${res.status}`);

    const data = await res.json();

    if (data.success && data.data && data.data.length > 0) {
      grid.innerHTML = data.data.map(cs => `
        <div class="service-card-enhanced">
          ${cs.image ? `
            <div class="service-img-wrapper">
              <img src="${API_BASE_URL}${cs.image}" alt="${escapeHTML(cs.title)}" class="service-img" loading="lazy" onerror="this.style.display='none'">
            </div>
          ` : `
            <div class="service-img-wrapper service-img-placeholder">
              <i class="fas fa-briefcase service-icon"></i>
            </div>
          `}
          <div class="service-body">
            <h3>${escapeHTML(cs.title)}</h3>
            <p><strong style="color:#003366;">Client:</strong> ${escapeHTML(cs.client)} &nbsp;|&nbsp; <strong style="color:#003366;">Industry:</strong> ${escapeHTML(cs.industry)}</p>
            ${cs.results ? `<p style="color:#00a8a8; font-weight:600;"><i class="fas fa-chart-line"></i> ${escapeHTML(cs.results)}</p>` : ''}
            <a href="case-study-detail.html?id=${cs._id}" class="btn">Read Full Case →</a>
          </div>
        </div>
      `).join('');
    } else {
      grid.innerHTML = '<p class="text-center text-muted" style="padding:3rem; grid-column:1/-1;">No case studies found.</p>';
    }
  } catch (err) {
    grid.innerHTML = '<p class="text-center text-error" style="padding:2rem; grid-column:1/-1;">Failed to load case studies. Please try again later.</p>';
  }
});
