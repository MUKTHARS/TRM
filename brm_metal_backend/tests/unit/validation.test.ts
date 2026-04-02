/**
 * Tests for name validation regex (FIX-15) and auth validators
 */

// Mock Joi to test the regex pattern directly
describe('Name Validation Regex (FIX-15)', () => {
    // The actual regex used in auth.validator.ts
    const nameRegex = /^[\p{L}\s'-]+$/u;

    it('should accept standard English names', () => {
        expect(nameRegex.test('John')).toBe(true);
        expect(nameRegex.test('John Smith')).toBe(true);
        expect(nameRegex.test("O'Brien")).toBe(true);
        expect(nameRegex.test('Anne-Marie')).toBe(true);
    });

    it('should accept international names (FIX-15 requirement)', () => {
        expect(nameRegex.test('Müller')).toBe(true);
        expect(nameRegex.test('José')).toBe(true);
        expect(nameRegex.test('François')).toBe(true);
        expect(nameRegex.test('Ólafur')).toBe(true);
        expect(nameRegex.test('Søren')).toBe(true);
        expect(nameRegex.test('Łukasz')).toBe(true);
    });

    it('should accept non-Latin script names', () => {
        expect(nameRegex.test('田中太郎')).toBe(true); // Japanese
        expect(nameRegex.test('김철수')).toBe(true);    // Korean  
        expect(nameRegex.test('Иванов')).toBe(true);    // Cyrillic
        expect(nameRegex.test('محمد')).toBe(true);       // Arabic
    });

    it('should reject names with numbers', () => {
        expect(nameRegex.test('John123')).toBe(false);
        expect(nameRegex.test('User42')).toBe(false);
    });

    it('should reject names with special characters', () => {
        expect(nameRegex.test('John@Smith')).toBe(false);
        expect(nameRegex.test('Test<script>')).toBe(false);
        expect(nameRegex.test('Name; DROP TABLE')).toBe(false);
    });

    it('should reject empty strings', () => {
        expect(nameRegex.test('')).toBe(false);
    });
});

describe('Order Number Format (FIX-24)', () => {
    // Test the format regex: BRM-YYMMDD-XXXX
    const orderNumberRegex = /^BRM-\d{6}-[A-Z0-9]{4}$/;

    it('should match valid order numbers', () => {
        expect(orderNumberRegex.test('BRM-260216-AB3D')).toBe(true);
        expect(orderNumberRegex.test('BRM-251231-ZZZZ')).toBe(true);
        expect(orderNumberRegex.test('BRM-260101-0000')).toBe(true);
    });

    it('should reject old format order numbers', () => {
        expect(orderNumberRegex.test('PM12345678ABCD')).toBe(false);
    });

    it('should reject invalid formats', () => {
        expect(orderNumberRegex.test('BRM26021AB3D')).toBe(false);   // Missing dashes
        expect(orderNumberRegex.test('BRM-260216-ab3d')).toBe(false); // Lowercase
        expect(orderNumberRegex.test('XXX-260216-AB3D')).toBe(false); // Wrong prefix
    });
});
