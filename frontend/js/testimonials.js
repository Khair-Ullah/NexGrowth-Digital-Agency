document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('testimonialsGrid');

  try {
    const res = await fetch(`${API_BASE_URL}/api/testimonials`);
    const data = await res.json();
    if (data.success) {
      grid.innerHTML = data.data.map(t => `
        <div class="testimonial-card">
          ${t.photo ? `<img src="${t.photo}" alt="${escapeHTML(t.clientName)}" class="testimonial-photo">` : `<div class="testimonial-placeholder">${escapeHTML(t.clientName[0])}</div>`}
          <div class="stars">${'⭐'.repeat(t.rating)}</div>
          <p class="feedback">"${escapeHTML(t.feedback)}"</p>
          <h4>${escapeHTML(t.clientName)}</h4>
          <span class="company">${escapeHTML(t.company)}</span>
          ${t.verified ? '<span class="verified-badge">Verified Client</span>' : ''}
        </div>
      `).join('');
    }
  } catch (err) {
    grid.innerHTML = '<p class="text-center text-error">Failed to load testimonials.</p>';
  }
});
