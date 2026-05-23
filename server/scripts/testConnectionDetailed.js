const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { MongoClient } = require('mongodb');

const run = async () => {
  const uri = process.env.MONGODB_URI;
  console.log('Connecting with MongoDB driver...\n');

  const tlsInsecure = process.env.MONGODB_TLS_INSECURE === 'true';
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 20000,
    ...(tlsInsecure && { tls: true, tlsAllowInvalidCertificates: true }),
  });

  try {
    await client.connect();
    await client.db().command({ ping: 1 });
    console.log('✅ Connected and ping OK');
    await client.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed:', err.message);
    if (err.reason?.servers) {
      console.error('\nPer-server status:');
      for (const [host, desc] of err.reason.servers) {
        console.error(`  ${host}`);
        console.error(`    type: ${desc.type}`);
        if (desc.error) console.error(`    error: ${desc.error.message || desc.error}`);
        if (desc.lastUpdateTime) console.error(`    lastError: ${desc.lastErrorMessage || 'n/a'}`);
      }
    }
    if (err.message.includes('bad auth') || err.message.includes('Authentication failed')) {
      console.error('\n→ Wrong username/password in .env — reset in Atlas → Database Access');
    } else if (err.message.includes('whitelist')) {
      console.error('\n→ Add 0.0.0.0/0 in Atlas → Network Access');
    }
    process.exit(1);
  }
};

run();
