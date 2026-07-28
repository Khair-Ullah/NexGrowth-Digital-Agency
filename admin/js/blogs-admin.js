// Token and BASE_URL are provided by admin-commen.js

function escapeHtml(text) {
  return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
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

// --- LOAD BLOGS ---
async function loadBlogs() {
  try {
    var res = await fetch(BASE_URL + '/api/blogs', { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success) {
      document.getElementById('blogsBody').innerHTML = data.data.map(function(b) {
        return '<tr>' +
          '<td data-label="Title">' + escapeHtml(b.title) + '</td>' +
          '<td data-label="Slug">' + escapeHtml(b.slug) + '</td>' +
          '<td data-label="Image">' + (b.featuredImage ? '<img src="' + BASE_URL + escapeHtml(b.featuredImage) + '" style="width:50px;height:50px;object-fit:cover;border-radius:4px;" onerror="this.style.display=\'none\'">' : 'No image') + '</td>' +
          '<td data-label="Author">' + escapeHtml(b.author || 'Admin') + '</td>' +
          '<td data-label="Actions" style="white-space:nowrap;">' +
            '<button class="btn btn-sm" onclick="editBlog(\'' + escapeHtml(b._id) + '\')"><i class="fas fa-edit"></i></button> ' +
            '<button class="btn btn-sm btn-danger" onclick="openDeleteModal(\'' + escapeHtml(b._id) + '\', \'' + escapeHtml(b.title).replace(/'/g, "\\'") + '\', deleteBlog)"><i class="fas fa-trash-alt"></i></button>' +
          '</td></tr>';
      }).join('');
    }
  } catch (err) { console.error('Load Blogs Error:', err); }
}

// ============================================================
// TINYMCE
// ============================================================
var editorReady = false;

function loadTinyMCE() {
  return new Promise(function(resolve) {
    if (typeof tinymce !== 'undefined') { editorReady = true; resolve(); return; }
    var script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/tinymce/6.8.0/tinymce.min.js';
    script.referrerPolicy = 'origin';
    script.onload = function() { editorReady = true; resolve(); };
    script.onerror = function() { console.warn('TinyMCE failed to load.'); resolve(); };
    document.head.appendChild(script);
  });
}

async function initEditor() {
  await loadTinyMCE();
  if (typeof tinymce !== 'undefined' && !tinymce.get('content')) {
    tinymce.init({
      selector: '#content', height: 400, menubar: false,
      plugins: 'lists link image',
      toolbar: 'undo redo | blocks | bold italic | alignleft aligncenter alignright | bullist numlist outdent indent | removeformat',
      content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:16px; line-height:1.6; }'
    });
  }
}

// --- MODAL ---
async function openModal(blog) {
  blog = blog || null;
  document.getElementById('blogModal').style.display = 'flex';
  document.getElementById('modalTitle').textContent = blog ? 'Edit Blog' : 'Add Blog';
  document.getElementById('blogForm').reset();
  document.getElementById('blogId').value = '';
  document.getElementById('featuredImagePreview').style.display = 'none';
  await initEditor();
  if (blog) {
    document.getElementById('blogId').value = blog._id;
    document.getElementById('title').value = blog.title;
    document.getElementById('slug').value = blog.slug;
    document.getElementById('excerpt').value = blog.excerpt;
    document.getElementById('author').value = blog.author || 'Admin';
    if (tinymce.get('content')) tinymce.get('content').setContent(blog.content);
    else document.getElementById('content').value = blog.content;
    if (blog.featuredImage) {
      var preview = document.getElementById('featuredImagePreview');
      preview.src = BASE_URL + blog.featuredImage;
      preview.style.display = 'block';
    }
  } else {
    if (tinymce.get('content')) tinymce.get('content').setContent('');
    else document.getElementById('content').value = '';
  }
}
function closeModal() { document.getElementById('blogModal').style.display = 'none'; }

// Image preview
document.getElementById('featuredImage').addEventListener('change', function(e) {
  var file = e.target.files[0];
  var preview = document.getElementById('featuredImagePreview');
  if (file) {
    var reader = new FileReader();
    reader.onload = function(ev) { preview.src = ev.target.result; preview.style.display = 'block'; };
    reader.readAsDataURL(file);
  } else { preview.style.display = 'none'; }
});

// --- SAVE ---
document.getElementById('blogForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  var id = document.getElementById('blogId').value;
  var formData = new FormData();
  formData.append('title', document.getElementById('title').value);
  var slugVal = document.getElementById('slug').value.trim().toLowerCase().replace(/\s+/g, '-');
  formData.append('slug', slugVal);
  formData.append('excerpt', document.getElementById('excerpt').value);
  var content = '';
  if (tinymce.get('content')) content = tinymce.get('content').getContent();
  else content = document.getElementById('content').value;
  formData.append('content', content);
  formData.append('author', document.getElementById('author').value);
  var fileInput = document.getElementById('featuredImage');
  if (fileInput.files.length > 0) formData.append('featuredImage', fileInput.files[0]);
  var url = id ? BASE_URL + '/api/blogs/' + id : BASE_URL + '/api/blogs';
  var method = id ? 'PUT' : 'POST';
  try {
    var res = await fetch(url, { method: method, headers: getAuthHeaders(), body: formData });
    var data = await res.json();
    if (res.ok && data.success) { closeModal(); toastAndSave('Blog saved!', 'success'); loadBlogs(); }
    else toast('Failed: ' + (data.message || 'Unknown error'), 'error');
  } catch (err) { toast('Error: ' + err.message, 'error'); }
});

// --- EDIT & DELETE ---
async function editBlog(id) {
  try {
    var res = await fetch(BASE_URL + '/api/blogs/' + id, { headers: getAuthHeaders() });
    var data = await res.json();
    if (data.success) openModal(data.data);
  } catch (err) { console.error('Edit Error:', err); }
}

async function deleteBlog(id) {
  try {
    var res = await fetch(BASE_URL + '/api/blogs/' + id, { method: 'DELETE', headers: getAuthHeaders() });
    if (res.ok) loadBlogs();
    else toast('Failed to delete', 'error');
  } catch (err) { toast('Error deleting', 'error'); }
}

// Close modals
document.addEventListener('click', function(e) {
  if (e.target.id === 'deleteModal') closeDeleteModal();
  if (e.target.id === 'blogModal') closeModal();
});
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') { closeDeleteModal(); closeModal(); }
});

loadBlogs();
