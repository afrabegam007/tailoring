import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const RESET_MESSAGE = 'If an administrator account matches that email, a password reset link will be sent.';

function getResetTransport() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPassword || !env.mailFrom) return null;
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: { user: env.smtpUser, pass: env.smtpPassword },
  });
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await query(
      'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];
    if (!user || !user.is_active) {
      return next(new AppError('Invalid email or password', 401));
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const result = await query(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    const user = result.rows[0];
    if (!user || !user.is_active) {
      return next(new AppError('User not found', 404));
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

export async function requestPasswordReset(req, res, next) {
  try {
    const transport = getResetTransport();
    if (!transport) {
      return next(new AppError('Password reset email is not configured on this server', 503));
    }

    const email = req.body.email.trim().toLowerCase();
    const result = await query(
      "SELECT id, name, email FROM users WHERE email = $1 AND role = 'admin' AND is_active = TRUE",
      [email]
    );
    const user = result.rows[0];
    if (!user) return res.json({ message: RESET_MESSAGE });

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    await query(
      `INSERT INTO admin_password_resets (user_id, token_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '30 minutes')`,
      [user.id, tokenHash]
    );

    const baseUrl = env.adminUrl || env.corsOrigin.split(',')[1]?.trim() || env.frontendUrl || env.corsOrigin.split(',')[0].trim();
    const resetUrl = `${baseUrl.replace(/\/$/, '')}/admin/reset-password?token=${rawToken}`;
    try {
      await transport.sendMail({
        from: env.mailFrom,
        to: user.email,
        subject: 'Reset your Ninila Designs admin password',
        text: `Hello ${user.name},\n\nUse this link to reset your admin password within 30 minutes:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
        html: `<p>Hello ${String(user.name).replace(/[<>]/g, '')},</p><p>Use this link to reset your Ninila Designs admin password within 30 minutes:</p><p><a href="${resetUrl}">Reset admin password</a></p><p>If you did not request this, ignore this email.</p>`,
      });
    } catch (error) {
      await query('DELETE FROM admin_password_resets WHERE token_hash = $1', [tokenHash]);
      return next(new AppError('Unable to send the password reset email right now', 503));
    }

    return res.json({ message: RESET_MESSAGE });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const passwordHash = await bcrypt.hash(password, 12);

    const updated = await withTransaction(async (client) => {
      const candidate = await client.query(
        `SELECT r.id, r.user_id FROM admin_password_resets r
         JOIN users u ON u.id = r.user_id
         WHERE r.token_hash = $1 AND r.used_at IS NULL AND r.expires_at > NOW()
           AND u.role = 'admin' AND u.is_active = TRUE`,
        [tokenHash]
      );
      if (!candidate.rows[0]) return false;

      const consumed = await client.query(
        `UPDATE admin_password_resets SET used_at = NOW()
         WHERE id = $1 AND used_at IS NULL AND expires_at > NOW()
         RETURNING user_id`,
        [candidate.rows[0].id]
      );
      if (!consumed.rows[0]) return false;
      const userId = consumed.rows[0].user_id;

      await client.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [passwordHash, userId]
      );
      await client.query(
        'UPDATE admin_password_resets SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL',
        [userId]
      );
      return true;
    });

    if (!updated) return next(new AppError('This reset link is invalid or has expired', 400));
    return res.json({ message: 'Password updated. Sign in with your new password.' });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const result = await query('SELECT password_hash FROM users WHERE id = $1 AND role = $2 AND is_active = TRUE', [req.user.id, 'admin']);
    if (!result.rows[0] || !(await bcrypt.compare(req.body.current_password, result.rows[0].password_hash))) {
      return next(new AppError('Current password is incorrect', 401));
    }
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, req.user.id]);
    return res.json({ message: 'Admin password updated successfully.' });
  } catch (err) { return next(err); }
}

function cleanAdminFields(body) {
  return {
    name: body.name.trim(),
    email: body.email.trim().toLowerCase(),
    phone: body.phone.trim(),
    password: body.password,
  };
}

export async function getAdminSetupStatus(_req, res, next) {
  try {
    const result = await query(
      `SELECT NOT EXISTS (SELECT 1 FROM admin_setup_state WHERE id = 1)
           AND NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin') AS available`
    );
    return res.json({ available: Boolean(result.rows[0]?.available) });
  } catch (err) { return next(err); }
}

export async function createFirstAdmin(req, res, next) {
  try {
    const admin = cleanAdminFields(req.body);
    const created = await withTransaction(async (client) => {
      const claim = await client.query(
        'INSERT INTO admin_setup_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING RETURNING id'
      );
      if (!claim.rows[0]) return null;

      const existing = await client.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
      if (existing.rows[0]) {
        await client.query('UPDATE admin_setup_state SET user_id = $1 WHERE id = 1', [existing.rows[0].id]);
        return null;
      }

      const passwordHash = await bcrypt.hash(admin.password, 12);
      const result = await client.query(
        `INSERT INTO users (name, email, phone, password_hash, role)
         VALUES ($1, $2, $3, $4, 'admin') RETURNING id, name, email, phone, role`,
        [admin.name, admin.email, admin.phone, passwordHash]
      );
      await client.query('UPDATE admin_setup_state SET user_id = $1 WHERE id = 1', [result.rows[0].id]);
      return result.rows[0];
    });

    if (!created) return next(new AppError('Admin setup is already complete. Sign in instead.', 409));
    return res.status(201).json({ message: 'Admin account created. You can now sign in.', user: created });
  } catch (err) {
    if (err.code === '23505') return next(new AppError('An account already uses that email or phone number', 409));
    return next(err);
  }
}

export async function createAdminByAdmin(req, res, next) {
  try {
    const admin = cleanAdminFields(req.body);
    const passwordHash = await bcrypt.hash(admin.password, 12);
    const result = await query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'admin') RETURNING id, name, email, phone, role, is_active, created_at`,
      [admin.name, admin.email, admin.phone, passwordHash]
    );
    return res.status(201).json({ message: 'Admin account created.', user: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return next(new AppError('An account already uses that email or phone number', 409));
    return next(err);
  }
}
