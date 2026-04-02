#!/usr/bin/env node

/**
 * Diagnostic script to check KYC upload path configuration
 * Run: node scripts/diagnose-kyc-path.js
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

console.log('\n========== KYC Path Diagnosis ==========\n');

// 1. Check .env.dev file
console.log('1️⃣  Checking .env.dev file...');
const envPath = path.join(__dirname, '../.env.dev');
if (fs.existsSync(envPath)) {
  console.log(`   ✅ File exists: ${envPath}`);
  
  const envContent = fs.readFileSync(envPath, 'utf8');
  const kycEnvLine = envContent
    .split('\n')
    .find(line => line.trim().startsWith('KYC_UPLOAD_DIR'));
  
  if (kycEnvLine) {
    console.log(`   ✅ KYC_UPLOAD_DIR found: ${kycEnvLine}`);
  } else {
    console.log(`   ⚠️  KYC_UPLOAD_DIR NOT found in .env.dev`);
  }
} else {
  console.log(`   ❌ File not found: ${envPath}`);
}

// 2. Check process.env
console.log('\n2️⃣  Checking process.env...');
dotenv.config({ path: envPath });
const envVar = process.env.KYC_UPLOAD_DIR;
if (envVar) {
  console.log(`   ✅ KYC_UPLOAD_DIR from environment: ${envVar}`);
} else {
  console.log(`   ❌ KYC_UPLOAD_DIR not set in environment`);
  console.log(`   ℹ️  Will use default: ./uploads/kyc`);
}

// 3. Check configured path
console.log('\n3️⃣  Checking configured path...');
const configuredPath = envVar || path.join(process.cwd(), 'uploads', 'kyc');
console.log(`   📁 Configured path: ${configuredPath}`);

// 4. Check if directory exists
console.log('\n4️⃣  Checking if directory exists...');
if (fs.existsSync(configuredPath)) {
  console.log(`   ✅ Directory exists: ${configuredPath}`);
  
  // Check if readable
  try {
    fs.accessSync(configuredPath, fs.constants.R_OK);
    console.log(`   ✅ Directory is readable`);
  } catch {
    console.log(`   ❌ Directory is NOT readable (permission denied)`);
  }
  
  // Check if writable
  try {
    fs.accessSync(configuredPath, fs.constants.W_OK);
    console.log(`   ✅ Directory is writable`);
  } catch {
    console.log(`   ❌ Directory is NOT writable (permission denied)`);
  }
  
  // List files
  console.log('\n   Files in directory:');
  const files = fs.readdirSync(configuredPath);
  if (files.length === 0) {
    console.log(`   ℹ️  Directory is empty`);
  } else {
    files.slice(0, 5).forEach(file => {
      const filePath = path.join(configuredPath, file);
      const stats = fs.statSync(filePath);
      console.log(`   📄 ${file} (${stats.size} bytes)`);
    });
    if (files.length > 5) {
      console.log(`   ... and ${files.length - 5} more files`);
    }
  }
} else {
  console.log(`   ❌ Directory does NOT exist: ${configuredPath}`);
  console.log(`   ℹ️  Will be created on first upload`);
}

// 5. Check default path
console.log('\n5️⃣  Checking default fallback path...');
const defaultPath = path.join(process.cwd(), 'uploads', 'kyc');
if (fs.existsSync(defaultPath)) {
  const files = fs.readdirSync(defaultPath);
  console.log(`   ℹ️  Default path exists with ${files.length} files`);
  console.log(`   📁 Path: ${defaultPath}`);
} else {
  console.log(`   ℹ️  Default path does not exist`);
  console.log(`   📁 Path: ${defaultPath}`);
}

// 6. Check config.ts
console.log('\n6️⃣  Checking config.ts...');
const configPath = path.join(__dirname, '../src/config/index.ts');
if (fs.existsSync(configPath)) {
  console.log(`   ✅ Config file exists: ${configPath}`);
  const configContent = fs.readFileSync(configPath, 'utf8');
  if (configContent.includes('KYC_UPLOAD_DIR')) {
    console.log(`   ✅ KYC_UPLOAD_DIR is referenced in config`);
  } else {
    console.log(`   ❌ KYC_UPLOAD_DIR is NOT referenced in config`);
  }
} else {
  console.log(`   ❌ Config file not found`);
}

// 7. Summary
console.log('\n========== Summary ==========\n');
if (envVar && fs.existsSync(configuredPath)) {
  console.log('✅ Configuration looks good!');
  console.log(`   KYC_UPLOAD_DIR is set to: ${configuredPath}`);
  console.log(`   Directory exists and is accessible`);
  console.log('\nDocuments will be uploaded to and served from:');
  console.log(`   ${configuredPath}/`);
} else if (envVar && !fs.existsSync(configuredPath)) {
  console.log('⚠️  Configuration has issues:');
  console.log(`   KYC_UPLOAD_DIR is set but directory does not exist`);
  console.log(`   Path: ${configuredPath}`);
  console.log('\nFix:');
  console.log(`   mkdir -p "${configuredPath}"`);
  console.log(`   chmod 755 "${configuredPath}"`);
} else {
  console.log('⚠️  Configuration issue:');
  console.log(`   KYC_UPLOAD_DIR is NOT set. It is required (no project-root fallback).`);
  console.log('\nTo fix, set in .env (or .env.dev):');
  console.log(`   KYC_UPLOAD_DIR="/var/data/brm/kyc"   (prod or shared)`);
  console.log(`   or KYC_UPLOAD_DIR="./data/kyc"      (dev, relative to app root)`);
}

console.log('\n=====================================\n');
