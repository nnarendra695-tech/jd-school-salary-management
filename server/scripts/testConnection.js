/**
 * Test MongoDB connection — run: node scripts/testConnection.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const run = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('❌ MONGODB_URI is missing in server/.env');
    process.exit(1);
  }

  // Show host only (never log password)
  const hostMatch = uri.match(/@([^/]+)/);
  console.log('Testing connection to:', hostMatch ? hostMatch[1] : '(unknown host)');
  console.log('');

  const tlsInsecure = process.env.MONGODB_TLS_INSECURE === 'true';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 20000,
      ...(tlsInsecure && { tls: true, tlsAllowInvalidCertificates: true }),
    });
    console.log('✅ SUCCESS — Database connected!');
    console.log('   Host:', mongoose.connection.host);
    console.log('   Database:', mongoose.connection.name);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ CONNECTION FAILED\n');
    console.error('Error:', err.message);
    console.error('\n--- Fix checklist ---');
    console.error('1. Atlas → Network Access → Add IP Address');
    console.error('   Use "Allow Access from Anywhere" (0.0.0.0/0) for development');
    console.error('2. Atlas → Database → ensure cluster is not PAUSED (Resume if needed)');
    console.error('3. Atlas → Database Access → verify user exists and password matches .env');
    console.error('4. Connection string: Database → Connect → Drivers → copy SRV string');
    console.error('5. Put database name in URI: ...mongodb.net/jd_school_salary?...');
    process.exit(1);
  }
};

run();
