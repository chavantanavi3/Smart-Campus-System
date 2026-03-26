// backend/seeders/superadmin.seeder.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

// User Model (simplified for seeding)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  isActive: Boolean,
  createdAt: Date
});

const User = mongoose.model('User', userSchema);

const seedSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Superadmin details
    const superAdmin = {
      name: 'Super Admin',
      email: 'superadmin@example.com',
      password: 'Superadmin@123',
      role: 'superadmin',
      isActive: true,
      createdAt: new Date()
    };

    // Check if superadmin already exists
    const existing = await User.findOne({ 
      email: superAdmin.email,
      role: 'superadmin'
    });

    if (existing) {
      console.log('❌ Superadmin already exists!');
      console.log('Email:', existing.email);
      console.log('Role:', existing.role);
      process.exit(1);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(superAdmin.password, salt);

    // Create superadmin
    const user = await User.create({
      ...superAdmin,
      password: hashedPassword
    });

    console.log('\n✅ SUPERADMIN CREATED SUCCESSFULLY!');
    console.log('====================================');
    console.log('📧 Email:', superAdmin.email);
    console.log('🔑 Password:', superAdmin.password);
    console.log('👤 Role:', superAdmin.role);
    console.log('🆔 ID:', user._id);
    console.log('\n👉 Login at: http://localhost:5173/superadmin-login');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
    process.exit(0);
  }
};

seedSuperAdmin();