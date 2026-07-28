document.addEventListener('DOMContentLoaded', () => {

  const LOADING_HTML = '<div class="loading-state"><div class="spinner"></div><p>Loading...</p></div>';

  ['homeServicesGrid', 'homePortfolioGrid', 'homeCaseStudiesGrid'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = LOADING_HTML;
  });

  Promise.allSettled([
    fetchPublicStats(),
    fetchHomeServices(),
    fetchHomePortfolio(),
    fetchHomeCaseStudies()
  ]).then(() => {
    document.querySelectorAll('.services-grid, .portfolio-grid, .case-grid').forEach(grid => {
      if (grid.children.length > 0) grid.classList.add('active');
    });
  });
});

function animateCounter(el, target, duration, prefix, suffix, decimals) {
  prefix = prefix || '';
  suffix = suffix || '';
  decimals = decimals || 0;
  duration = duration || 1800;
  var startTime = performance.now();
  function update(now) {
    var elapsed = now - startTime;
    var progress = Math.min(elapsed / duration, 1);
    var eased = 1 - Math.pow(1 - progress, 3);
    var current = target * eased;
    el.textContent = prefix + current.toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

async function fetchPublicStats() {
  try {
    var res = await fetch(API_BASE_URL + '/api/stats/public');
    if (!res.ok) throw new Error('Stats unavailable');
    var data = await res.json();
    if (!data.success) return;
    var s = data.data;

    var growthNum = document.querySelector('#stat-growth .stat-number');
    if (growthNum) animateCounter(growthNum, s.growth, 2000, '', '', 0);

    var donutChart = document.getElementById('donut-chart');
    var donutLabel = document.getElementById('donut-label');
    if (donutChart && donutLabel) {
      var pct = s.satisfaction || 0;
      donutChart.style.background = 'conic-gradient(#00b4d8 0% ' + pct + '%, #e9ecef ' + pct + '% 100%)';
      animateCounter(donutLabel, pct, 2000, '', '%', 0);
    }

    var trafficNum = document.querySelector('#stat-traffic .stat-number');
    if (trafficNum) animateCounter(trafficNum, s.traffic, 2000, '', '', 0);
    var trafficSuffix = document.querySelector('#stat-traffic .stat-suffix');
    if (trafficSuffix) trafficSuffix.textContent = s.traffic >= 1000 ? 'K' : '';

    var leadsNum = document.querySelector('#stat-leads .stat-number');
    if (leadsNum) animateCounter(leadsNum, s.leads, 2000, '', '', 0);
    var leadsSuffix = document.querySelector('#stat-leads .stat-suffix');
    if (leadsSuffix) leadsSuffix.textContent = s.leads >= 1000 ? 'K' : '';

    var roiNum = document.querySelector('#stat-roi .stat-number');
    if (roiNum) animateCounter(roiNum, parseFloat(s.roi) || 0, 2000, '', '', 1);
  } catch (err) {
    console.error('Stats fetch error:', err);
  }
}

async function fetchHomeServices() {
  var grid = document.getElementById('homeServicesGrid');
  try {
    var res = await fetch(API_BASE_URL + '/api/services');
    var data = await res.json();
    if (!data.success || !grid) return;
    var items = data.data.slice(0, 3);
    if (items.length === 0) {
      grid.innerHTML = '<p class="text-center text-muted" style="grid-column:1/-1;">No services available yet.</p>';
      return;
    }
    grid.innerHTML = items.map(function(s) {
      var img = s.image
        ? '<div class="service-img-wrapper"><img loading="lazy" src="' + API_BASE_URL + s.image + '" alt="' + escapeHTML(s.title) + '" class="service-img" onerror="this.style.display=\'none\'"></div>'
        : '<div class="service-img-wrapper service-img-placeholder"><i class="' + (s.icon || 'fas fa-cog') + ' service-icon"></i></div>';
      return '<div class="service-card-enhanced">' + img + '<div class="service-body"><h3>' + escapeHTML(s.title) + '</h3><p>' + escapeHTML(s.description.substring(0, 80)) + '...</p><a href="service-detail.html?slug=' + s.slug + '" class="btn">Learn More &rarr;</a></div></div>';
    }).join('');
  } catch (err) {
    if (grid) grid.innerHTML = '<p class="text-center text-error" style="grid-column:1/-1;">Failed to load services.</p>';
  }
}

async function fetchHomePortfolio() {
  var grid = document.getElementById('homePortfolioGrid');
  try {
    var res = await fetch(API_BASE_URL + '/api/portfolio');
    var data = await res.json();
    if (!data.success || !grid) return;
    var items = data.data.slice(0, 3);
    if (items.length === 0) {
      grid.innerHTML = '<p class="text-center text-muted" style="grid-column:1/-1;">No portfolio items yet.</p>';
      return;
    }
    grid.innerHTML = items.map(function(p) {
      var img = p.projectImage
        ? '<img loading="lazy" src="' + API_BASE_URL + p.projectImage + '" alt="' + escapeHTML(p.title) + '" class="portfolio-image" onerror="this.style.display=\'none\'">'
        : '<div class="portfolio-placeholder">No Image</div>';
      return '<div class="portfolio-card">' + img + '<h3>' + escapeHTML(p.title) + '</h3><p><strong>Client:</strong> ' + escapeHTML(p.clientName) + '</p><p><strong>Industry:</strong> ' + escapeHTML(p.industry) + '</p><a href="portfolio-detail.html?id=' + p._id + '" class="btn">View Details</a></div>';
    }).join('');
  } catch (err) {
    if (grid) grid.innerHTML = '<p class="text-center text-error" style="grid-column:1/-1;">Failed to load portfolio.</p>';
  }
}

async function fetchHomeCaseStudies() {
  var grid = document.getElementById('homeCaseStudiesGrid');
  try {
    var res = await fetch(API_BASE_URL + '/api/case-studies');
    var data = await res.json();
    if (!data.success || !grid) return;
    var items = data.data.slice(0, 3);
    if (items.length === 0) {
      grid.innerHTML = '<p class="text-center text-muted" style="grid-column:1/-1;">No case studies yet.</p>';
      return;
    }
    grid.innerHTML = items.map(function(c) {
      var img = c.image
        ? '<img loading="lazy" src="' + API_BASE_URL + c.image + '" alt="' + escapeHTML(c.title) + '" class="case-image" onerror="this.style.display=\'none\'">'
        : '<div class="case-placeholder">No Image</div>';
      return '<div class="case-card">' + img + '<h3>' + escapeHTML(c.title) + '</h3><p><strong>Client:</strong> ' + escapeHTML(c.client) + '</p><p><strong>Industry:</strong> ' + escapeHTML(c.industry) + '</p><p class="case-results">&#10003; ' + escapeHTML(c.results) + '</p><a href="case-study-detail.html?id=' + c._id + '" class="btn">Read Full Case</a></div>';
    }).join('');
  } catch (err) {
    if (grid) grid.innerHTML = '<p class="text-center text-error" style="grid-column:1/-1;">Failed to load case studies.</p>';
  }
}
