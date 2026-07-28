// Token and BASE_URL are provided by admin-commen.js

var currentQuotes = [];

function escapeHtml(text) {
  return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

async function loadQuotes() {
  try {
    var res = await fetch(BASE_URL + '/api/quote-requests', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    var data = await res.json();
    if (data.success) {
      currentQuotes = data.data;
      renderQuotes(data.data);
      // Mark all as viewed so badge clears
      fetch(BASE_URL + '/api/quote-requests/mark-all-viewed', {
        method: 'PATCH',
        headers: { 'Authorization': 'Bearer ' + token }
      }).catch(function() {});
    }
  } catch (err) { console.error(err); }
}

function renderQuotes(quotes) {
  document.getElementById('quotesBody').innerHTML = quotes.map(function(q, i) {
    var ci = q.clientInfo || {};
    return '<tr>' +
      '<td data-label="Client">' + escapeHtml(ci.name) + '</td>' +
      '<td data-label="Email">' + escapeHtml(ci.email) + '</td>' +
      '<td data-label="Service">' + escapeHtml(q.serviceType) + '</td>' +
      '<td data-label="Business">' + escapeHtml(q.businessSize) + '</td>' +
      '<td data-label="Budget">' + escapeHtml(q.budgetRange || 'N/A') + '</td>' +
      '<td data-label="Est. Cost">' + escapeHtml(q.estimatedCost) + '</td>' +
      '<td data-label="Date">' + new Date(q.createdAt).toLocaleDateString() + '</td>' +
      '<td data-label="Actions"><button class="btn btn-sm" style="padding:0.35rem 0.8rem;font-size:0.8rem;" onclick="openProposalModal(' + i + ')"><i class="fas fa-paper-plane"></i> Send Proposal</button></td>' +
      '</tr>';
  }).join('');
}

function formatServices(q) {
  var parts = [];
  if (q.serviceType) parts.push(q.serviceType);
  if (q.selectedServices && q.selectedServices.length) {
    q.selectedServices.forEach(function(s) { parts.push(s); });
  }
  return parts;
}

function openProposalModal(index) {
  var q = currentQuotes[index];
  if (!q) return;
  window._currentProposalIndex = index;
  var ci = q.clientInfo || {};
  var firstName = (ci.name || '').split(' ')[0] || 'there';

  // Client info grid
  document.getElementById('proposalClientInfo').innerHTML =
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.8rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:1rem;">' +
      '<div><span style="font-size:0.75rem;color:#94a3b8;display:block;">Name</span><span style="font-weight:600;font-size:0.9rem;color:#1e293b;">' + escapeHtml(ci.name) + '</span></div>' +
      '<div><span style="font-size:0.75rem;color:#94a3b8;display:block;">Email</span><span style="font-weight:600;font-size:0.9rem;color:#1e293b;">' + escapeHtml(ci.email) + '</span></div>' +
      '<div><span style="font-size:0.75rem;color:#94a3b8;display:block;">Phone</span><span style="font-weight:600;font-size:0.9rem;color:#1e293b;">' + escapeHtml(ci.phone || 'N/A') + '</span></div>' +
      '<div><span style="font-size:0.75rem;color:#94a3b8;display:block;">Date</span><span style="font-weight:600;font-size:0.9rem;color:#1e293b;">' + new Date(q.createdAt).toLocaleDateString() + '</span></div>' +
    '</div>';

  // Breakdown
  var services = formatServices(q);
  document.getElementById('proposalBreakdown').innerHTML =
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">' +
      '<div><strong>Services Requested:</strong> ' + escapeHtml(services.join(', ') || 'N/A') + '</div>' +
      '<div><strong>Business Size:</strong> ' + escapeHtml(q.businessSize) + '</div>' +
      '<div><strong>Budget Range:</strong> ' + escapeHtml(q.budgetRange) + '</div>' +
      '<div><strong>Estimated Cost:</strong> ' + escapeHtml(q.estimatedCost) + '</div>' +
    '</div>';

  // Pre-fill email subject
  document.getElementById('proposalSubject').value = 'NexGrowth - Your Custom Proposal for ' + (q.serviceType || 'Digital Marketing Services');

  // Pre-fill email body
  var selectedServicesText = services.length ? services.map(function(s) { return '  - ' + s; }).join('\n') : '  - To be discussed';

  document.getElementById('proposalBody').value =
    'Dear ' + firstName + ',\n\n' +
    'Thank you for your interest in NexGrowth Digital Agency! We\'ve reviewed your quote request and are excited to present this custom proposal.\n\n' +
    '────────────────────────────\n' +
    'YOUR REQUEST SUMMARY\n' +
    '────────────────────────────\n' +
    'Client: ' + (ci.name || 'N/A') + '\n' +
    'Services Requested:\n' + selectedServicesText + '\n' +
    'Business Size: ' + (q.businessSize || 'N/A') + '\n' +
    'Budget Range: ' + (q.budgetRange || 'N/A') + '\n' +
    'Estimated Cost: ' + (q.estimatedCost || 'N/A') + '\n\n' +
    '────────────────────────────\n' +
    'OUR PROPOSED SOLUTION\n' +
    '────────────────────────────\n' +
    'Based on your requirements, we recommend a tailored approach that includes:\n\n' +
    '1. Strategy & Discovery Phase — In-depth analysis of your business goals, audience, and competitive landscape.\n' +
    '2. Execution — Professional delivery of the selected services with regular milestone reviews.\n' +
    '3. Reporting & Optimization — Monthly performance reports with data-driven recommendations to maximize ROI.\n\n' +
    '────────────────────────────\n' +
    'PRICING\n' +
    '────────────────────────────\n' +
    'Estimated Investment: ' + (q.estimatedCost || 'Custom quote') + '\n' +
    'Payment Terms: 50% upfront, 50% upon completion (flexible upon discussion)\n\n' +
    '────────────────────────────\n' +
    'NEXT STEPS\n' +
    '────────────────────────────\n' +
    'We\'d love to schedule a 15-minute call to walk you through this proposal and answer any questions.\n\n' +
    'Please reply to this email or call us to set up a time.\n\n' +
    'We look forward to partnering with you!\n\n' +
    'Warm regards,\n' +
    'NexGrowth Team\n' +
    'NexGrowth Digital Agency\n' +
    'info@nexgrowth.com | nexgrowth.com';

  document.getElementById('proposalModal').style.display = 'block';
}

function closeProposalModal() {
  document.getElementById('proposalModal').style.display = 'none';
}

async function sendProposal() {
  var btn = document.getElementById('sendProposalBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

  try {
    // Get the current quote from stored index
    var currentQ = currentQuotes[window._currentProposalIndex];
    var subject = document.getElementById('proposalSubject').value;
    var body = document.getElementById('proposalBody').value;
    if (!subject.trim() || !body.trim()) {
      toast('Please fill in both subject and email body.', 'warning');
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Proposal';
      return;
    }

    if (!currentQ || !currentQ.clientInfo || !currentQ.clientInfo.email) {
      toast('Could not find client email. Please try again.', 'warning');
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Proposal';
      return;
    }

    var res = await fetch(BASE_URL + '/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({
        toEmail: currentQ.clientInfo.email,
        leadName: currentQ.clientInfo.name,
        subject: subject,
        message: body
      })
    });

    var data = await res.json();
    if (data.success) {
      toast('Proposal sent successfully to ' + currentQ.clientInfo.email, 'success');
      closeProposalModal();
    } else {
      toast('Failed to send: ' + (data.message || 'Unknown error'), 'error');
    }
  } catch (err) {
    console.error(err);
    toast('Server error. Please try again.', 'error');
  }

  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Proposal';
}

// Close modal on outside click
window.addEventListener('click', function(e) {
  var modal = document.getElementById('proposalModal');
  if (e.target === modal) closeProposalModal();
});

loadQuotes();
