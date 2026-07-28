document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const container = document.getElementById('caseDetail');

  showLoading('caseDetail', 'Loading case study...');

  if (!id) {
    showError('caseDetail', 'No case study selected.');
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/case-studies/${id}`);

    if (!res.ok) throw new Error(`HTTP Error ${res.status}`);

    const data = await res.json();

    if (data.success && data.data) {
      const cs = data.data;
      const safeTitle = escapeHTML(cs.title);
      const safeClient = escapeHTML(cs.client);
      const safeIndustry = escapeHTML(cs.industry);
      const safeProblem = escapeHTML(cs.problem);
      const safeStrategy = escapeHTML(cs.strategy);
      const safeResults = escapeHTML(cs.results);

      container.innerHTML = `
        <div class="hero-grid">
          <div class="hero-text">
            <div class="featured-tag">Case Study</div>
            <h1>${safeTitle}</h1>
            <div class="meta-row">
              <div class="meta-item">
                <i class="fas fa-building"></i>
                <strong>Client:</strong> <span>${safeClient}</span>
              </div>
              <div class="meta-item">
                <i class="fas fa-industry"></i>
                <strong>Industry:</strong> <span>${safeIndustry}</span>
              </div>
            </div>
            <p>${safeProblem}</p>
            <div class="hero-buttons">
              <a href="contact.html" class="btn-cta-primary"><i class="fas fa-rocket"></i> Let's Achieve Similar Results</a>
              <a href="case-studies.html" class="btn-cta-outline"><i class="fas fa-arrow-left"></i> Back to Case Studies</a>
            </div>
          </div>
          <div class="hero-image-wrapper">
            ${cs.image ? `<img src="${API_BASE_URL}${cs.image}" alt="${safeTitle}" loading="lazy">` : '<div class="img-placeholder">No Image</div>'}
          </div>
        </div>

        <div class="case-content-wrapper">
          <div class="detail-section">
            <h3><i class="fas fa-lightbulb"></i> Our Strategy</h3>
            <p>${safeStrategy}</p>
          </div>

          ${safeResults ? `
            <div class="detail-section result-highlight">
              <h3><i class="fas fa-chart-line"></i> The Results</h3>
              <div class="result-box">
                <strong><i class="fas fa-trophy"></i> Key Results:</strong> <span>${safeResults}</span>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    } else {
      showError('caseDetail', 'Case study not found.');
    }
  } catch (err) {
    showError('caseDetail', 'Error loading case study. Please try again later.');
  }
});
