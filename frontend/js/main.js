document.addEventListener('DOMContentLoaded', () => {

  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      menuToggle.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.classList.remove('active');
      });
    });
  }

  const forms = document.querySelectorAll('.contact-form-submit');

  forms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const feedback = form.querySelector('.feedback');
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;

      const name = form.querySelector('input[name="name"]')?.value.trim();
      const email = form.querySelector('input[name="email"]')?.value.trim();
      const phone = form.querySelector('input[name="phone"]')?.value.trim();
      const message = form.querySelector('textarea[name="message"]')?.value.trim();
      const serviceInterest = form.querySelector('select[name="serviceInterest"]')?.value || 'General Inquiry';

      if (!name || !email || !phone || !message) {
        feedback.textContent = 'Please fill in all required fields.';
        feedback.style.color = 'red';
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        feedback.textContent = 'Please enter a valid email address.';
        feedback.style.color = 'red';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      feedback.textContent = '';

      let recaptchaToken = '';
      try {
        await new Promise((resolve, reject) => {
          let attempts = 0;
          const maxAttempts = 10;

          const pollReady = () => {
            if (typeof grecaptcha !== 'undefined' && typeof grecaptcha.enterprise !== 'undefined') {
              grecaptcha.enterprise.ready(() => resolve());
            } else {
              attempts++;
              if (attempts >= maxAttempts) {
                reject(new Error('reCAPTCHA script load timeout'));
              } else {
                setTimeout(pollReady, 500);
              }
            }
          };
          pollReady();
        });

        recaptchaToken = await grecaptcha.enterprise.execute(
          '6Ld_0UUtAAAAAEp6HINTuMneIZwlrL0hPTCVlHvs',
          { action: 'submit' }
        );

      } catch (recaptchaError) {
        feedback.textContent = 'Security check failed. Please try again.';
        feedback.style.color = 'red';
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
      }

      const payload = {
        name, email, phone, message, serviceInterest,
        'g-recaptcha-response': recaptchaToken
      };

      try {
        const res = await fetch(`${API_BASE_URL}/api/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const json = await res.json();
        if (res.ok && json.success) {
          feedback.textContent = 'Lead submitted successfully!';
          feedback.style.color = 'green';
          form.reset();
        } else {
          feedback.textContent = json.message || 'Failed to submit.';
          feedback.style.color = 'red';
        }
      } catch (err) {
        feedback.textContent = 'Cannot connect to server.';
        feedback.style.color = 'red';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  });
});
