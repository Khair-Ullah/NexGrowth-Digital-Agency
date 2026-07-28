document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('blogGrid');

  try {
    const res = await fetch(`${API_BASE_URL}/api/blogs`);
    const data = await res.json();
    if (data.success) {
      grid.innerHTML = data.data.map(blog => `
        <div class="blog-card">
          <div style="overflow:hidden;">
            ${blog.featuredImage
              ? `<img src="${API_BASE_URL}${blog.featuredImage}" alt="${escapeHTML(blog.title)}" class="blog-image">`
              : '<div style="height:240px; background:#f0f7ff; display:flex; align-items:center; justify-content:center; color:#003366;"><i class="fas fa-blog" style="font-size:3rem;"></i></div>'
            }
          </div>
          <div class="blog-content">
            <h3>${escapeHTML(blog.title)}</h3>
            <p class="blog-meta">${formatDate(blog.createdAt)} • By ${escapeHTML(blog.author)}</p>
            <p class="blog-excerpt">${escapeHTML(blog.excerpt)}</p>
            <a href="blog-detail.html?slug=${blog.slug}" class="btn">Read More</a>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    grid.innerHTML = '<p class="text-center text-error">Failed to load blogs.</p>';
  }
});
