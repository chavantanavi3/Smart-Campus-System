// scripts/create-admin.js
// Run: node scripts/create-admin.js

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const existing = await User.findOne({ email: "admin@test.com" });
    if (existing) {
      console.log("⚠️  Admin already exists with email admin@test.com");
      process.exit(0);
    }

    const admin = await User.create({
      name: "Admin",
      email: "admin@test.com",
      password: "admin@test.com",
      role: "admin",
      college: "COEP",
      isActive: true,
    });

    console.log("✅ Admin created successfully");
    console.log("   Email   :", admin.email);
    console.log("   Password: admin@test.com");
    console.log("   Role    :", admin.role);
    console.log("   College :", admin.college);
    console.log("   ID      :", admin._id);
  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

createAdmin();
