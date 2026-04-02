import { encrypt, decrypt } from '@/utils/encryption';

describe('Encryption Utility (FIX-07)', () => {
    const testData = 'sensitive-bank-account-12345678';

    it('should encrypt and decrypt data correctly', () => {
        const encrypted = encrypt(testData);
        expect(encrypted).not.toBe(testData);
        expect(encrypted).toBeTruthy();

        const decrypted = decrypt(encrypted);
        expect(decrypted).toBe(testData);
    });

    it('should produce different ciphertexts for the same input (random IV)', () => {
        const encrypted1 = encrypt(testData);
        const encrypted2 = encrypt(testData);
        expect(encrypted1).not.toBe(encrypted2);

        // Both should decrypt to the same value
        expect(decrypt(encrypted1)).toBe(testData);
        expect(decrypt(encrypted2)).toBe(testData);
    });

    it('should handle empty strings', () => {
        const encrypted = encrypt('');
        const decrypted = decrypt(encrypted);
        expect(decrypted).toBe('');
    });

    it('should handle unicode strings (international bank names)', () => {
        const unicodeData = 'Müller & José — Société Générale';
        const encrypted = encrypt(unicodeData);
        const decrypted = decrypt(encrypted);
        expect(decrypted).toBe(unicodeData);
    });

    it('should throw on invalid encrypted data', () => {
        expect(() => decrypt('invalid-base64-data!!')).toThrow();
    });
});
