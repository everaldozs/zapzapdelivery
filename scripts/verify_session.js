// Helper script to verify session by sending auth-token cookie
const url = 'http://localhost:3001/api/auth/verify';
const token = process.argv[2] || process.env.AUTH_TOKEN;

if (!token) {
  console.error('Usage: node verify_session.js <JWT_TOKEN>');
  process.exit(1);
}

async function main() {
  try {
    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        'Cookie': `auth-token=${token}`
      }
    });
    const text = await resp.text();
    console.log('HTTP', resp.status);
    console.log(text);
  } catch (e) {
    console.error('ERR', e && e.message || e);
  }
}

main();