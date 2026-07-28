// Token and BASE_URL are provided by admin-commen.js

function escapeHtml(text = '') {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getAuthHeaders(extra = {}) {
  return {
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
    ...extra
  };
}

let deleteTargetId = null;
let deleteCallback = null;

// ============================================================
// DELETE CONFIRMATION SYSTEM
// ============================================================
function openDeleteModal(id, name, callback) {
  deleteTargetId = id;
  deleteCallback = callback;
  document.getElementById('deleteInfo').innerHTML = '<strong>' + escapeHtml(name) + '</strong>';
  document.getElementById('deleteModal').style.display = 'flex';
}

function closeDeleteModal() {
  document.getElementById('deleteModal').style.display = 'none';
  deleteTargetId = null;
  deleteCallback = null;
}

async function confirmDelete() {
  if (!deleteTargetId || !deleteCallback) return;
  const btn = document.getElementById('confirmDeleteBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
  btn.disabled = true;
  await deleteCallback(deleteTargetId);
  btn.innerHTML = '<i class="fas fa-trash-alt"></i> Yes, Delete';
  btn.disabled = false;
  closeDeleteModal();
}

// ============================================================
// LOAD SERVICES
// ============================================================
async function loadServices() {
  try {
    const res = await fetch(BASE_URL + '/api/services', { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data.success) {
      document.getElementById('servicesBody').innerHTML = data.data.map(function(s) {
        return '<tr>' +
          '<td data-label="Title">' + escapeHtml(s.title) + '</td>' +
          '<td data-label="Slug">' + escapeHtml(s.slug) + '</td>' +
          '<td data-label="Image">' + (s.image ? '<img src="' + BASE_URL + escapeHtml(s.image) + '" style="width:50px;height:50px;object-fit:cover;border-radius:4px;" onerror="this.style.display=\'none\'">' : 'No image') + '</td>' +
          '<td data-label="Actions" style="white-space:nowrap;">' +
            '<button class="btn btn-sm" onclick="editService(\'' + escapeHtml(s._id) + '\')"><i class="fas fa-edit"></i></button> ' +
            '<button class="btn btn-sm btn-danger" onclick="openDeleteModal(\'' + escapeHtml(s._id) + '\', \'' + escapeHtml(s.title).replace(/'/g, "\\'") + '\', deleteService)"><i class="fas fa-trash-alt"></i></button>' +
          '</td></tr>';
      }).join('');
    }
  } catch (err) {
    console.error('loadServices error:', err);
    document.getElementById('servicesBody').innerHTML = '<tr><td colspan="4" style="color:red;text-align:center;">Failed to load services.</td></tr>';
  }
}

// ============================================================
// MODAL CONTROLS
// ============================================================
function openModal(service) {
  service = service || null;
  document.getElementById('serviceModal').style.display = 'flex';
  document.getElementById('modalTitle').textContent = service ? 'Edit Service' : 'Add Service';
  if (service) {
    document.getElementById('serviceId').value = service._id;
    document.getElementById('title').value = service.title;
    document.getElementById('slug').value = service.slug;
    document.getElementById('description').value = service.description;
    document.getElementById('icon').value = service.icon || '';
    document.getElementById('benefits').value = (service.benefits || []).join('\n');
    document.getElementById('ctaText').value = service.ctaText || 'Get a Quote';
    if (service.image) {
      var preview = document.getElementById('serviceImagePreview');
      preview.src = BASE_URL + service.image;
      preview.style.display = 'block';
    }
  } else {
    document.getElementById('serviceForm').reset();
    document.getElementById('serviceId').value = '';
    document.getElementById('serviceImagePreview').style.display = 'none';
  }
}

function closeModal() { document.getElementById('serviceModal').style.display = 'none'; }

// Image preview
document.getElementById('serviceImage').addEventListener('change', function(e) {
  var file = e.target.files[0];
  var preview = document.getElementById('serviceImagePreview');
  if (file) {
    var reader = new FileReader();
    reader.onload = function(ev) { preview.src = ev.target.result; preview.style.display = 'block'; };
    reader.readAsDataURL(file);
  } else { preview.style.display = 'none'; }
});

// ============================================================
// FORM SUBMISSION
// ============================================================
document.getElementById('serviceForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  if (!token) { toast('Session expired. Please log in again.', 'warning'); return; }
  var id = document.getElementById('serviceId').value;
  var formData = new FormData();
  formData.append('title', document.getElementById('title').value);
  formData.append('slug', document.getElementById('slug').value);
  formData.append('description', document.getElementById('description').value);
  formData.append('icon', document.getElementById('icon').value);
  formData.append('benefits', document.getElementById('benefits').value);
  formData.append('ctaText', document.getElementById('ctaText').value);
  var fileInput = document.getElementById('serviceImage');
  if (fileInput.files.length > 0) formData.append('image', fileInput.files[0]);

  var url = id ? BASE_URL + '/api/services/' + id : BASE_URL + '/api/services';
  var method = id ? 'PUT' : 'POST';
  var submitBtn = this.querySelector('button[type="submit"]');
  var originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    var res = await fetch(url, { method: method, headers: getAuthHeaders(), body: formData });
    var data = await res.json();
    if (res.ok && data.success) { closeModal(); toastAndSave('Service saved successfully!', 'success'); loadServices(); }
    else { toast('Failed: ' + (data.message || 'Unknown error'), 'error'); }
  } catch (err) { console.error('Form submission error:', err); toast('Error: ' + err.message, 'error'); }
  finally { submitBtn.disabled = false; submitBtn.textContent = originalText; }
});

// ============================================================
// EDIT & DELETE
// ============================================================
async function editService(id) {
  if (!token) { toast('Session expired.', 'warning'); return; }
  try {
    var res = await fetch(BASE_URL + '/api/services/' + id, { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success) openModal(data.data);
    else toast('Failed to load service.', 'error');
  } catch (err) { console.error(err); toast('Could not load service.', 'error'); }
}

async function deleteService(id) {
  if (!token) { toast('Session expired.', 'warning'); return; }
  try {
    var res = await fetch(BASE_URL + '/api/services/' + id, { method: 'DELETE', headers: getAuthHeaders() });
    if (res.ok) { toastAndSave('Service deleted.', 'success'); loadServices(); }
    else { var data = await res.json(); toast('Failed: ' + (data.message || 'Unknown error'), 'error'); }
  } catch (err) { console.error(err); toast('Error deleting service.', 'error'); }
}

// Close modal on outside click
document.addEventListener('click', function(e) {
  if (e.target.id === 'deleteModal') closeDeleteModal();
  if (e.target.id === 'serviceModal') closeModal();
});
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') { closeDeleteModal(); closeModal(); }
});

loadServices();
