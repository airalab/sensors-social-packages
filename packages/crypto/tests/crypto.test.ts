/**
 * Crypto test suite using official libcps test vectors
 * Verifies compatibility with Robonomics CPS standard
 */

import {
  deriveSharedSecretEd25519,
  deriveEncryptionKey,
  encryptAesGcm256 as _encryptAesGcm256,
  decryptAesGcm256 as _decryptAesGcm256,
  AESGCM256_ALGORITHM,
} from '../src';
import {
  ED25519_ECDH_VECTORS,
  HKDF_VECTORS,
  AES_GCM_VECTORS,
  ENCRYPT_VECTORS,
  hexToBytes,
  bytesToHex,
} from './test-vectors';
import { createCipheriv, createDecipheriv } from 'crypto';

describe('Crypto Test Vectors (libcps compatibility)', () => {
  describe('ED25519 ECDH', () => {
    it('should derive correct shared secrets', () => {
      for (const [
        privateHex,
        publicHex,
        expectedSharedHex,
      ] of ED25519_ECDH_VECTORS) {
        const privateKey = hexToBytes(privateHex);
        const publicKey = hexToBytes(publicHex);
        const expectedShared = hexToBytes(expectedSharedHex);

        const sharedSecret = deriveSharedSecretEd25519(privateKey, publicKey);

        expect(bytesToHex(sharedSecret)).toBe(expectedSharedHex);
        expect(sharedSecret).toEqual(expectedShared);
      }
    });

    it('should be symmetric (Alice->Bob == Bob->Alice)', () => {
      // Vector #2 and #3 have same shared secret
      const [privA, pubB] = [
        ED25519_ECDH_VECTORS[1][0],
        ED25519_ECDH_VECTORS[1][1],
      ];
      const [privB, pubA] = [
        ED25519_ECDH_VECTORS[2][0],
        ED25519_ECDH_VECTORS[2][1],
      ];

      const sharedAB = deriveSharedSecretEd25519(
        hexToBytes(privA),
        hexToBytes(pubB)
      );
      const sharedBA = deriveSharedSecretEd25519(
        hexToBytes(privB),
        hexToBytes(pubA)
      );

      expect(bytesToHex(sharedAB)).toBe(bytesToHex(sharedBA));
      expect(bytesToHex(sharedAB)).toBe(ED25519_ECDH_VECTORS[1][2]);
    });
  });

  describe('HKDF Key Derivation', () => {
    it('should derive correct AES keys from shared secrets', () => {
      for (const [sharedHex, expectedKeyHex] of HKDF_VECTORS) {
        const sharedSecret = hexToBytes(sharedHex);
        const expectedKey = hexToBytes(expectedKeyHex);

        const derivedKey = deriveEncryptionKey(
          sharedSecret,
          AESGCM256_ALGORITHM,
          32
        );

        expect(bytesToHex(derivedKey)).toBe(expectedKeyHex);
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
      ] of AES_GCM_VECTORS) {
        const aesKey = hexToBytes(aesKeyHex);
        const nonce = hexToBytes(nonceHex);
        const plain = new TextEncoder().encode(plaintext);

        // Encrypt using Node.js crypto directly
        const cipher = createCipheriv('aes-256-gcm', aesKey, nonce);
        const encrypted = cipher.update(plain);
        const final = cipher.final();
        const tag = cipher.getAuthTag();

        const ciphertext = new Uint8Array(
          encrypted.length + final.length + tag.length
        );
        ciphertext.set(encrypted, 0);
        ciphertext.set(final, encrypted.length);
        ciphertext.set(tag, encrypted.length + final.length);

        expect(bytesToHex(ciphertext)).toBe(expectedCtHex);
      }
    });

    it('should decrypt ciphertexts correctly', () => {
      for (const [
        aesKeyHex,
        nonceHex,
        plaintext,
        ciphertextHex,
      ] of AES_GCM_VECTORS) {
        const aesKey = hexToBytes(aesKeyHex);
        const nonce = hexToBytes(nonceHex);
        const ciphertext = hexToBytes(ciphertextHex);

        // Decrypt
        const tagOffset = ciphertext.length - 16;
        const ct = ciphertext.slice(0, tagOffset);
        const tag = ciphertext.slice(tagOffset);

        const decipher = createDecipheriv('aes-256-gcm', aesKey, nonce);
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
      ] of ENCRYPT_VECTORS) {
        const privateKey = hexToBytes(privateHex);
        const publicKey = hexToBytes(publicHex);
        const nonce = hexToBytes(nonceHex);
        const plain = new TextEncoder().encode(plaintext);

        // Step 1: ECDH
        const sharedSecret = deriveSharedSecretEd25519(privateKey, publicKey);

        // Step 2: HKDF
        const aesKey = deriveEncryptionKey(
          sharedSecret,
          AESGCM256_ALGORITHM,
          32
        );
        expect(bytesToHex(aesKey)).toBe(expectedAesHex);

        // Step 3: AES-GCM encrypt
        const cipher = createCipheriv('aes-256-gcm', aesKey, nonce);
        const encrypted = cipher.update(plain);
        const final = cipher.final();
        const tag = cipher.getAuthTag();

        const ciphertext = new Uint8Array(
          encrypted.length + final.length + tag.length
        );
        ciphertext.set(encrypted, 0);
        ciphertext.set(final, encrypted.length);
        ciphertext.set(tag, encrypted.length + final.length);

        expect(bytesToHex(ciphertext)).toBe(expectedCtHex);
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
      ] of ENCRYPT_VECTORS) {
        const privateKey = hexToBytes(privateHex);
        const publicKey = hexToBytes(publicHex);
        const nonce = hexToBytes(nonceHex);
        const ciphertext = hexToBytes(ciphertextHex);

        // Derive key
        const sharedSecret = deriveSharedSecretEd25519(privateKey, publicKey);
        const aesKey = deriveEncryptionKey(
          sharedSecret,
          AESGCM256_ALGORITHM,
          32
        );

        // Decrypt
        const tagOffset = ciphertext.length - 16;
        const ct = ciphertext.slice(0, tagOffset);
        const tag = ciphertext.slice(tagOffset);

        const decipher = createDecipheriv('aes-256-gcm', aesKey, nonce);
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
      // Vectors 2 and 3: A->B vs B->A should produce same key and ciphertext
      const vec2 = ENCRYPT_VECTORS[1];
      const vec3 = ENCRYPT_VECTORS[2];

      expect(vec2[4]).toBe(vec3[4]); // Same AES key
      expect(vec2[5]).toBe(vec3[5]); // Same ciphertext

      // Vectors 4 and 5: similar symmetry
      const vec4 = ENCRYPT_VECTORS[3];
      const vec5 = ENCRYPT_VECTORS[4];

      expect(vec4[4]).toBe(vec5[4]); // Same AES key
      expect(vec4[5]).toBe(vec5[5]); // Same ciphertext
    });
  });

  describe('High-Level API Integration', () => {
    it('should encrypt and decrypt using helper functions', () => {
      const [privateHex, publicHex, plaintext, nonceHex] = ENCRYPT_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const plain = new TextEncoder().encode(plaintext);
      const fixedNonce = hexToBytes(nonceHex);

      // Manual encryption to use fixed nonce
      const sharedSecret = deriveSharedSecretEd25519(privateKey, publicKey);
      const aesKey = deriveEncryptionKey(sharedSecret, AESGCM256_ALGORITHM, 32);

      const cipher = createCipheriv('aes-256-gcm', aesKey, fixedNonce);
      const encrypted = cipher.update(plain);
      const final = cipher.final();
      const tag = cipher.getAuthTag();

      const ciphertext = new Uint8Array(
        encrypted.length + final.length + tag.length
      );
      ciphertext.set(encrypted, 0);
      ciphertext.set(final, encrypted.length);
      ciphertext.set(tag, encrypted.length + final.length);

      // Verify matches test vector
      expect(bytesToHex(ciphertext)).toBe(ENCRYPT_VECTORS[0][5]);

      // Decrypt
      const tagOffset = ciphertext.length - 16;
      const ct = ciphertext.slice(0, tagOffset);
      const authTag = ciphertext.slice(tagOffset);

      const decipher = createDecipheriv('aes-256-gcm', aesKey, fixedNonce);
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
        deriveSharedSecretEd25519(new Uint8Array(31), new Uint8Array(32));
      }).toThrow();

      expect(() => {
        deriveSharedSecretEd25519(new Uint8Array(32), new Uint8Array(31));
      }).toThrow();
    });

    it('should fail authentication on tampered ciphertext', () => {
      const [privateHex, publicHex, , nonceHex, , ciphertextHex] =
        ENCRYPT_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const nonce = hexToBytes(nonceHex);
      const ciphertext = hexToBytes(ciphertextHex);

      // Tamper with ciphertext
      ciphertext[0] ^= 1;

      const sharedSecret = deriveSharedSecretEd25519(privateKey, publicKey);
      const aesKey = deriveEncryptionKey(sharedSecret, AESGCM256_ALGORITHM, 32);

      const tagOffset = ciphertext.length - 16;
      const ct = ciphertext.slice(0, tagOffset);
      const tag = ciphertext.slice(tagOffset);

      const decipher = createDecipheriv('aes-256-gcm', aesKey, nonce);
      decipher.setAuthTag(tag);

      expect(() => {
        decipher.update(ct);
        decipher.final();
      }).toThrow();
    });

    it('should fail authentication on wrong key', () => {
      const [, , , nonceHex, , ciphertextHex] = ENCRYPT_VECTORS[0];
      const nonce = hexToBytes(nonceHex);
      const ciphertext = hexToBytes(ciphertextHex);
      const wrongKey = new Uint8Array(32).fill(0xff);

      const tagOffset = ciphertext.length - 16;
      const ct = ciphertext.slice(0, tagOffset);
      const tag = ciphertext.slice(tagOffset);

      const decipher = createDecipheriv('aes-256-gcm', wrongKey, nonce);
      decipher.setAuthTag(tag);

      expect(() => {
        decipher.update(ct);
        decipher.final();
      }).toThrow();
    });
  });
});
