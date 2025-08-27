import bcrypt from 'bcrypt';
import { pool } from './database';

export async function setupDemoUser() {
  const demoPassword = 'demo1234';
  const demoEmail = 'demo@example.com';
  
  const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [demoEmail]);
  const passwordHash = await bcrypt.hash(demoPassword, 10);
  
  if (existingUser.rows.length === 0) {
    await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2)',
      [demoEmail, passwordHash]
    );
  } else {
    await pool.query(
      'UPDATE users SET password_hash = $1 WHERE email = $2',
      [passwordHash, demoEmail]
    );
  }
}