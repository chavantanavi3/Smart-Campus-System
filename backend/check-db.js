const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const checkDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const users = db.collection('users');

    // Get ALL users
    const allUsers = await users.find({}).toArray();
    
    console.log('📋 ALL USERS IN DATABASE:');
    console.log('=========================');
    
    if (allUsers.length === 0) {
      console.log('❌ No users found in database!');
    } else {
      allUsers.forEach((user, index) => {
        console.log(`\n👤 User ${index + 1}:`);
        console.log(`   ID: ${user._id}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   College: ${user.college}`);
        console.log(`   Active: ${user.isActive}`);
        console.log(`   Has Password: ${user.password ? '✅' : '❌'}`);
      });
    }

    // Check specifically for admins
    const admins = await users.find({ role: 'admin' }).toArray();
    console.log('\n👑 ADMIN ACCOUNTS:');
    console.log('==================');
    
    if (admins.length === 0) {
      console.log('❌ No admin accounts found!');
      console.log('\n👉 You need to create an admin account first!');
    } else {
      admins.forEach((admin, index) => {
        console.log(`\n👑 Admin ${index + 1}:`);
        console.log(`   Name: ${admin.name}`);
        console.log(`   Email: ${admin.email}`);
        console.log(`   Password Hash: ${admin.password ? admin.password.substring(0, 20) + '...' : 'MISSING!'}`);
        console.log(`   Active: ${admin.isActive}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
    process.exit(0);
  }
};

checkDatabase();