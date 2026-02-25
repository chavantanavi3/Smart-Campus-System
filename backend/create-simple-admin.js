const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const createSimpleAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const users = db.collection('users');

    // SIMPLE CREDENTIALS - YOU CAN CHANGE THESE
    const adminData = {
      name: 'Super Admin',
      email: 'admin@college.edu',
      password: 'admin123',
      role: 'admin',
      college: 'COEP',
      isActive: true,
      createdAt: new Date()
    };

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminData.password, salt);

    // Create admin
    const result = await users.insertOne({
      ...adminData,
      password: hashedPassword
    });

    console.log('\n✅ ADMIN CREATED SUCCESSFULLY!');
    console.log('==============================');
    console.log('📧 Email:', adminData.email);
    console.log('🔑 Password:', adminData.password);
    console.log('👤 Role:', adminData.role);
    console.log('🆔 ID:', result.insertedId);
    console.log('\n👉 Go to: http://localhost:5173/login');
    console.log('👉 Login with these credentials\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createSimpleAdmin();