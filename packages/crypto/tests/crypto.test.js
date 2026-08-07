'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
const src_1 = require('../src');
const test_vectors_1 = require('./test-vectors');
const crypto_1 = require('crypto');
describe('Crypto Test Vectors (libcps compatibility)', () => {
  describe('ED25519 ECDH', () => {
    it('should derive correct shared secrets', () => {
      for (const [
        privateHex,
        publicHex,
        expectedSharedHex,
      ] of test_vectors_1.ED25519_ECDH_VECTORS) {
        const privateKey = (0, test_vectors_1.hexToBytes)(privateHex);
        const publicKey = (0, test_vectors_1.hexToBytes)(publicHex);
        const expectedShared = (0, test_vectors_1.hexToBytes)(
          expectedSharedHex
        );
        const sharedSecret = (0, src_1.deriveSharedSecretEd25519)(
          privateKey,
          publicKey
        );
        expect((0, test_vectors_1.bytesToHex)(sharedSecret)).toBe(
          expectedSharedHex
        );
        expect(sharedSecret).toEqual(expectedShared);
      }
    });
    it('should be symmetric (Alice->Bob == Bob->Alice)', () => {
      const [privA, pubB] = [
        test_vectors_1.ED25519_ECDH_VECTORS[1][0],
        test_vectors_1.ED25519_ECDH_VECTORS[1][1],
      ];
      const [privB, pubA] = [
        test_vectors_1.ED25519_ECDH_VECTORS[2][0],
        test_vectors_1.ED25519_ECDH_VECTORS[2][1],
      ];
      const sharedAB = (0, src_1.deriveSharedSecretEd25519)(
        (0, test_vectors_1.hexToBytes)(privA),
        (0, test_vectors_1.hexToBytes)(pubB)
      );
      const sharedBA = (0, src_1.deriveSharedSecretEd25519)(
        (0, test_vectors_1.hexToBytes)(privB),
        (0, test_vectors_1.hexToBytes)(pubA)
      );
      expect((0, test_vectors_1.bytesToHex)(sharedAB)).toBe(
        (0, test_vectors_1.bytesToHex)(sharedBA)
      );
      expect((0, test_vectors_1.bytesToHex)(sharedAB)).toBe(
        test_vectors_1.ED25519_ECDH_VECTORS[1][2]
      );
    });
  });
  describe('HKDF Key Derivation', () => {
    it('should derive correct AES keys from shared secrets', () => {
      for (const [sharedHex, expectedKeyHex] of test_vectors_1.HKDF_VECTORS) {
        const sharedSecret = (0, test_vectors_1.hexToBytes)(sharedHex);
        const expectedKey = (0, test_vectors_1.hexToBytes)(expectedKeyHex);
        const derivedKey = (0, src_1.deriveEncryptionKey)(
          sharedSecret,
          src_1.AESGCM256_ALGORITHM,
          32
        );
        expect((0, test_vectors_1.bytesToHex)(derivedKey)).toBe(expectedKeyHex);
        expect(derivedKey).toEqual(expectedKey);
      }
    });
  });
  describe('AES-256-GCM Encryption', () => {
    it('should produce correct ciphertexts with test vectors', () => {
      for (const [
        aesKeyHex,
        nonceHex,
        plaintext,
        expectedCtHex,
      ] of test_vectors_1.AES_GCM_VECTORS) {
        const aesKey = (0, test_vectors_1.hexToBytes)(aesKeyHex);
        const nonce = (0, test_vectors_1.hexToBytes)(nonceHex);
        const plain = new TextEncoder().encode(plaintext);
        const cipher = (0, crypto_1.createCipheriv)(
          'aes-256-gcm',
          aesKey,
          nonce
        );
        const encrypted = cipher.update(plain);
        const final = cipher.final();
        const tag = cipher.getAuthTag();
        const ciphertext = new Uint8Array(
          encrypted.length + final.length + tag.length
        );
        ciphertext.set(encrypted, 0);
        ciphertext.set(final, encrypted.length);
        ciphertext.set(tag, encrypted.length + final.length);
        expect((0, test_vectors_1.bytesToHex)(ciphertext)).toBe(expectedCtHex);
      }
    });
    it('should decrypt ciphertexts correctly', () => {
      for (const [
        aesKeyHex,
        nonceHex,
        plaintext,
        ciphertextHex,
      ] of test_vectors_1.AES_GCM_VECTORS) {
        const aesKey = (0, test_vectors_1.hexToBytes)(aesKeyHex);
        const nonce = (0, test_vectors_1.hexToBytes)(nonceHex);
        const ciphertext = (0, test_vectors_1.hexToBytes)(ciphertextHex);
        const tagOffset = ciphertext.length - 16;
        const ct = ciphertext.slice(0, tagOffset);
        const tag = ciphertext.slice(tagOffset);
        const decipher = (0, crypto_1.createDecipheriv)(
          'aes-256-gcm',
          aesKey,
          nonce
        );
        decipher.setAuthTag(tag);
        const decrypted = decipher.update(ct);
        const final = decipher.final();
        const result = new Uint8Array(decrypted.length + final.length);
        result.set(decrypted, 0);
        result.set(final, decrypted.length);
        const decryptedText = new TextDecoder().decode(result);
        expect(decryptedText).toBe(plaintext);
      }
    });
  });
  describe('Full Encryption Pipeline', () => {
    it('should match libcps encryption results', () => {
      for (const [
        privateHex,
        publicHex,
        plaintext,
        nonceHex,
        expectedAesHex,
        expectedCtHex,
      ] of test_vectors_1.ENCRYPT_VECTORS) {
        const privateKey = (0, test_vectors_1.hexToBytes)(privateHex);
        const publicKey = (0, test_vectors_1.hexToBytes)(publicHex);
        const nonce = (0, test_vectors_1.hexToBytes)(nonceHex);
        const plain = new TextEncoder().encode(plaintext);
        const sharedSecret = (0, src_1.deriveSharedSecretEd25519)(
          privateKey,
          publicKey
        );
        const aesKey = (0, src_1.deriveEncryptionKey)(
          sharedSecret,
          src_1.AESGCM256_ALGORITHM,
          32
        );
        expect((0, test_vectors_1.bytesToHex)(aesKey)).toBe(expectedAesHex);
        const cipher = (0, crypto_1.createCipheriv)(
          'aes-256-gcm',
          aesKey,
          nonce
        );
        const encrypted = cipher.update(plain);
        const final = cipher.final();
        const tag = cipher.getAuthTag();
        const ciphertext = new Uint8Array(
          encrypted.length + final.length + tag.length
        );
        ciphertext.set(encrypted, 0);
        ciphertext.set(final, encrypted.length);
        ciphertext.set(tag, encrypted.length + final.length);
        expect((0, test_vectors_1.bytesToHex)(ciphertext)).toBe(expectedCtHex);
      }
    });
    it('should decrypt correctly (round-trip)', () => {
      for (const [
        privateHex,
        publicHex,
        plaintext,
        nonceHex,
        ,
        ciphertextHex,
      ] of test_vectors_1.ENCRYPT_VECTORS) {
        const privateKey = (0, test_vectors_1.hexToBytes)(privateHex);
        const publicKey = (0, test_vectors_1.hexToBytes)(publicHex);
        const nonce = (0, test_vectors_1.hexToBytes)(nonceHex);
        const ciphertext = (0, test_vectors_1.hexToBytes)(ciphertextHex);
        const sharedSecret = (0, src_1.deriveSharedSecretEd25519)(
          privateKey,
          publicKey
        );
        const aesKey = (0, src_1.deriveEncryptionKey)(
          sharedSecret,
          src_1.AESGCM256_ALGORITHM,
          32
        );
        const tagOffset = ciphertext.length - 16;
        const ct = ciphertext.slice(0, tagOffset);
        const tag = ciphertext.slice(tagOffset);
        const decipher = (0, crypto_1.createDecipheriv)(
          'aes-256-gcm',
          aesKey,
          nonce
        );
        decipher.setAuthTag(tag);
        const decrypted = decipher.update(ct);
        const final = decipher.final();
        const result = new Uint8Array(decrypted.length + final.length);
        result.set(decrypted, 0);
        result.set(final, decrypted.length);
        const decryptedText = new TextDecoder().decode(result);
        expect(decryptedText).toBe(plaintext);
      }
    });
    it('should verify DH symmetry in full pipeline', () => {
      const vec2 = test_vectors_1.ENCRYPT_VECTORS[1];
      const vec3 = test_vectors_1.ENCRYPT_VECTORS[2];
      expect(vec2[4]).toBe(vec3[4]);
      expect(vec2[5]).toBe(vec3[5]);
      const vec4 = test_vectors_1.ENCRYPT_VECTORS[3];
      const vec5 = test_vectors_1.ENCRYPT_VECTORS[4];
      expect(vec4[4]).toBe(vec5[4]);
      expect(vec4[5]).toBe(vec5[5]);
    });
  });
  describe('High-Level API Integration', () => {
    it('should encrypt and decrypt using helper functions', () => {
      const [privateHex, publicHex, plaintext, nonceHex] =
        test_vectors_1.ENCRYPT_VECTORS[0];
      const privateKey = (0, test_vectors_1.hexToBytes)(privateHex);
      const publicKey = (0, test_vectors_1.hexToBytes)(publicHex);
      const plain = new TextEncoder().encode(plaintext);
      const fixedNonce = (0, test_vectors_1.hexToBytes)(nonceHex);
      const sharedSecret = (0, src_1.deriveSharedSecretEd25519)(
        privateKey,
        publicKey
      );
      const aesKey = (0, src_1.deriveEncryptionKey)(
        sharedSecret,
        src_1.AESGCM256_ALGORITHM,
        32
      );
      const cipher = (0, crypto_1.createCipheriv)(
        'aes-256-gcm',
        aesKey,
        fixedNonce
      );
      const encrypted = cipher.update(plain);
      const final = cipher.final();
      const tag = cipher.getAuthTag();
      const ciphertext = new Uint8Array(
        encrypted.length + final.length + tag.length
      );
      ciphertext.set(encrypted, 0);
      ciphertext.set(final, encrypted.length);
      ciphertext.set(tag, encrypted.length + final.length);
      expect((0, test_vectors_1.bytesToHex)(ciphertext)).toBe(
        test_vectors_1.ENCRYPT_VECTORS[0][5]
      );
      const tagOffset = ciphertext.length - 16;
      const ct = ciphertext.slice(0, tagOffset);
      const authTag = ciphertext.slice(tagOffset);
      const decipher = (0, crypto_1.createDecipheriv)(
        'aes-256-gcm',
        aesKey,
        fixedNonce
      );
      decipher.setAuthTag(authTag);
      const decrypted = decipher.update(ct);
      const finalDec = decipher.final();
      const result = new Uint8Array(decrypted.length + finalDec.length);
      result.set(decrypted, 0);
      result.set(finalDec, decrypted.length);
      expect(new TextDecoder().decode(result)).toBe(plaintext);
    });
  });
  describe('Edge Cases and Error Handling', () => {
    it('should throw on invalid key sizes', () => {
      expect(() => {
        (0, src_1.deriveSharedSecretEd25519)(
          new Uint8Array(31),
          new Uint8Array(32)
        );
      }).toThrow();
      expect(() => {
        (0, src_1.deriveSharedSecretEd25519)(
          new Uint8Array(32),
          new Uint8Array(31)
        );
      }).toThrow();
    });
    it('should fail authentication on tampered ciphertext', () => {
      const [privateHex, publicHex, , nonceHex, , ciphertextHex] =
        test_vectors_1.ENCRYPT_VECTORS[0];
      const privateKey = (0, test_vectors_1.hexToBytes)(privateHex);
      const publicKey = (0, test_vectors_1.hexToBytes)(publicHex);
      const nonce = (0, test_vectors_1.hexToBytes)(nonceHex);
      const ciphertext = (0, test_vectors_1.hexToBytes)(ciphertextHex);
      ciphertext[0] ^= 1;
      const sharedSecret = (0, src_1.deriveSharedSecretEd25519)(
        privateKey,
        publicKey
      );
      const aesKey = (0, src_1.deriveEncryptionKey)(
        sharedSecret,
        src_1.AESGCM256_ALGORITHM,
        32
      );
      const tagOffset = ciphertext.length - 16;
      const ct = ciphertext.slice(0, tagOffset);
      const tag = ciphertext.slice(tagOffset);
      const decipher = (0, crypto_1.createDecipheriv)(
        'aes-256-gcm',
        aesKey,
        nonce
      );
      decipher.setAuthTag(tag);
      expect(() => {
        decipher.update(ct);
        decipher.final();
      }).toThrow();
    });
    it('should fail authentication on wrong key', () => {
      const [, , , nonceHex, , ciphertextHex] =
        test_vectors_1.ENCRYPT_VECTORS[0];
      const nonce = (0, test_vectors_1.hexToBytes)(nonceHex);
      const ciphertext = (0, test_vectors_1.hexToBytes)(ciphertextHex);
      const wrongKey = new Uint8Array(32).fill(0xff);
      const tagOffset = ciphertext.length - 16;
      const ct = ciphertext.slice(0, tagOffset);
      const tag = ciphertext.slice(tagOffset);
      const decipher = (0, crypto_1.createDecipheriv)(
        'aes-256-gcm',
        wrongKey,
        nonce
      );
      decipher.setAuthTag(tag);
      expect(() => {
        decipher.update(ct);
        decipher.final();
      }).toThrow();
    });
  });
});
//# sourceMappingURL=crypto.test.js.map
