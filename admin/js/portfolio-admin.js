// Token and BASE_URL are provided by admin-commen.js

function escapeHtml(text = '') {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getAuthHeaders(extra) {
  extra = extra || {};
  return Object.assign({}, token ? { Authorization: 'Bearer ' + token } : {}, extra);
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

// --- LOAD PORTFOLIO ---
async function loadPortfolio() {
  try {
    var res = await fetch(BASE_URL + '/api/portfolio', { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success) {
      document.getElementById('portfolioBody').innerHTML = data.data.map(function(p) {
        return '<tr>' +
          '<td data-label="Title">' + escapeHtml(p.title) + '</td>' +
          '<td data-label="Client">' + escapeHtml(p.clientName) + '</td>' +
          '<td data-label="Industry">' + escapeHtml(p.industry) + '</td>' +
          '<td data-label="Image">' + (p.projectImage ? '<img src="' + BASE_URL + escapeHtml(p.projectImage) + '" style="width:50px;height:50px;object-fit:cover;border-radius:4px;" onerror="this.style.display=\'none\'">' : 'No image') + '</td>' +
          '<td data-label="Actions" style="white-space:nowrap;">' +
            '<button class="btn btn-sm" onclick="editPortfolio(\'' + escapeHtml(p._id) + '\')"><i class="fas fa-edit"></i></button> ' +
            '<button class="btn btn-sm btn-danger" onclick="openDeleteModal(\'' + escapeHtml(p._id) + '\', \'' + escapeHtml(p.title).replace(/'/g, "\\'") + '\', deletePortfolio)"><i class="fas fa-trash-alt"></i></button>' +
          '</td></tr>';
      }).join('');
    }
  } catch (err) { console.error(err); }
}

// --- MODAL ---
function openModal(portfolio) {
  portfolio = portfolio || null;
  document.getElementById('portfolioModal').style.display = 'flex';
  document.getElementById('modalTitle').textContent = portfolio ? 'Edit Project' : 'Add Project';
  if (portfolio) {
    document.getElementById('portfolioId').value = portfolio._id;
    document.getElementById('title').value = portfolio.title;
    document.getElementById('clientName').value = portfolio.clientName;
    document.getElementById('industry').value = portfolio.industry;
    document.getElementById('category').value = portfolio.category;
    document.getElementById('description').value = portfolio.description;
    document.getElementById('results').value = portfolio.results || '';
    document.getElementById('liveUrl').value = portfolio.liveUrl || '';
    if (portfolio.projectImage) {
      var preview = document.getElementById('projectImagePreview');
      preview.src = BASE_URL + portfolio.projectImage;
      preview.style.display = 'block';
    }
  } else {
    document.getElementById('portfolioForm').reset();
    document.getElementById('portfolioId').value = '';
    document.getElementById('projectImagePreview').style.display = 'none';
  }
}
function closeModal() { document.getElementById('portfolioModal').style.display = 'none'; }

// Image preview
document.getElementById('projectImage').addEventListener('change', function(e) {
  var file = e.target.files[0];
  var preview = document.getElementById('projectImagePreview');
  if (file) {
    var reader = new FileReader();
    reader.onload = function(ev) { preview.src = ev.target.result; preview.style.display = 'block'; };
    reader.readAsDataURL(file);
  } else { preview.style.display = 'none'; }
});

// --- SAVE ---
document.getElementById('portfolioForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  var id = document.getElementById('portfolioId').value;
  var formData = new FormData();
  formData.append('title', document.getElementById('title').value);
  formData.append('clientName', document.getElementById('clientName').value);
  formData.append('industry', document.getElementById('industry').value);
  formData.append('category', document.getElementById('category').value);
  formData.append('description', document.getElementById('description').value);
  formData.append('results', document.getElementById('results').value);
  formData.append('liveUrl', document.getElementById('liveUrl').value);
  var fileInput = document.getElementById('projectImage');
  if (fileInput.files.length > 0) formData.append('projectImage', fileInput.files[0]);
  var url = id ? BASE_URL + '/api/portfolio/' + id : BASE_URL + '/api/portfolio';
  var method = id ? 'PUT' : 'POST';
  try {
    var res = await fetch(url, { method: method, headers: getAuthHeaders(), body: formData });
    var data = await res.json();
    if (res.ok && data.success) { closeModal(); toastAndSave('Project saved!', 'success'); loadPortfolio(); }
    else toast('Failed: ' + data.message, 'error');
  } catch (err) { toast('Error: ' + err.message, 'error'); }
});

// --- EDIT & DELETE ---
async function editPortfolio(id) {
  try {
    var res = await fetch(BASE_URL + '/api/portfolio/' + id, { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success) openModal(data.data);
  } catch (err) { console.error(err); }
}

async function deletePortfolio(id) {
  try {
    var res = await fetch(BASE_URL + '/api/portfolio/' + id, { method: 'DELETE', headers: getAuthHeaders() });
    if (res.ok) loadPortfolio();
    else toast('Failed to delete', 'error');
  } catch (err) { toast('Error deleting', 'error'); }
}

// Close modals
document.addEventListener('click', function(e) {
  if (e.target.id === 'deleteModal') closeDeleteModal();
  if (e.target.id === 'portfolioModal') closeModal();
});
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') { closeDeleteModal(); closeModal(); }
});

loadPortfolio();
