// Run with: npm run set-password
const rl = require('readline').createInterface({ input: process.stdin, output: process.stdout });
const { setPassword } = require('./auth');
rl.question('Username (press Enter for topssystems): ', name => rl.question('New password (at least 10 characters): ', pass => {
	rl.close();
	if (pass.length < 10) { console.log('Too short. Nothing was changed.'); process.exitCode = 1; return; }
	setPassword(name.trim() || 'topssystems', pass);
	console.log('Saved. You can log in with it now.');
}));
