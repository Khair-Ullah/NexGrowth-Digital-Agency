// Token and BASE_URL are provided by admin-commen.js

function escapeHtml(text) {
  return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getAuthHeaders() {
  return { 'Authorization': 'Bearer ' + token };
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

// --- LOAD CASE STUDIES ---
async function loadCases() {
  try {
    var res = await fetch(BASE_URL + '/api/case-studies', { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success && Array.isArray(data.data)) {
      document.getElementById('caseBody').innerHTML = data.data.map(function(cs) {
        var caseId = cs._id || cs.id;
        return '<tr>' +
          '<td data-label="Title">' + escapeHtml(cs.title) + '</td>' +
          '<td data-label="Client">' + escapeHtml(cs.client) + '</td>' +
          '<td data-label="Industry">' + escapeHtml(cs.industry) + '</td>' +
          '<td data-label="Image">' + (cs.image ? '<img src="' + BASE_URL + escapeHtml(cs.image) + '" style="width:50px;height:50px;object-fit:cover;border-radius:4px;" onerror="this.style.display=\'none\'">' : 'No image') + '</td>' +
          '<td data-label="Actions" style="white-space:nowrap;">' +
            '<button class="btn btn-sm" onclick="editCase(\'' + escapeHtml(caseId) + '\')"><i class="fas fa-edit"></i></button> ' +
            '<button class="btn btn-sm btn-danger" onclick="openDeleteModal(\'' + escapeHtml(caseId) + '\', \'' + escapeHtml(cs.title).replace(/'/g, "\\'") + '\', deleteCase)"><i class="fas fa-trash-alt"></i></button>' +
          '</td></tr>';
      }).join('');
    }
  } catch (err) { console.error(err); }
}

// --- MODAL ---
function openModal(cs) {
  var isValidObject = cs && typeof cs === 'object' && (cs._id || cs.id);
  document.getElementById('caseModal').style.display = 'flex';
  document.getElementById('modalTitle').textContent = isValidObject ? 'Edit Case Study' : 'Add Case Study';
  if (isValidObject) {
    document.getElementById('caseId').value = cs._id || cs.id;
    document.getElementById('title').value = cs.title || '';
    document.getElementById('client').value = cs.client || '';
    document.getElementById('industry').value = cs.industry || '';
    document.getElementById('problem').value = cs.problem || '';
    document.getElementById('strategy').value = cs.strategy || '';
    document.getElementById('results').value = cs.results || '';
    if (cs.image) {
      var preview = document.getElementById('caseImagePreview');
      preview.src = BASE_URL + cs.image;
      preview.style.display = 'block';
    } else { document.getElementById('caseImagePreview').style.display = 'none'; }
  } else {
    document.getElementById('caseForm').reset();
    document.getElementById('caseId').value = '';
    document.getElementById('caseImagePreview').style.display = 'none';
  }
}
function closeModal() { document.getElementById('caseModal').style.display = 'none'; }

// Image preview
document.getElementById('caseImage').addEventListener('change', function(e) {
  var file = e.target.files[0];
  var preview = document.getElementById('caseImagePreview');
  if (file) {
    var reader = new FileReader();
    reader.onload = function(ev) { preview.src = ev.target.result; preview.style.display = 'block'; };
    reader.readAsDataURL(file);
  } else { preview.style.display = 'none'; }
});

// --- SAVE ---
document.getElementById('caseForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  var id = document.getElementById('caseId').value;
  if (!id || id === 'undefined' || id === 'null' || id.trim() === '') id = null;
  var formData = new FormData();
  formData.append('title', document.getElementById('title').value);
  formData.append('client', document.getElementById('client').value);
  formData.append('industry', document.getElementById('industry').value);
  formData.append('problem', document.getElementById('problem').value);
  formData.append('strategy', document.getElementById('strategy').value);
  formData.append('results', document.getElementById('results').value);
  var fileInput = document.getElementById('caseImage');
  if (fileInput.files.length > 0) formData.append('image', fileInput.files[0]);
  var url = id ? BASE_URL + '/api/case-studies/' + id : BASE_URL + '/api/case-studies';
  var method = id ? 'PUT' : 'POST';
  try {
    var res = await fetch(url, { method: method, headers: getAuthHeaders(), body: formData });
    var data = await res.json();
    if (res.ok && data.success) { closeModal(); toastAndSave('Case study saved!', 'success'); loadCases(); }
    else toast('Failed: ' + (data.message || 'Server Error'), 'error');
  } catch (err) { toast('Error: ' + err.message, 'error'); }
});

// --- EDIT & DELETE ---
async function editCase(id) {
  if (!id || id === 'undefined' || id === 'null') { toast('Invalid case study ID.', 'warning'); return; }
  try {
    var res = await fetch(BASE_URL + '/api/case-studies/' + id, { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success) openModal(data.data);
    else toast('Failed to load case study.', 'error');
  } catch (err) { console.error(err); }
}

async function deleteCase(id) {
  if (!id || id === 'undefined' || id === 'null') return;
  try {
    var res = await fetch(BASE_URL + '/api/case-studies/' + id, { method: 'DELETE', headers: getAuthHeaders() });
    if (res.ok) loadCases();
    else toast('Failed to delete', 'error');
  } catch (err) { toast('Error deleting', 'error'); }
}

// Close modals
document.addEventListener('click', function(e) {
  if (e.target.id === 'deleteModal') closeDeleteModal();
  if (e.target.id === 'caseModal') closeModal();
});
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') { closeDeleteModal(); closeModal(); }
});

document.getElementById('addCaseBtn').addEventListener('click', function() { openModal(null); });
loadCases();
