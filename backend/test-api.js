#!/usr/bin/env node
/**
 * Smart Campus API Smoke Test Suite
 * Tests critical endpoints to verify backend is functioning correctly
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000';
const FRONTEND_URL = 'http://localhost:5173';

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m', 
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          body: data ? JSON.parse(data) : null,
          headers: res.headers,
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  log('\n╔═══════════════════════════════════════════╗', 'blue');
  log('║  Smart Campus Backend API Test Suite      ║', 'blue');
  log('╚═══════════════════════════════════════════╝\n', 'blue');

  let passed = 0;
  let failed = 0;

  // Test 1: Health Check
  try {
    log('TEST 1: Health Check', 'yellow');
    const res = await request('GET', '/health');
    if (res.status === 200 && res.body.status === 'success') {
      log('✓ PASSED: Server is running\n', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Expected 200 success, got ${res.status}\n`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}\n`, 'red');
    failed++;
  }

  // Test 2: Demo Request (Public Endpoint)
  try {
    log('TEST 2: Demo Request Submission', 'yellow');
    const res = await request('POST', '/api/public/demo-request', {
      name: 'Test User',
      email: 'test@example.com',
      collegeName: 'Test College',
      collegeSize: '500-1000',
      interestedModules: ['attendance', 'assignments'],
    });
    if (res.status === 201 && res.body.success) {
      log('✓ PASSED: Demo request accepted\n', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Expected 201 success, got ${res.status}\n`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}\n`, 'red');
    failed++;
  }

  // Test 3: Login with invalid credentials (should be rejected)
  try {
    log('TEST 3: Login Validation (Invalid Credentials)', 'yellow');
    const res = await request('POST', '/api/auth/login', {
      email: 'nonexistent@test.com',
      password: 'wrongpass',
    });
    if (res.status === 401 && !res.body.success) {
      log('✓ PASSED: Invalid credentials rejected\n', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Expected 401 error, got ${res.status}\n`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}\n`, 'red');
    failed++;
  }

  // Test 3b: Login with seeded superadmin (if present)
  try {
    log('TEST 3b: Login with superadmin credentials', 'yellow');
    const res = await request('POST', '/api/auth/login', {
      email: 'superadmin@example.com',
      password: 'Superadmin@123',
    });
    if (res.status === 200 && res.body.success && res.body.token) {
      log('✓ PASSED: Superadmin login successful\n', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Expected 200 with token, got ${res.status}\n`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}\n`, 'red');
    failed++;
  }

  // Test 4: Register Missing Fields
  try {
    log('TEST 4: Register Validation (Missing Fields)', 'yellow');
    const res = await request('POST', '/api/auth/register', {
      email: 'test@test.com',
      // Missing name, password, role, etc.
    });
    if (res.status >= 400) {
      log('✓ PASSED: Empty registration rejected\n', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Expected 4xx error, got ${res.status}\n`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}\n`, 'red');
    failed++;
  }

  // Test 5: Protected Route Without Token
  try {
    log('TEST 5: Protected Route Access (No Token)', 'yellow');
    const res = await request('GET', '/api/auth/profile');
    if (res.status === 401) {
      log('✓ PASSED: Unprotected access denied\n', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Expected 401 unauthorized, got ${res.status}\n`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}\n`, 'red');
    failed++;
  }

  // Summary
  log('\n╔═══════════════════════════════════════════╗', 'blue');
  log(`║  Test Results: ${passed} PASSED, ${failed} FAILED          ║`.padEnd(43) + '║', 'blue');
  log('╚═══════════════════════════════════════════╝\n', 'blue');

  if (failed === 0) {
    log('🎉 All tests passed! Backend is ready.', 'green');
    log(`📍 Backend: ${BASE_URL}`, 'blue');
    log(`📍 Frontend: ${FRONTEND_URL}\n`, 'blue');
    process.exit(0);
  } else {
    log(`⚠️  ${failed} test(s) failed. Please review.`, 'red');
    process.exit(1);
  }
}

// Wait for server to be ready
async function waitForServer(maxAttempts = 10) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await request('GET', '/health');
      return;
    } catch (error) {
      if (i < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      } else {
        throw new Error('Backend server not responding');
      }
    }
  }
}

// Main
(async () => {
  try {
    log('Waiting for backend server...', 'yellow');
    await waitForServer();
    log('Backend is ready!\n', 'green');
    await runTests();
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
    log('Make sure backend is running on port 5000', 'yellow');
    process.exit(1);
  }
})();
