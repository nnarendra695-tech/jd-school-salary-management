const mongoose = require('mongoose');

const printAtlasHelp = () => {
  console.error('\n╔══════════════════════════════════════════════════════════╗');
  console.error('║  MongoDB connection failed — fix in MongoDB Atlas        ║');
  console.error('╠══════════════════════════════════════════════════════════╣');
  console.error('║  1. https://cloud.mongodb.com → Network Access           ║');
  console.error('║  2. Add IP Address → "Allow Access from Anywhere"        ║');
  console.error('║     (0.0.0.0/0) — required for home/dev networks         ║');
  console.error('║  3. Wait 1–2 minutes, then run: npm run test:db          ║');
  console.error('║  4. Then: npm run seed && npm run dev                    ║');
  console.error('║                                                          ║');
  console.error('║  Or use local MongoDB (see README / docker-compose)      ║');
  console.error('╚══════════════════════════════════════════════════════════╝\n');
};

/**
 * Connect to MongoDB database
 */
const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  // Fix "unable to verify the first certificate" on some Windows/network setups (SSL inspection)
  const tlsInsecure = process.env.MONGODB_TLS_INSECURE === 'true';

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 20000,
      ...(tlsInsecure && {
        tls: true,
        tlsAllowInvalidCertificates: true,
      }),
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    printAtlasHelp();
    throw error;
  }
};

module.exports = connectDB;
