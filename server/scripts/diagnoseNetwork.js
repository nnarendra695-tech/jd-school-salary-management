/**
 * Deep network diagnosis for MongoDB Atlas connectivity
 */
const dns = require('dns').promises;
const net = require('net');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const SHARD_HOSTS = [
  'ac-uysghfl-shard-00-00.c4yqdgb.mongodb.net',
  'ac-uysghfl-shard-00-01.c4yqdgb.mongodb.net',
  'ac-uysghfl-shard-00-02.c4yqdgb.mongodb.net',
];

const testTcp = (host, port, timeout = 5000) =>
  new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;
    const finish = (ok, msg) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve({ ok, msg });
    };
    socket.setTimeout(timeout);
    socket.on('connect', () => finish(true, 'TCP port open'));
    socket.on('timeout', () => finish(false, 'TIMEOUT — port 27017 blocked (firewall/ISP/network)'));
    socket.on('error', (e) => finish(false, e.code || e.message));
    socket.connect(port, host);
  });

const run = async () => {
  console.log('=== MongoDB Atlas Network Diagnosis ===\n');

  try {
    const pub = await fetch('https://api.ipify.org?format=json').then((r) => r.json());
    console.log('Your public IP:', pub.ip);
    console.log('→ Add this IP in Atlas → Network Access (or use 0.0.0.0/0)\n');
  } catch {
    console.log('Could not detect public IP\n');
  }

  const srvHost = 'cluster0.c4yqdgb.mongodb.net';
  try {
    const records = await dns.resolveSrv(`_mongodb._tcp.${srvHost}`);
    console.log(`SRV records for ${srvHost}:`, records.length, 'found');
    records.forEach((r) => console.log(`  - ${r.name}:${r.port}`));
  } catch (e) {
    console.log('SRV lookup failed:', e.message);
  }

  console.log('\n--- TCP test to Atlas shards (port 27017) ---');
  for (const host of SHARD_HOSTS) {
    try {
      await dns.lookup(host);
      const tcp = await testTcp(host, 27017);
      console.log(`${host}: ${tcp.ok ? '✅' : '❌'} ${tcp.msg}`);
    } catch (e) {
      console.log(`${host}: ❌ DNS failed — ${e.message}`);
    }
  }

  console.log('\n--- Interpretation ---');
  console.log('If all show TIMEOUT → your network blocks port 27017.');
  console.log('  Fix: use mobile hotspot, different WiFi, or install MongoDB locally.');
  console.log('If TCP open but mongoose fails → Atlas IP whitelist or wrong password.');
  console.log('If DNS failed → check internet / DNS settings.\n');
};

run();
