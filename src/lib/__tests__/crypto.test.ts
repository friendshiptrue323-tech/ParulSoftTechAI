import { describe, it, expect } from 'vitest';
import { encrypt, decrypt } from '../crypto';

describe('crypto helpers', () => {
  // Set a test key for the crypto module
  process.env.ENCRYPTION_KEY = 'test-encryption-key-for-vitest-only';

  it('encrypts and decrypts a string correctly', () => {
    const plaintext = 'sk-test-api-key-12345';
    const encrypted = encrypt(plaintext);
    expect(encrypted).not.toBe(plaintext);
    expect(encrypted.split('.').length).toBe(3); // iv.tag.ciphertext

    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(plaintext);
  });

  it('produces different ciphertexts for the same input (random IV)', () => {
    const e1 = encrypt('same-input');
    const e2 = encrypt('same-input');
    expect(e1).not.toBe(e2);
  });

  it('handles unicode and special characters', () => {
    const input = '🔑 secret-key-with-unicode-é-ü-ñ';
    const encrypted = encrypt(input);
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(input);
  });

  it('handles long strings', () => {
    const long = 'x'.repeat(10000);
    const encrypted = encrypt(long);
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(long);
  });
});
