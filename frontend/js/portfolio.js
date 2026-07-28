document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('portfolioGrid');

  try {
    const res = await fetch(`${API_BASE_URL}/api/portfolio`);
    const data = await res.json();
    if (data.success) {
      grid.innerHTML = data.data.map(item => `
        <div class="portfolio-card">
          ${item.projectImage ? `<img src="${API_BASE_URL}${item.projectImage}" alt="${escapeHTML(item.title)}" class="portfolio-image">` : '<div class="portfolio-placeholder">No Image</div>'}
          <h3>${escapeHTML(item.title)}</h3>
          <p><strong>Client:</strong> ${escapeHTML(item.clientName)}</p>
          <p><strong>Industry:</strong> ${escapeHTML(item.industry)}</p>
          <a href="portfolio-detail.html?id=${item._id}" class="btn">View Details</a>
        </div>
      `).join('');
    }
  } catch (err) {
    grid.innerHTML = '<p class="text-center text-error">Failed to load portfolio.</p>';
  }
});
