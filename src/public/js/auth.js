document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginAlert = document.getElementById('loginAlert');
  const registerAlert = document.getElementById('registerAlert');
  const registerSuccess = document.getElementById('registerSuccess');

  // Role hint toggling on register page
  const roleSelect = document.getElementById('role');
  const roleHint = document.getElementById('roleHint');
  if (roleSelect && roleHint) {
    roleSelect.addEventListener('change', () => {
      if (roleSelect.value === 'admin') {
        roleHint.textContent = 'University staff accounts access the analytics dashboard.';
      } else {
        roleHint.textContent = 'Alumni accounts access profile management and the AR app.';
      }
    });
  }

  // Login handler
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginAlert.style.display = 'none';

      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const response = await api.request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        if (response.data && response.data.token) {
          api.setToken(response.data.token);
          localStorage.setItem('userRole', response.data.role);

          // Redirect based on role
          if (response.data.role === 'admin') {
            window.location.href = '/dashboard';
          } else {
            window.location.href = '/profile';
          }
        }
      } catch (error) {
        loginAlert.textContent = error.message;
        loginAlert.style.display = 'block';
      }
    });
  }

  // Register handler
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      registerAlert.style.display = 'none';
      registerSuccess.style.display = 'none';

      const role = document.getElementById('role').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      if (password !== confirmPassword) {
        registerAlert.textContent = 'Passwords do not match';
        registerAlert.style.display = 'block';
        return;
      }

      try {
        const response = await api.request('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, role })
        });

        registerSuccess.innerHTML = `
          Registration successful!<br>
          <small>An email has been sent to your inbox.</small><br><br>
          <small><strong>For Demonstration:</strong> <a href="${response.data.verifyUrl}" target="_blank">Click here to verify</a></small><br><br>
          <small>You will be redirected to login shortly...</small>
        `;
        registerSuccess.style.display = 'block';
        registerForm.reset();
        
        setTimeout(() => {
          window.location.href = '/login';
        }, 6000);
      } catch (error) {
        registerAlert.textContent = error.message;
        registerAlert.style.display = 'block';
      }
    });
  }
});
