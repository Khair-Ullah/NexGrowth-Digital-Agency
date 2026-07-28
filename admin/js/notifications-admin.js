// Token and BASE_URL provided by admin-commen.js

var allNotifications = [];

function escapeHtml(text) {
  return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function timeAgo(date) {
  var now = Date.now();
  var diff = now - new Date(date).getTime();
  var mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return mins + 'm ago';
  var hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  var days = Math.floor(hrs / 24);
  if (days < 7) return days + 'd ago';
  return new Date(date).toLocaleDateString();
}

async function loadNotifications() {
  try {
    var res = await fetch(BASE_URL + '/api/notifications', {
      headers: getAuthHeaders()
    });
    var data = await res.json();
    if (data.success) {
      allNotifications = data.data;
      renderNotifications(data.data);
      updateBadges();
    }
  } catch (err) { console.error(err); }
}

function renderNotifications(list) {
  if (!list.length) {
    document.getElementById('notifBody').innerHTML = '<tr><td colspan="6" style="text-align:center;padding:3rem;color:#94a3b8;"><i class="fas fa-inbox" style="font-size:2rem;display:block;margin-bottom:0.5rem;"></i>No notifications yet.<br>Replies from users will appear here.</td></tr>';
    return;
  }

  document.getElementById('notifBody').innerHTML = list.map(function(n) {
    var dotStyle = n.isRead ? 'visibility:hidden' : '';
    return '<tr style="' + (n.isRead ? '' : 'background:#f0f9ff;') + '">' +
      '<td data-label="" style="width:35px;"><span style="display:inline-block;width:9px;height:9px;background:#3b82f6;border-radius:50%;' + dotStyle + '"></span></td>' +
      '<td data-label="From">' + escapeHtml(n.senderName) + '</td>' +
      '<td data-label="Email">' + escapeHtml(n.senderEmail) + '</td>' +
      '<td data-label="Subject">' + escapeHtml(n.subject) + '</td>' +
      '<td data-label="Date">' + timeAgo(n.createdAt) + '</td>' +
      '<td data-label="Actions">' +
        '<button class="btn btn-sm" style="padding:0.3rem 0.7rem;font-size:0.78rem;margin-right:4px;" onclick="viewEmail(\'' + n._id + '\')"><i class="fas fa-eye"></i></button>' +
        '<button class="btn btn-sm" style="padding:0.3rem 0.7rem;font-size:0.78rem;background:#ef4444;" onclick="deleteNotification(\'' + n._id + '\')"><i class="fas fa-trash"></i></button>' +
      '</td>' +
    '</tr>';
  }).join('');
}

function updateBadges() {
  var unread = allNotifications.filter(function(n) { return !n.isRead; }).length;
  var sidebarBadge = document.getElementById('sidebarBadge');
  var headerBadge = document.getElementById('headerBadge');

  if (unread > 0) {
    sidebarBadge.textContent = unread;
    sidebarBadge.style.display = 'inline';
    headerBadge.textContent = unread + ' unread';
    headerBadge.style.display = 'inline';
  } else {
    sidebarBadge.style.display = 'none';
    headerBadge.style.display = 'none';
  }

  // Update navbar badge (shared across all admin pages)
  var navBadge = document.getElementById('notifNavBadge');
  if (navBadge) {
    if (unread > 0) {
      navBadge.textContent = unread;
      navBadge.style.display = 'inline';
    } else {
      navBadge.style.display = 'none';
    }
  }
}

async function viewEmail(id) {
  var n = allNotifications.find(function(x) { return x._id === id; });
  if (!n) return;

  document.getElementById('emailDetail').innerHTML =
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.8rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:1rem;margin-bottom:1rem;">' +
      '<div><span style="font-size:0.75rem;color:#94a3b8;display:block;">From</span><span style="font-weight:600;font-size:0.9rem;color:#1e293b;">' + escapeHtml(n.senderName) + '</span></div>' +
      '<div><span style="font-size:0.75rem;color:#94a3b8;display:block;">Email</span><span style="font-weight:600;font-size:0.9rem;color:#1e293b;">' + escapeHtml(n.senderEmail) + '</span></div>' +
      '<div style="grid-column:1/3;"><span style="font-size:0.75rem;color:#94a3b8;display:block;">Subject</span><span style="font-weight:600;font-size:0.9rem;color:#1e293b;">' + escapeHtml(n.subject) + '</span></div>' +
      '<div style="grid-column:1/3;"><span style="font-size:0.75rem;color:#94a3b8;display:block;">Date</span><span style="font-size:0.85rem;color:#475569;">' + new Date(n.createdAt).toLocaleString() + '</span></div>' +
    '</div>' +
    '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:1rem;white-space:pre-wrap;font-size:0.9rem;line-height:1.7;color:#334155;">' +
      escapeHtml(n.body || 'No content') +
    '</div>';

  document.getElementById('emailModal').style.display = 'block';

  // Mark as read
  if (!n.isRead) {
    try {
      await fetch(BASE_URL + '/api/notifications/' + id + '/read', {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      n.isRead = true;
      renderNotifications(allNotifications);
      updateBadges();
    } catch (err) { console.error(err); }
  }
}

function closeEmailModal() {
  document.getElementById('emailModal').style.display = 'none';
}

async function deleteNotification(id) {
  if (!confirm('Delete this notification?')) return;
  try {
    await fetch(BASE_URL + '/api/notifications/' + id, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    allNotifications = allNotifications.filter(function(n) { return n._id !== id; });
    renderNotifications(allNotifications);
    updateBadges();
  } catch (err) { console.error(err); }
}

async function markAllAsRead() {
  try {
    await fetch(BASE_URL + '/api/notifications/mark-all-read', {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    allNotifications.forEach(function(n) { n.isRead = true; });
    renderNotifications(allNotifications);
    updateBadges();
  } catch (err) { console.error(err); }
}

// Close modal on outside click
window.addEventListener('click', function(e) {
  var modal = document.getElementById('emailModal');
  if (e.target === modal) closeEmailModal();
});

loadNotifications();
