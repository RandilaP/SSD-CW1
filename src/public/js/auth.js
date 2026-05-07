document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginAlert = document.getElementById('loginAlert');
  const registerAlert = document.getElementById('registerAlert');
  const registerSuccess = document.getElementById('registerSuccess');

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
          window.location.href = '/profile';
        }
      } catch (error) {
        loginAlert.textContent = error.message;
        loginAlert.style.display = 'block';
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      registerAlert.style.display = 'none';
      registerSuccess.style.display = 'none';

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
          body: JSON.stringify({ email, password })
        });

        registerSuccess.innerHTML = `Registration successful!<br>Please verify your email using this link:<br><a href="${response.data.verifyUrl}" target="_blank">${response.data.verifyUrl}</a><br><br>You will be redirected to login shortly...`;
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
