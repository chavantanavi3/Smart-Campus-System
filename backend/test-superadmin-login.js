#!/usr/bin/env node
/**
 * Superadmin Login Test
 * Tests superadmin authentication flow end-to-end
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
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

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function runTests() {
  log('\n╔════════════════════════════════════════╗', 'blue');
  log('║  Superadmin Login Test Suite           ║', 'blue');
  log('╚════════════════════════════════════════╝\n', 'blue');

  let passed = 0;
  let failed = 0;

  // Test 1: Login with correct credentials
  try {
    log('TEST 1: Superadmin Login (Valid Credentials)', 'yellow');
    const res = await request('POST', '/api/auth/login', {
      email: 'superadmin@campus.edu',
      password: 'SuperAdmin@123',
    });

    if (res.status === 200 && res.body.success && res.body.token) {
      log('✓ PASSED: Login successful', 'green');
      log(`  • Role: ${res.body.user.role}`, 'cyan');
      log(`  • Email: ${res.body.user.email}`, 'cyan');
      log(`  • Token received: ${res.body.token.substring(0, 20)}...`, 'cyan');
      passed++;

      // Test 2: Access getMe endpoint with token
      try {
        log('\nTEST 2: Get Current User (with token)', 'yellow');
        const meRes = await request(
          'GET',
          '/api/auth/me',
          null,
          { Authorization: `Bearer ${res.body.token}` }
        );

        if (meRes.status === 200 && meRes.body.data.role === 'superadmin') {
          log('✓ PASSED: User verified with token', 'green');
          log(`  • Authenticated role: ${meRes.body.data.role}`, 'cyan');
          passed++;
        } else {
          log(`✗ FAILED: Expected superadmin role, got ${meRes.body.data?.role}`, 'red');
          failed++;
        }
      } catch (error) {
        log(`✗ FAILED: ${error.message}`, 'red');
        failed++;
      }
    } else {
      log(`✗ FAILED: Expected 200 success, got ${res.status}`, 'red');
      log(`  Response: ${JSON.stringify(res.body)}`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}`, 'red');
    failed++;
  }

  // Test 3: Login with incorrect password
  try {
    log('\nTEST 3: Login Validation (Wrong Password)', 'yellow');
    const res = await request('POST', '/api/auth/login', {
      email: 'superadmin@campus.edu',
      password: 'WrongPassword',
    });

    if (res.status === 401 && !res.body.success) {
      log('✓ PASSED: Wrong password rejected', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Expected 401 unauthorized, got ${res.status}`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}`, 'red');
    failed++;
  }

  // Test 4: Check role format
  try {
    log('\nTEST 4: Role String Verification', 'yellow');
    const res = await request('POST', '/api/auth/login', {
      email: 'superadmin@campus.edu',
      password: 'SuperAdmin@123',
    });

    if (res.body.user.role === 'superadmin') {
      log('✓ PASSED: Role is "superadmin" (not "super_admin")', 'green');
      passed++;
    } else {
      log(`✗ FAILED: Role should be "superadmin", got "${res.body.user.role}"`, 'red');
      failed++;
    }
  } catch (error) {
    log(`✗ FAILED: ${error.message}`, 'red');
    failed++;
  }

  // Summary
  log('\n╔════════════════════════════════════════╗', 'blue');
  log(`║  Results: ${passed} PASSED, ${failed} FAILED      ║`.padEnd(38) + '║', 'blue');
  log('╚════════════════════════════════════════╝\n', 'blue');

  if (failed === 0) {
    log('🎉 All tests passed! Superadmin login working correctly.', 'green');
    log('\nLogin Credentials:', 'cyan');
    log('  Email: superadmin@campus.edu', 'cyan');
    log('  Password: SuperAdmin@123', 'cyan');
    log('  Dashboard: http://localhost:5173/login', 'cyan');
    process.exit(0);
  } else {
    log(`⚠️  ${failed} test(s) failed. Check the errors above.`, 'red');
    process.exit(1);
  }
}

// Wait for server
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
    await runTests();
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
    log('Make sure backend is running on port 5000', 'yellow');
    process.exit(1);
  }
})();
