// Token already handled by admin-commen.js
let allLeads = [];
let currentPage = 1;
const pageSize = 10;
let currentLeadId = null;
let deleteTargetId = null;

const tbody = document.getElementById('leadsBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const paginationDiv = document.getElementById('pagination');

// Fetch leads
async function fetchLeads() {
  try {
    const res = await fetch(`${BASE_URL}/api/leads`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      allLeads = data.data;
      renderLeads();
      // Mark all as viewed so badge clears
      fetch(`${BASE_URL}/api/leads/mark-all-viewed`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      }).catch(() => {});
    }
  } catch (err) { console.error(err); }
}

function renderLeads() {
  const search = searchInput.value.toLowerCase().trim();
  const status = statusFilter.value;
  let filtered = allLeads.filter(lead =>
    (lead.name.toLowerCase().includes(search) || lead.email.toLowerCase().includes(search)) &&
    (status === '' || lead.status === status)
  );
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageData = filtered.slice(start, end);

  if (pageData.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No leads found.</td></tr>`;
  } else {
    tbody.innerHTML = pageData.map(lead => {
      const msg = lead.message || '';
      const shortMsg = msg.length > 60 ? msg.substring(0, 60) + '...' : msg;
      return `<tr>
        <td data-label="Name">${lead.name}</td>
        <td data-label="Email">${lead.email}</td>
        <td data-label="Phone">${lead.phone}</td>
        <td data-label="Service">${lead.serviceInterest || 'General'}</td>
        <td data-label="Message" title="${msg.replace(/"/g, '&quot;')}">${shortMsg || '<span style="color:#94a3b8;">No message</span>'}</td>
        <td data-label="Status">
          <select onchange="updateLeadStatus('${lead._id}', this.value)" style="padding:0.25rem; border-radius:4px;">
            <option value="new" ${lead.status==='new'?'selected':''}>New</option>
            <option value="contacted" ${lead.status==='contacted'?'selected':''}>Contacted</option>
            <option value="qualified" ${lead.status==='qualified'?'selected':''}>Qualified</option>
          </select>
        </td>
        <td data-label="Date">${new Date(lead.createdAt).toLocaleDateString()}</td>
        <td data-label="Actions" style="white-space:nowrap;">
          <button class="btn btn-sm" onclick="openContactModal('${lead._id}')" title="Contact lead"><i class="fas fa-envelope"></i></button>
          <button class="btn btn-sm btn-danger" onclick="openDeleteModal('${lead._id}')" title="Delete lead"><i class="fas fa-trash-alt"></i></button>
        </td>
      </tr>`;
    }).join('');
  }

  paginationDiv.innerHTML = '';
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.className = i === currentPage ? 'active' : '';
    btn.style.cssText = `padding:0.25rem 0.75rem; border:1px solid #ddd; background:white; cursor:pointer; border-radius:6px; ${i===currentPage?'background:#1a365d; color:white; border-color:#1a365d;':''}`;
    btn.addEventListener('click', () => { currentPage = i; renderLeads(); });
    paginationDiv.appendChild(btn);
  }
}

// Update status
async function updateLeadStatus(id, newStatus) {
  try {
    const res = await fetch(`${BASE_URL}/api/leads/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      const lead = allLeads.find(l => l._id === id);
      if (lead) lead.status = newStatus;
      renderLeads();
    } else toast('Failed to update status', 'error');
  } catch (err) { console.error(err); }
}

// ============================================================
// DELETE WITH CUSTOM CONFIRMATION MODAL
// ============================================================
function openDeleteModal(id) {
  const lead = allLeads.find(l => l._id === id);
  if (!lead) return;
  deleteTargetId = id;
  document.getElementById('deleteLeadInfo').innerHTML =
    '<strong>' + lead.name + '</strong><br>' +
    '<span style="color:#64748b;">' + lead.email + ' &bull; ' + (lead.serviceInterest || 'General') + '</span>';
  document.getElementById('deleteModal').style.display = 'flex';
}

function closeDeleteModal() {
  document.getElementById('deleteModal').style.display = 'none';
  deleteTargetId = null;
}

async function confirmDelete() {
  const id = deleteTargetId;
  if (!id) return;
  const btn = document.getElementById('confirmDeleteBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
  btn.disabled = true;
  try {
    const res = await fetch(`${BASE_URL}/api/leads/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      allLeads = allLeads.filter(l => l._id !== id);
      renderLeads();
      closeDeleteModal();
    } else {
      toast('Failed to delete lead.', 'error');
    }
  } catch (err) {
    console.error(err);
    toast('Network error while deleting.', 'error');
  }
  btn.innerHTML = '<i class="fas fa-trash-alt"></i> Yes, Delete';
  btn.disabled = false;
}

// ============================================================
// CONTACT MODAL — includes user's original message
// ============================================================
function openContactModal(id) {
  const lead = allLeads.find(l => l._id === id);
  if (!lead) return;
  currentLeadId = id;

  document.getElementById('modalName').textContent = lead.name;
  document.getElementById('modalEmail').textContent = lead.email;
  document.getElementById('modalPhone').textContent = lead.phone;
  document.getElementById('modalService').textContent = lead.serviceInterest || 'General Inquiry';

  const msg = lead.message || 'No message provided.';
  document.getElementById('modalMessage').textContent = msg;

  // Build email preview — this is what the user will receive
  const emailBody =
    'Hi ' + lead.name + ',\n\n' +
    'Thank you for reaching out to NexGrowth! We have received your inquiry regarding ' + (lead.serviceInterest || 'our services') + '.\n\n' +
    'Here is a copy of your submitted message:\n"' + msg + '"\n\n' +
    'Our team will review your request and get back to you shortly. If you have any additional questions, feel free to reply to this email.\n\n' +
    'Best regards,\n' +
    'NexGrowth Digital Agency';
  document.getElementById('emailPreview').textContent = emailBody;

  document.getElementById('contactEmail').checked = true;
  document.getElementById('contactPhone').checked = false;
  document.getElementById('contactModal').style.display = 'flex';
}

function closeContactModal() {
  document.getElementById('contactModal').style.display = 'none';
  currentLeadId = null;
}

async function contactLead() {
  const lead = allLeads.find(l => l._id === currentLeadId);
  if (!lead) return toast('Lead not found', 'warning');
  const useEmail = document.getElementById('contactEmail').checked;
  const usePhone = document.getElementById('contactPhone').checked;
  if (!useEmail && !usePhone) return toast('Select at least one contact method', 'warning');

  if (useEmail) {
    try {
      const btn = document.querySelector('#contactModal .btn');
      const originalHTML = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      btn.disabled = true;

      const msg = lead.message || 'No message provided.';
      const emailBody =
        'Hi ' + lead.name + ',\n\n' +
        'Thank you for reaching out to NexGrowth! We have received your inquiry regarding ' + (lead.serviceInterest || 'our services') + '.\n\n' +
        'Here is a copy of your submitted message:\n"' + msg + '"\n\n' +
        'Our team will review your request and get back to you shortly. If you have any additional questions, feel free to reply to this email.\n\n' +
        'Best regards,\n' +
        'NexGrowth Digital Agency';

      const res = await fetch(`${BASE_URL}/api/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          toEmail: lead.email,
          leadName: lead.name,
          subject: 'NexGrowth - We Received Your Inquiry',
          message: emailBody
        })
      });

      btn.innerHTML = originalHTML;
      btn.disabled = false;

      if (res.ok) {
        // Update status to 'contacted'
        await updateLeadStatus(lead._id, 'contacted');
        toast('Email sent successfully to ' + lead.email, 'success');
      } else {
        toast('Failed to send email. Please try again.', 'error');
      }
    } catch (err) {
      console.error('Email send error:', err);
      toast('Network error while sending email.', 'error');
    }
  }

  if (usePhone) {
    setTimeout(() => window.open(`tel:${lead.phone}`, '_blank'), 300);
  }

  closeContactModal();
}

function applyFilters() { currentPage = 1; renderLeads(); }
function resetFilters() { searchInput.value = ''; statusFilter.value = ''; currentPage = 1; renderLeads(); }

// Close modals on outside click
document.addEventListener('click', function(e) {
  if (e.target.id === 'deleteModal') closeDeleteModal();
  if (e.target.id === 'contactModal') closeContactModal();
});

// Close modals on Escape
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeDeleteModal();
    closeContactModal();
  }
});

fetchLeads();
