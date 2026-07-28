document.addEventListener('DOMContentLoaded', () => {
  const budgetSlider = document.getElementById('budgetSlider');
  const budgetDisplay = document.getElementById('budgetDisplay');

  if (budgetSlider && budgetDisplay) {
    budgetSlider.addEventListener('input', function () {
      budgetDisplay.textContent = '$' + parseInt(this.value).toLocaleString();
    });
  }
});

function calculateQuote() {
  const serviceSelect = document.getElementById('serviceType');
  const basePrice = parseInt(serviceSelect.options[serviceSelect.selectedIndex].text.match(/\$(\d+)/)[1]);

  const sizeSelect = document.getElementById('businessSize');
  let multiplier = 1.0;
  if (sizeSelect.value === 'Startup') multiplier = 0.8;
  if (sizeSelect.value === 'Enterprise') multiplier = 1.5;

  let addonsPrice = 0;
  document.querySelectorAll('.addon:checked').forEach(cb => {
    addonsPrice += parseInt(cb.getAttribute('data-price'));
  });

  const budget = parseInt(document.getElementById('budgetSlider').value);
  let budgetFactor = budget / 2000;

  let total = Math.round((basePrice * multiplier + addonsPrice) * budgetFactor);
  if (total < 500) total = 500;

  document.getElementById('calcBasePrice').textContent = '$' + basePrice.toLocaleString();
  document.getElementById('calcMultiplier').textContent = multiplier + 'x';
  document.getElementById('calcAddons').textContent = '$' + addonsPrice.toLocaleString();
  document.getElementById('calcBudgetFactor').textContent = budgetFactor.toFixed(1) + 'x';
  document.getElementById('estimatedCost').textContent = '$' + total.toLocaleString();

  const resultDiv = document.getElementById('quoteResult');
  resultDiv.style.display = 'block';

  setTimeout(() => {
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

document.getElementById('leadCaptureForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('quoteFeedback');
  const name = document.getElementById('qName').value;
  const email = document.getElementById('qEmail').value;
  const phone = document.getElementById('qPhone').value;
  const serviceType = document.getElementById('serviceType').value;
  const businessSize = document.getElementById('businessSize').value;
  const budgetRange = document.getElementById('budgetDisplay').textContent;

  const selectedServices = [];
  document.querySelectorAll('.addon:checked').forEach(cb => selectedServices.push(cb.value));

  const estimatedCost = document.getElementById('estimatedCost').textContent;

  feedback.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending your request...';
  feedback.style.color = '#003366';

  try {
    const res = await fetch(`${API_BASE_URL}/api/quote-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientInfo: { name, email, phone },
        serviceType,
        businessSize,
        budgetRange,
        selectedServices,
        estimatedCost
      })
    });
    const data = await res.json();
    if (data.success) {
      feedback.innerHTML = 'Quote request sent successfully! Check your email for the detailed proposal.';
      feedback.style.color = '#00a8a8';
      document.getElementById('leadCaptureForm').reset();
    } else {
      feedback.innerHTML = data.message;
      feedback.style.color = 'red';
    }
  } catch (err) {
    feedback.innerHTML = 'Server error. Please try again later.';
    feedback.style.color = 'red';
  }
});
