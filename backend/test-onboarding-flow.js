// Test onboarding flow end-to-end via HTTP API
const axios = require('axios');
const crypto = require('crypto');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env variables
dotenv.config();

const BASE_URL = 'http://localhost:5000/api';

// Helper to hash token for database lookup (same logic as auth controller)
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const generateActivationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

(async () => {
  let mongoConnected = false;
  
  try {
    console.log('\n🚀 ONBOARDING FLOW TEST\n');
    console.log('=' .repeat(60));

    // Connect to MongoDB with timeout
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/campus', {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 5000
    });
    mongoConnected = true;
    console.log('✅ MongoDB connected');

    // ========================================
    // STEP 1: Create invited user (simulating SuperAdmin approval)
    // ========================================
    console.log('\n📝 STEP 1: Create invited user (simulating SuperAdmin approval)');
    const User = require('./src/models/User');
    const rawToken = generateActivationToken();
    const hashedToken = hashToken(rawToken);
    const testEmail = `testadmin-${Date.now()}@test.com`;

    const testUser = await User.create({
      name: 'Test Admin User',
      email: testEmail,
      role: 'admin',
      college: 'COEP',
      isActive: false,
      status: 'invited',
      activationToken: hashedToken,
      activationExpires: Date.now() + 24 * 60 * 60 * 1000,
    });

    console.log('✅ User created with status "invited"');
    console.log(`   Email: ${testUser.email}`);
    console.log(`   Token: ${rawToken.substring(0, 20)}...`);
    console.log(`   Status: ${testUser.status}`);

    // ========================================
    // STEP 2: Verify Token
    // ========================================
    console.log('\n🔐 STEP 2: Verify activation token via API');
    try {
      const verifyRes = await axios.get(`${BASE_URL}/auth/verify-token?token=${rawToken}`);
      console.log('✅ Token verified successfully');
      console.log(`   Email: ${verifyRes.data.data.email}`);
      console.log(`   Role: ${verifyRes.data.data.role}`);
      console.log(`   College: ${verifyRes.data.data.college}`);
    } catch (error) {
      console.error('❌ Token verification failed:', error.response?.data?.message || error.message);
      throw error;
    }

    // ========================================
    // STEP 3: Activate Account
    // ========================================
    console.log('\n📋 STEP 3: Activate account with password');
    const password = 'TestPassword123!';
    try {
      const activateRes = await axios.post(`${BASE_URL}/auth/activate-account`, {
        token: rawToken,
        password,
      });

      console.log('✅ Account activated successfully');
      console.log(`   JWT Token: ${activateRes.data.token.substring(0, 30)}...`);
      console.log(`   Message: ${activateRes.data.message}`);

      const jwtToken = activateRes.data.token;

      // ========================================
      // STEP 4: Login
      // ========================================
      console.log('\n🔑 STEP 4: Login with credentials');
      try {
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
          email: testEmail,
          password,
        });

        console.log('✅ Login successful');
        console.log(`   JWT Token: ${loginRes.data.data.token.substring(0, 30)}...`);
        console.log(`   Role: ${loginRes.data.data.user.role}`);
        console.log(`   College: ${loginRes.data.data.user.college}`);
        console.log(`   Redirect Path: ${loginRes.data.data.redirectPath}`);

        // ========================================
        // STEP 5: Access Protected Route
        // ========================================
        console.log('\n🛡️  STEP 5: Access protected route with JWT');
        try {
          const profileRes = await axios.get(`${BASE_URL}/auth/profile`, {
            headers: {
              Authorization: `Bearer ${loginRes.data.data.token}`,
            },
          });

          console.log('✅ Protected route accessible');
          console.log(`   Name: ${profileRes.data.user.name}`);
          console.log(`   Email: ${profileRes.data.user.email}`);
          console.log(`   Status: ${profileRes.data.user.status}`);
          console.log(`   Is Active: ${profileRes.data.user.isActive}`);

          console.log('\n' + '='.repeat(60));
          console.log('\n✅ ALL TESTS PASSED! Onboarding flow is working correctly.\n');
          
        } catch (error) {
          console.error('❌ Protected route failed:', error.response?.data?.message || error.message);
          throw error;
        }
      } catch (error) {
        console.error('❌ Login failed:', error.response?.data?.message || error.message);
        throw error;
      }
    } catch (error) {
      console.error('❌ Account activation failed:', error.response?.data?.message || error.message);
      throw error;
    }
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  } finally {
    if (mongoConnected) {
      await mongoose.disconnect();
      console.log('\n📌 MongoDB disconnected');
    }
    process.exit(0);
  }
})();
