const crypto = require('crypto');

const API_URL = 'http://localhost:3002/api/events';
const SECRET = process.env.API_HMAC_SECRET || 'honeypot-hmac-secret-change-in-production';

const generateRandomIp = () => {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
};

const attackTypes = [
  { method: 'POST', path: '/admin/login.php', payload: { user: 'admin', pass: '123456' } },
  { method: 'GET', path: '/wp-login.php', payload: null },
  { method: 'POST', path: '/api/v1/users', payload: { username: "admin' OR '1'='1" } },
  { method: 'GET', path: '/.env', payload: null },
  { method: 'GET', path: '/etc/passwd', payload: null },
  { method: 'POST', path: '/search', payload: { q: 'UNION SELECT * FROM users' } }
];

async function sendFakeAttack() {
  const attack = attackTypes[Math.floor(Math.random() * attackTypes.length)];
  const payloadData = {
    sourceIp: generateRandomIp(),
    method: attack.method,
    path: attack.path,
    payload: attack.payload,
    headers: {
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Nmap Scripting Engine'
    }
  };

  const payloadString = JSON.stringify(payloadData);
  const signature = crypto.createHmac('sha256', SECRET).update(payloadString).digest('hex');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hmac-signature': signature
      },
      body: payloadString
    });

    if (response.ok) {
      console.log(`[+] Simulated attack sent from ${payloadData.sourceIp} to ${payloadData.path}`);
    } else {
      console.error(`[-] Failed to send attack:`, await response.text());
    }
  } catch (err) {
    console.error(`[!] Connection error:`, err.message);
  }
}

console.log("Starting attack simulator...");
setInterval(sendFakeAttack, 3000); // Send attack every 3 seconds
sendFakeAttack();
