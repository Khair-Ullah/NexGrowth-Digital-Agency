// ========================================
// GLOBAL ADMIN UTILITIES & TOKEN MANAGEMENT
// ========================================

const BASE_URL = 'http://localhost:5000';

// ========================================
// Toast notification system
// ========================================
function toast(message, type) {
  type = type || 'success';
  var colors = {
    success: { bg: '#10b981', icon: 'fas fa-check-circle' },
    error:   { bg: '#ef4444', icon: 'fas fa-times-circle' },
    warning: { bg: '#f59e0b', icon: 'fas fa-exclamation-circle' },
    info:    { bg: '#3b82f6', icon: 'fas fa-info-circle' }
  };
  var c = colors[type] || colors.success;

  var container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = 'position:fixed;top:1.2rem;right:1.2rem;z-index:999999;display:flex;flex-direction:column;gap:0.6rem;pointer-events:none;';
    document.body.appendChild(container);
  }

  var el = document.createElement('div');
  el.style.cssText = 'pointer-events:auto;display:flex;align-items:center;gap:0.6rem;background:#fff;padding:0.8rem 1.2rem;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,0.12);border-left:4px solid ' + c.bg + ';min-width:280px;max-width:400px;transform:translateX(120%);transition:transform 0.35s cubic-bezier(0.4,0,0.2,1),opacity 0.3s;opacity:1;font-size:0.88rem;color:#1e293b;font-weight:500;';
  el.innerHTML = '<i class="' + c.icon + '" style="color:' + c.bg + ';font-size:1.1rem;flex-shrink:0;"></i><span style="flex:1;">' + message + '</span>';

  container.appendChild(el);

  // Slide in
  requestAnimationFrame(function() {
    el.style.transform = 'translateX(0)';
  });

  // Auto remove after 3.5s
  setTimeout(function() {
    el.style.transform = 'translateX(120%)';
    el.style.opacity = '0';
    setTimeout(function() { el.remove(); }, 400);
  }, 3500);
}

// Persist toast across page reloads
function toastAndSave(message, type) {
  try {
    sessionStorage.setItem('pendingToast', JSON.stringify({ message: message, type: type || 'success' }));
  } catch (e) {}
}

// Show any pending toast after page load
function replayPendingToast() {
  try {
    var raw = sessionStorage.getItem('pendingToast');
    if (raw) {
      sessionStorage.removeItem('pendingToast');
      var data = JSON.parse(raw);
      if (data && data.message) {
        setTimeout(function() { toast(data.message, data.type); }, 300);
      }
    }
  } catch (e) {}
}

// ========================================
// Token helpers
// ========================================
function getToken() {
  return localStorage.getItem('adminToken');
}

function setToken(t) {
  localStorage.setItem('adminToken', t);
}

function clearToken() {
  localStorage.removeItem('adminToken');
}

function parseJWT(str) {
  try {
    var parts = str.split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(atob(parts[1]));
  } catch (e) {
    return null;
  }
}

function isTokenExpired(tokenStr) {
  var payload = parseJWT(tokenStr);
  if (!payload || !payload.exp) return true;
  // exp is in seconds
  return (payload.exp * 1000) < Date.now();
}

function getTokenRemainingMs(tokenStr) {
  var payload = parseJWT(tokenStr);
  if (!payload || !payload.exp) return 0;
  return (payload.exp * 1000) - Date.now();
}

// ========================================
// Initialize token
// ========================================
let token = getToken();

if (token && isTokenExpired(token)) {
  clearToken();
  token = null;
  window.location.href = '/admin/login.html?reason=expired';
}

if (!token) {
  // Only redirect if not already on login page
  if (window.location.pathname.indexOf('login.html') === -1) {
    window.location.href = '/admin/login.html?reason=unauthorized';
  }
}

// ========================================
// Auth headers helper
// ========================================
function getAuthHeaders(extra = {}) {
  return {
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
    ...extra
  };
}

// ========================================
// Auto-redirect before token expires
// ========================================
function scheduleExpiryRedirect() {
  if (!token) return;
  var msLeft = getTokenRemainingMs(token);
  if (msLeft <= 0) {
    clearToken();
    window.location.href = '/admin/login.html?reason=expired';
    return;
  }
  // Warn 2 minutes before expiry
  var warnMs = Math.max(msLeft - 120000, 5000);
  setTimeout(function() {
    showSessionWarning();
  }, warnMs);
}

function showSessionWarning() {
  var msLeft = getTokenRemainingMs(token);
  if (msLeft <= 0) {
    clearToken();
    window.location.href = '/admin/login.html?reason=expired';
    return;
  }

  var existing = document.getElementById('sessionWarningModal');
  if (existing) existing.remove();

  var mins = Math.ceil(msLeft / 60000);
  var modal = document.createElement('div');
  modal.id = 'sessionWarningModal';
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;';
  modal.innerHTML =
    '<div style="background:#fff;border-radius:14px;padding:2rem 2.5rem;max-width:400px;width:90%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.2);">' +
      '<div style="width:56px;height:56px;background:#fef3c7;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;">' +
        '<i class="fas fa-clock" style="font-size:1.5rem;color:#f59e0b;"></i>' +
      '</div>' +
      '<h3 style="margin:0 0 0.5rem;color:#1e293b;font-size:1.1rem;">Session Expiring Soon</h3>' +
      '<p style="color:#64748b;font-size:0.9rem;margin:0 0 1.2rem;">Your session will expire in <strong>' + mins + ' minute' + (mins > 1 ? 's' : '') + '</strong>. Please save your work.</p>' +
      '<div style="display:flex;gap:0.6rem;justify-content:center;">' +
        '<button onclick="extendSession()" style="padding:0.5rem 1.2rem;background:#1a365d;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-size:0.85rem;">Extend Session</button>' +
        '<button onclick="handleLogout()" style="padding:0.5rem 1.2rem;background:#ef4444;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-size:0.85rem;">Logout Now</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);
}

function extendSession() {
  var modal = document.getElementById('sessionWarningModal');
  if (modal) modal.remove();
  // Re-check — if token still valid, schedule again
  scheduleExpiryRedirect();
}

// ========================================
// Logout
// ========================================
function handleLogout() {
  // Remove any warning modal
  var warnModal = document.getElementById('sessionWarningModal');
  if (warnModal) warnModal.remove();

  // Show custom confirmation
  var existing = document.getElementById('logoutModal');
  if (existing) existing.remove();

  var modal = document.createElement('div');
  modal.id = 'logoutModal';
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;';
  modal.innerHTML =
    '<div style="background:#fff;border-radius:14px;padding:2rem 2.5rem;max-width:380px;width:90%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.2);">' +
      '<div style="width:56px;height:56px;background:#fee2e2;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;">' +
        '<i class="fas fa-sign-out-alt" style="font-size:1.5rem;color:#ef4444;"></i>' +
      '</div>' +
      '<h3 style="margin:0 0 0.5rem;color:#1e293b;font-size:1.1rem;">Confirm Logout</h3>' +
      '<p style="color:#64748b;font-size:0.9rem;margin:0 0 1.2rem;">Are you sure you want to logout from the admin panel?</p>' +
      '<div style="display:flex;gap:0.6rem;justify-content:center;">' +
        '<button onclick="confirmLogout()" style="padding:0.5rem 1.2rem;background:#ef4444;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-size:0.85rem;">Yes, Logout</button>' +
        '<button onclick="closeLogoutModal()" style="padding:0.5rem 1.2rem;background:#e2e8f0;color:#475569;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-size:0.85rem;">Cancel</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);
}

function closeLogoutModal() {
  var modal = document.getElementById('logoutModal');
  if (modal) modal.remove();
}

function confirmLogout() {
  clearToken();
  token = null;
  window.location.href = '/admin/login.html?reason=logged-out';
}

// ========================================
// Menu toggle for mobile
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('active');
      sidebarOverlay.classList.toggle('active');
    });
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', () => {
      sidebar.classList.remove('active');
      sidebarOverlay.classList.remove('active');
    });
  }

  // Schedule token expiry redirect
  scheduleExpiryRedirect();

  // Replay any pending toast from before page reload
  replayPendingToast();
});

// Close modals on Escape
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeLogoutModal();
    var warn = document.getElementById('sessionWarningModal');
    if (warn) warn.remove();
  }
});
