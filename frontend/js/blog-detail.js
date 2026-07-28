document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug');
  const container = document.getElementById('blogDetail');

  if (!slug) {
    container.innerHTML = '<h2 class="container">No blog specified.</h2>';
    return;
  }

  showLoading('blogDetail', 'Loading blog...');

  try {
    const res = await fetch(`${API_BASE_URL}/api/blogs/slug/${slug}`);
    if (!res.ok) throw new Error('Blog not found');
    const data = await res.json();
    if (data.success) {
      const b = data.data;
      container.innerHTML = `
        <article class="blog-detail-wrapper" style="max-width:800px; margin:auto;">
          <h1 class="blog-detail-title">${escapeHTML(b.title)}</h1>
          <div class="blog-detail-meta">
            <span><i class="fas fa-calendar-alt"></i> ${formatDate(b.createdAt)}</span>
            <span><i class="fas fa-user"></i> ${escapeHTML(b.author || 'Admin')}</span>
          </div>
          ${b.featuredImage ? `<div class="blog-detail-hero"><img src="${API_BASE_URL}${b.featuredImage}" alt="${escapeHTML(b.title)}"></div>` : ''}
          <div class="blog-detail-content">${b.content}</div>
          <a href="blog.html" class="btn" style="background:var(--primary-dark); margin-top:2rem; display:inline-block; padding:0.7rem 2rem; color:white; text-decoration:none; border-radius:50px;">&larr; Back to Blogs</a>
        </article>
      `;
    } else {
      container.innerHTML = '<h2 class="container">Blog not found.</h2>';
    }
  } catch (err) {
    container.innerHTML = '<h2 class="container" style="color:red;">Error loading blog.</h2>';
  }
});
