import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

export const jwtService = {
  signAccess(userId, role) {
    return jwt.sign({ sub: userId, role }, env.JWT_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES,
    });
  },

  signRefresh(userId) {
    return jwt.sign({ sub: userId, type: 'refresh' }, env.JWT_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES,
    });
  },

  verify(token) {
    return jwt.verify(token, env.JWT_SECRET);
  },

  async hashToken(token) {
    return bcrypt.hash(token, 10);
  },

  async compareToken(token, hash) {
    return bcrypt.compare(token, hash);
  },
};
