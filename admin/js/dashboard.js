// ============================================================
// DASHBOARD.JS — Enhanced with Chart.js line/doughnut graphs
// No backend logic changes. All data is fetched from existing
// APIs and processed client-side for daily/weekly/monthly views.
// ============================================================

// ---- Clock & Date ----
function updateClock() {
  var now = new Date();
  var h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  var ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  var clockEl = document.getElementById('dashClock');
  if (clockEl) clockEl.textContent = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + ' ' + ampm;
  var dateEl = document.getElementById('dashDate');
  if (dateEl) dateEl.innerHTML = '<i class="fas fa-calendar-alt"></i> ' + now.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  var waveEl = document.getElementById('welcomeWave');
  if (waveEl) {
    var hr = now.getHours();
    waveEl.textContent = hr < 12 ? '\uD83D\uDC4B' : hr < 18 ? '\u2600\uFE0F' : '\uD83C\uDF19';
  }
}
updateClock();
setInterval(updateClock, 1000);

// ---- Chart.js Defaults ----
Chart.defaults.font.family = "'Inter', 'Segoe UI', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding = 16;
Chart.defaults.elements.line.tension = 0.35;
Chart.defaults.elements.line.borderWidth = 2.5;
Chart.defaults.elements.point.radius = 3;
Chart.defaults.elements.point.hoverRadius = 6;

// ---- Global chart instances (for destroy/rebuild on tab switch) ----
var chartInstances = {};

function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    chartInstances[id] = null;
  }
}

// ============================================================
// 1. STATS CARDS
// ============================================================
async function fetchStats() {
  try {
    var res = await fetch(BASE_URL + '/api/stats/admin', { headers: { Authorization: 'Bearer ' + token } });
    var json = await res.json();
    if (!json.success) return;
    var s = json.data;
    var cards = [
      { label: 'Total Leads', count: s.leads, icon: 'users', bg: '#e3f2fd', color: '#1565c0', link: 'pages/leads.html' },
      { label: 'Contacts', count: s.contacts, icon: 'address-book', bg: '#fff3e0', color: '#e65100', link: 'pages/contacts.html' },
      { label: 'Services', count: s.services, icon: 'concierge-bell', bg: '#e8f5e9', color: '#2e7d32', link: 'pages/services.html' },
      { label: 'Portfolio', count: s.portfolio, icon: 'images', bg: '#f3e5f5', color: '#6a1b9a', link: 'pages/portfolio.html' },
      { label: 'Case Studies', count: s.caseStudies, icon: 'book-open', bg: '#e0f7fa', color: '#00695c', link: 'pages/case-studies.html' },
      { label: 'Testimonials', count: s.testimonials, icon: 'comment-dots', bg: '#fce4ec', color: '#c62828', link: 'pages/testimonials.html' },
      { label: 'Blogs', count: s.blogs, icon: 'blog', bg: '#ede7f6', color: '#4527a0', link: 'pages/blogs.html' },
      { label: 'Quotes', count: s.quotes, icon: 'quote-right', bg: '#e8eaf6', color: '#283593', link: 'pages/quotes.html' }
    ];
    document.getElementById('statsGrid').innerHTML = cards.map(function(c) {
      return '<div class="stat-card">' +
        '<div class="stat-icon" style="background:' + c.bg + '; color:' + c.color + ';"><i class="fas fa-' + c.icon + '"></i></div>' +
        '<div class="stat-info"><div class="stat-number">' + c.count + '</div><div class="stat-label">' + c.label + '</div></div>' +
        '<a href="' + c.link + '" class="btn btn-sm">Manage</a></div>';
    }).join('');
  } catch (err) { console.error('Stats error:', err); }
}

// ============================================================
// 2. RECENT ACTIVITY
// ============================================================
async function fetchRecentActivity() {
  try {
    var res = await fetch(BASE_URL + '/api/leads', { headers: { Authorization: 'Bearer ' + token } });
    var json = await res.json();
    if (!json.success) return;
    var leads = json.data.slice(0, 5);
    var list = document.getElementById('activityList');
    if (leads.length === 0) { list.innerHTML = '<li style="text-align:center;color:#94a3b8;padding:2rem;">No recent activity yet.</li>'; return; }
    list.innerHTML = leads.map(function(lead) {
      return '<li>' +
        '<span class="activity-badge ' + lead.status + '">' + lead.status + '</span>' +
        '<span class="activity-text"><strong>' + lead.name + '</strong> submitted a lead for ' + (lead.serviceInterest || 'General') + '</span>' +
        '<span class="activity-time">' + timeAgo(lead.createdAt) + '</span></li>';
    }).join('');
  } catch (err) { console.error('Activity error:', err); }
}

function timeAgo(dateStr) {
  var diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
  return new Date(dateStr).toLocaleDateString();
}

// ============================================================
// 3. DATE BUCKETING HELPERS (client-side)
// ============================================================

// Returns the start-of-day Date for a given date
function startOfDay(d) {
  var r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

// Returns start-of-week (Monday)
function startOfWeek(d) {
  var r = startOfDay(d);
  var day = r.getDay();
  var diff = (day === 0 ? -6 : 1) - day;
  r.setDate(r.getDate() + diff);
  return r;
}

// Returns start-of-month
function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

// Key formaters
function dayKey(d) {
  var r = startOfDay(d);
  return r.getFullYear() + '-' + String(r.getMonth() + 1).padStart(2, '0') + '-' + String(r.getDate()).padStart(2, '0');
}

function weekKey(d) {
  var r = startOfWeek(d);
  return r.getFullYear() + '-W' + String(r.getMonth() + 1).padStart(2, '0') + '-' + String(r.getDate()).padStart(2, '0');
}

function monthKey(d) {
  var r = startOfMonth(d);
  return r.getFullYear() + '-' + String(r.getMonth() + 1).padStart(2, '0');
}

// Label formatters
function dayLabel(key) {
  var parts = key.split('-');
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function weekLabel(key) {
  var parts = key.split('-');
  return parts[1].replace('W', '') + '/' + parts[2];
}

function monthLabel(key) {
  var parts = key.split('-');
  var d = new Date(parts[0], parts[1] - 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

// Count items per bucket
function bucketItems(items, range) {
  var counts = {};
  var getKey = range === 'daily' ? dayKey : range === 'weekly' ? weekKey : monthKey;
  items.forEach(function(item) {
    var k = getKey(new Date(item.createdAt));
    counts[k] = (counts[k] || 0) + 1;
  });
  return counts;
}

// Generate sequential labels for a range from min date to now
function generateLabels(range) {
  var labels = [];
  var now = new Date();
  var cur;
  if (range === 'daily') {
    cur = new Date(now);
    cur.setDate(cur.getDate() - 29);
    for (var i = 0; i < 30; i++) {
      labels.push(dayKey(cur));
      cur.setDate(cur.getDate() + 1);
    }
  } else if (range === 'weekly') {
    cur = new Date(now);
    cur.setDate(cur.getDate() - (11 * 7));
    for (var i = 0; i < 12; i++) {
      labels.push(weekKey(cur));
      cur.setDate(cur.getDate() + 7);
    }
  } else {
    cur = new Date(now);
    cur.setMonth(cur.getMonth() - 11);
    for (var i = 0; i < 12; i++) {
      labels.push(monthKey(cur));
      cur.setMonth(cur.getMonth() + 1);
    }
  }
  return labels;
}

// Fill sparse data into label array
function fillData(labels, counts) {
  return labels.map(function(l) { return counts[l] || 0; });
}

// Format label for display
function formatLabel(key, range) {
  if (range === 'daily') return dayLabel(key);
  if (range === 'weekly') return weekLabel(key);
  return monthLabel(key);
}

// ============================================================
// 4. CHART BUILDERS
// ============================================================

var chartColors = {
  leads: { line: '#1565c0', fill: 'rgba(21,101,192,0.08)' },
  quotes: { line: '#283593', fill: 'rgba(40,53,147,0.08)' },
  contacts: { line: '#e65100', fill: 'rgba(230,81,0,0.08)' },
  combined: [
    { line: '#1565c0', fill: 'rgba(21,101,192,0.06)', label: 'Leads' },
    { line: '#283593', fill: 'rgba(40,53,147,0.06)', label: 'Quotes' },
    { line: '#e65100', fill: 'rgba(230,81,0,0.06)', label: 'Contacts' }
  ]
};

function buildLineChart(canvasId, labels, datasets, chartKey) {
  destroyChart(canvasId);
  var ctx = document.getElementById(canvasId);
  if (!ctx) return;
  chartInstances[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: datasets.length > 1 },
        tooltip: {
          backgroundColor: '#0f172a',
          titleColor: '#fff',
          bodyColor: '#cbd5e1',
          cornerRadius: 8,
          padding: 10
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxRotation: 45, color: '#94a3b8', font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0,0,0,0.04)' },
          ticks: { color: '#94a3b8', stepSize: 1 }
        }
      }
    }
  });
}

// ============================================================
// 5. DATA FETCHING FOR CHARTS
// ============================================================

var allLeads = [];
var allQuotes = [];
var allContacts = [];

async function fetchChartData() {
  try {
    var [leadsRes, quotesRes, contactsRes] = await Promise.all([
      fetch(BASE_URL + '/api/leads', { headers: { Authorization: 'Bearer ' + token } }),
      fetch(BASE_URL + '/api/quote-requests', { headers: { Authorization: 'Bearer ' + token } }),
      fetch(BASE_URL + '/api/contacts', { headers: { Authorization: 'Bearer ' + token } })
    ]);
    var leadsJson = await leadsRes.json();
    var quotesJson = await quotesRes.json();
    var contactsJson = await contactsRes.json();

    allLeads = leadsJson.success ? leadsJson.data : [];
    allQuotes = quotesJson.success ? quotesJson.data : [];
    allContacts = contactsJson.success ? contactsJson.data : [];

    // Build default daily charts
    updateOverviewChart('daily');
    updateLeadsChart('daily');
    updateQuotesChart('daily');
  } catch (err) { console.error('Chart data error:', err); }
}

function updateOverviewChart(range) {
  var labels = generateLabels(range);
  var displayLabels = labels.map(function(l) { return formatLabel(l, range); });
  var ld = fillData(labels, bucketItems(allLeads, range));
  var qt = fillData(labels, bucketItems(allQuotes, range));
  var ct = fillData(labels, bucketItems(allContacts, range));
  var sets = chartColors.combined.map(function(c, i) {
    return {
      label: c.label,
      data: [ld, qt, ct][i],
      borderColor: c.line,
      backgroundColor: c.fill,
      fill: true,
      pointBackgroundColor: c.line
    };
  });
  buildLineChart('overviewChart', displayLabels, sets, 'overview');
}

function updateLeadsChart(range) {
  var labels = generateLabels(range);
  var displayLabels = labels.map(function(l) { return formatLabel(l, range); });
  var ld = fillData(labels, bucketItems(allLeads, range));
  buildLineChart('leadsChart', displayLabels, [{
    label: 'Leads',
    data: ld,
    borderColor: chartColors.leads.line,
    backgroundColor: chartColors.leads.fill,
    fill: true,
    pointBackgroundColor: chartColors.leads.line
  }], 'leads');
}

function updateQuotesChart(range) {
  var labels = generateLabels(range);
  var displayLabels = labels.map(function(l) { return formatLabel(l, range); });
  var qt = fillData(labels, bucketItems(allQuotes, range));
  buildLineChart('quotesChart', displayLabels, [{
    label: 'Quotes',
    data: qt,
    borderColor: chartColors.quotes.line,
    backgroundColor: chartColors.quotes.fill,
    fill: true,
    pointBackgroundColor: chartColors.quotes.line
  }], 'quotes');
}

// ============================================================
// 6. TAB SWITCHING
// ============================================================
function setupTabs(containerId, updateFn) {
  var container = document.getElementById(containerId);
  if (!container) return;
  container.addEventListener('click', function(e) {
    var btn = e.target.closest('.chart-tab');
    if (!btn) return;
    container.querySelectorAll('.chart-tab').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    updateFn(btn.getAttribute('data-range'));
  });
}

// ============================================================
// 7. INIT
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
  fetchStats();
  fetchRecentActivity();
  fetchChartData();
  setupTabs('chartTabs', updateOverviewChart);
  setupTabs('leadsChartTabs', updateLeadsChart);
  setupTabs('quotesChartTabs', updateQuotesChart);
});
