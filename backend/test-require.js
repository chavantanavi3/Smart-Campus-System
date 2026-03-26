try {
  require('./src/routes/auth.routes');
  console.log('auth.routes loaded successfully');
} catch (err) {
  console.error('require error:', err);
  process.exit(1);
}
