/* ==========================================================================
   Contact page — form validation, sending through FormSubmit, toast messages.
   ========================================================================== */
// Form submission handling
const contactForm = document.getElementById('contactForm');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const submitBtn = document.getElementById('submitBtn');

function showToast(message, type = 'success') {
  toastMessage.textContent = message;
  toast.className = `toast-notification ${type}`;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Email validation function
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
  return emailRegex.test(email);
}

// Handle form submission
contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  // Get form values
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const message = document.getElementById('message').value.trim();
  
  // Validation
  if (!name) {
    showToast('Please enter your name', 'error');
    return;
  }
  
  if (!email) {
    showToast('Please enter your email', 'error');
    return;
  }
  
  if (!isValidEmail(email)) {
    showToast('Please enter a valid email address', 'error');
    return;
  }
  
  if (!subject) {
    showToast('Please enter a subject', 'error');
    return;
  }
  
  if (!message) {
    showToast('Please enter your message', 'error');
    return;
  }
  
  // Disable button and show loading state
  submitBtn.disabled = true;
  const originalBtnText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  
  // Prepare email content
  const emailContent = `
    Name: ${name}
    Email: ${email}
    Subject: ${subject}
    Message: ${message}
  `;
  
  // Using EmailJS or FormSubmit.co (free service)
  // For now, using mailto fallback with fetch to FormSubmit.co
  try {
    const response = await fetch('https://formsubmit.co/ajax/jain4piyush@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        email: email,
        subject: subject,
        message: message,
        _captcha: false
      })
    });
    
    if (response.ok) {
      showToast(`Thank you ${name}! Your message has been sent. I'll get back to you soon.`, 'success');
      contactForm.reset();
    } else {
      // Fallback to mailto
      const mailtoLink = `mailto:jain4piyush@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
      window.location.href = mailtoLink;
      showToast('Opening your email client...', 'success');
      setTimeout(() => contactForm.reset(), 1000);
    }
  } catch (error) {
    // Fallback to mailto
    const mailtoLink = `mailto:jain4piyush@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
    window.location.href = mailtoLink;
    showToast('Opening your email client...', 'success');
    setTimeout(() => contactForm.reset(), 1000);
  } finally {
    // Reset button state after delay
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }, 2000);
  }
});

// Input focus effects
const inputs = document.querySelectorAll('input, textarea');
inputs.forEach(input => {
  input.addEventListener('focus', () => {
    input.parentElement?.classList.add('ring-2', 'ring-primary/20');
  });
  input.addEventListener('blur', () => {
    input.parentElement?.classList.remove('ring-2', 'ring-primary/20');
  });
});
