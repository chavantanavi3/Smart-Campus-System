const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const createSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const users = db.collection('users');

    // SUPER ADMIN CREDENTIALS
    const superAdminData = {
      name: 'Super Admin',
      email: 'superadmin@campus.edu',
      password: 'SuperAdmin@123',
      role: 'super_admin',
      college: 'COEP', // Super admin can have any college
      isActive: true,
      createdAt: new Date()
    };

    // Check if already exists
    const existing = await users.findOne({ email: superAdminData.email });
    if (existing) {
      console.log('❌ Super admin already exists!');
      console.log('Email:', existing.email);
      console.log('Role:', existing.role);
      process.exit(1);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(superAdminData.password, salt);

    // Create super admin
    const result = await users.insertOne({
      ...superAdminData,
      password: hashedPassword
    });

    console.log('✅ SUPER ADMIN CREATED SUCCESSFULLY!');
    console.log('===================================');
    console.log('📧 Email:', superAdminData.email);
    console.log('🔑 Password:', superAdminData.password);
    console.log('👑 Role: super_admin');
    console.log('🆔 ID:', result.insertedId);
    console.log('\n👉 Use these credentials to login and create college admins:');
    console.log(`   http://localhost:5173/login`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createSuperAdmin();