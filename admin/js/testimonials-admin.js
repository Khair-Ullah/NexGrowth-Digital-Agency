// Token and BASE_URL are provided by admin-commen.js

function escapeHtml(text) {
  return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getAuthHeaders(isFormData) {
  if (isFormData) return { 'Authorization': 'Bearer ' + token };
  return { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' };
}

let deleteTargetId = null;
let deleteCallback = null;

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
  var btn = document.getElementById('confirmDeleteBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
  btn.disabled = true;
  await deleteCallback(deleteTargetId);
  btn.innerHTML = '<i class="fas fa-trash-alt"></i> Yes, Delete';
  btn.disabled = false;
  closeDeleteModal();
}

// --- LOAD TESTIMONIALS ---
async function loadTestimonials() {
  try {
    var res = await fetch(BASE_URL + '/api/testimonials');
    var data = await res.json();
    if (data.success) {
      document.getElementById('testimonialsBody').innerHTML = data.data.map(function(t) {
        var stars = '';
        for (var i = 0; i < t.rating; i++) stars += '<i class="fas fa-star" style="color:#f59e0b;font-size:0.8rem;"></i>';
        var fb = escapeHtml(t.feedback ? t.feedback.substring(0, 50) : '');
        return '<tr>' +
          '<td data-label="Client">' + escapeHtml(t.clientName) + '</td>' +
          '<td data-label="Company">' + escapeHtml(t.company) + '</td>' +
          '<td data-label="Rating">' + stars + '</td>' +
          '<td data-label="Feedback" title="' + escapeHtml(t.feedback) + '">' + fb + (t.feedback && t.feedback.length > 50 ? '...' : '') + '</td>' +
          '<td data-label="Actions" style="white-space:nowrap;">' +
            '<button class="btn btn-sm" onclick="editTestimonial(\'' + escapeHtml(t._id) + '\')"><i class="fas fa-edit"></i></button> ' +
            '<button class="btn btn-sm btn-danger" onclick="openDeleteModal(\'' + escapeHtml(t._id) + '\', \'' + escapeHtml(t.clientName).replace(/'/g, "\\'") + '\', deleteTestimonial)"><i class="fas fa-trash-alt"></i></button>' +
          '</td></tr>';
      }).join('');
    }
  } catch (err) { console.error(err); }
}

// --- MODAL ---
function openModal(testimonial) {
  testimonial = testimonial || null;
  document.getElementById('testimonialModal').style.display = 'flex';
  document.getElementById('modalTitle').textContent = testimonial ? 'Edit Testimonial' : 'Add Testimonial';
  if (testimonial) {
    document.getElementById('testimonialId').value = testimonial._id;
    document.getElementById('clientName').value = testimonial.clientName;
    document.getElementById('company').value = testimonial.company;
    document.getElementById('feedback').value = testimonial.feedback;
    document.getElementById('rating').value = testimonial.rating;
    document.getElementById('verified').checked = testimonial.verified || false;
    var existingImg = document.getElementById('existingPhotoPreview');
    if (testimonial.photo) { existingImg.src = testimonial.photo; existingImg.style.display = 'block'; }
    else { existingImg.style.display = 'none'; }
    document.getElementById('photoFile').value = '';
  } else {
    document.getElementById('testimonialForm').reset();
    document.getElementById('testimonialId').value = '';
    document.getElementById('verified').checked = false;
    document.getElementById('existingPhotoPreview').style.display = 'none';
  }
}
function closeModal() { document.getElementById('testimonialModal').style.display = 'none'; }

// --- SAVE ---
document.getElementById('testimonialForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  var id = document.getElementById('testimonialId').value;
  var formData = new FormData();
  formData.append('clientName', document.getElementById('clientName').value);
  formData.append('company', document.getElementById('company').value);
  formData.append('feedback', document.getElementById('feedback').value);
  formData.append('rating', parseInt(document.getElementById('rating').value));
  formData.append('verified', document.getElementById('verified').checked);
  var fileInput = document.getElementById('photoFile');
  if (fileInput.files && fileInput.files[0]) formData.append('photo', fileInput.files[0]);
  var url = id ? BASE_URL + '/api/testimonials/' + id : BASE_URL + '/api/testimonials';
  var method = id ? 'PUT' : 'POST';
  try {
    var res = await fetch(url, { method: method, headers: getAuthHeaders(true), body: formData });
    var result = await res.json();
    if (res.ok && result.success) { closeModal(); toastAndSave('Testimonial saved!', 'success'); loadTestimonials(); }
    else { toast('Failed: ' + (result.message || 'Unknown error'), 'error'); }
  } catch (err) { toast('Error: ' + err.message, 'error'); }
});

// --- EDIT & DELETE ---
async function editTestimonial(id) {
  try {
    var res = await fetch(BASE_URL + '/api/testimonials/' + id, { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success) openModal(data.data);
  } catch (err) { console.error(err); }
}

async function deleteTestimonial(id) {
  try {
    var res = await fetch(BASE_URL + '/api/testimonials/' + id, { method: 'DELETE', headers: getAuthHeaders() });
    if (res.ok) loadTestimonials();
    else toast('Failed to delete', 'error');
  } catch (err) { toast('Error deleting', 'error'); }
}

// Close modals
document.addEventListener('click', function(e) {
  if (e.target.id === 'deleteModal') closeDeleteModal();
  if (e.target.id === 'testimonialModal') closeModal();
});
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') { closeDeleteModal(); closeModal(); }
});

// --- INIT ---
document.addEventListener('DOMContentLoaded', function() {
  var addBtn = document.getElementById('addTestimonialBtn');
  if (addBtn) addBtn.addEventListener('click', function() { openModal(); });
  loadTestimonials();
});
