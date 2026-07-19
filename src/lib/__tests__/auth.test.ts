import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, sanitizeUser } from '../auth';

describe('auth helpers', () => {
  describe('hashPassword / verifyPassword', () => {
    it('hashes a password and verifies it correctly', async () => {
      const hash = await hashPassword('mypassword123');
      expect(hash).not.toBe('mypassword123');
      expect(hash.length).toBeGreaterThan(20);

      const valid = await verifyPassword('mypassword123', hash);
      expect(valid).toBe(true);
    });

    it('rejects an incorrect password', async () => {
      const hash = await hashPassword('correctpassword');
      const valid = await verifyPassword('wrongpassword', hash);
      expect(valid).toBe(false);
    });

    it('produces different hashes for the same password (salt)', async () => {
      const h1 = await hashPassword('samepass');
      const h2 = await hashPassword('samepass');
      expect(h1).not.toBe(h2);
    });
  });

  describe('sanitizeUser', () => {
    it('strips passwordHash from user object', () => {
      const user = {
        id: 'u1',
        name: 'Test',
        email: 'test@test.com',
        passwordHash: 'secret-hash',
        role: 'DEVELOPER',
      };
      const sanitized = sanitizeUser(user);
      expect(sanitized).not.toHaveProperty('passwordHash');
      expect(sanitized.id).toBe('u1');
      expect(sanitized.email).toBe('test@test.com');
    });

    it('preserves all non-sensitive fields', () => {
      const user = {
        id: 'u1',
        name: 'Test',
        email: 'test@test.com',
        passwordHash: 'secret-hash',
        role: 'ADMIN',
        title: 'Boss',
      };
      const sanitized = sanitizeUser(user);
      expect(sanitized.name).toBe('Test');
      expect(sanitized.role).toBe('ADMIN');
      expect(sanitized.title).toBe('Boss');
    });
  });
});
