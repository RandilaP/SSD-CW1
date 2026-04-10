const baseUrl = process.env.SMOKE_BASE_URL || 'http://localhost:3000';
const email = `smoke_${Date.now()}@eastminster.ac.uk`;
const password = 'SmokeTest#123';
const http = require('http');
const https = require('https');

async function request(path, options = {}) {
  const url = new URL(`${baseUrl}${path}`);
  const client = url.protocol === 'https:' ? https : http;

  return new Promise((resolve, reject) => {
    const req = client.request(
      {
        method: options.method || 'GET',
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: `${url.pathname}${url.search}`,
        headers: options.headers || {}
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });

        res.on('end', () => {
          let data = {};
          try {
            data = raw ? JSON.parse(raw) : {};
          } catch (error) {
            data = {};
          }
          resolve({ status: res.statusCode, data });
        });
      }
    );

    req.on('error', reject);
    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

async function main() {
  const register = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (register.status !== 201 || !register.data.data?.verificationToken) {
    throw new Error(`Register failed: ${register.status}`);
  }

  const verify = await request(`/api/auth/verify-email?token=${register.data.data.verificationToken}`);
  if (verify.status !== 200) {
    throw new Error(`Verify email failed: ${verify.status}`);
  }

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const token = login.data.data?.token;
  if (login.status !== 200 || !token) {
    throw new Error(`Login failed: ${login.status}`);
  }

  const profile = await request('/api/profile/me', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      firstName: 'Smoke',
      lastName: 'Tester',
      biography: 'Automated smoke run',
      linkedinUrl: 'https://www.linkedin.com/in/smoke-test'
    })
  });

  if (profile.status !== 200) {
    throw new Error(`Profile update failed: ${profile.status}`);
  }

  const bid = await request('/api/bids', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ amount: 250 })
  });

  if (bid.status !== 201) {
    throw new Error(`Bid placement failed: ${bid.status}`);
  }

  console.log('Smoke API test passed');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
