#!/usr/bin/env node

/**
 * Seed script — create test admin and candidate users
 * Usage: node scripts/seed-users.js
 */

const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config();

const User = require("../models/User");
const Candidate = require("../models/Candidate");
const token = require("../utils/token");

const { DEV_ADMIN_EMAIL: ADMIN_EMAIL, DEV_ADMIN_PASSWORD: ADMIN_PASSWORD,
  DEV_CANDIDATE_EMAIL: CANDIDATE_EMAIL, DEV_CANDIDATE_PASSWORD: CANDIDATE_PASSWORD } = process.env;

async function seedUsers() {
  if (![ADMIN_EMAIL, ADMIN_PASSWORD, CANDIDATE_EMAIL, CANDIDATE_PASSWORD].every(Boolean)) {
    console.error("Configure the four DEV_ account settings before seeding.");
    process.exit(1);
  }
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/ai-interview-bot");
    console.log("✅ Connected to MongoDB");

    // Seed Admin User
    let admin = await User.findOne({ email: ADMIN_EMAIL });
    if (admin) {
      console.log(`⚠️  Admin user already exists: ${ADMIN_EMAIL}`);
    } else {
      admin = new User({
        name: "Admin User",
        email: ADMIN_EMAIL,
        passwordHash: await token.hash(ADMIN_PASSWORD),
        role: "admin",
      });
      await admin.save();
      console.log(`✅ Admin user created: ${ADMIN_EMAIL}`);
    }

    // Seed Candidate User
    let candidate = await Candidate.findOne({ email: CANDIDATE_EMAIL });
    if (candidate) {
      console.log(`⚠️  Candidate user already exists: ${CANDIDATE_EMAIL}`);
    } else {
      candidate = new Candidate({
        name: "Test Candidate",
        email: CANDIDATE_EMAIL,
        passwordHash: await token.hash(CANDIDATE_PASSWORD),
        jobRole: "Software Engineer",
        experience: 3,
        skills: ["JavaScript", "React", "Node.js"],
        status: "pending",
      });
      await candidate.save();
      console.log(`✅ Candidate user created: ${CANDIDATE_EMAIL}`);
    }

    await mongoose.connection.close();
    console.log("✅ Database connection closed");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding users:", error.message);
    process.exit(1);
  }
}

seedUsers();
