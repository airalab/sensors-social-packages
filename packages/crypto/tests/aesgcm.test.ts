/**
 * AES-256-GCM test suite using official libcps test vectors
 * Verifies compatibility with Robonomics CPS standard
 */

import { deriveSharedSecretEd25519, deriveEncryptionKey } from '../src/kdf';
import {
  encryptAesGcm256,
  decryptAesGcm256,
  AESGCM256_ALGORITHM,
  AESGCM_NONCE_SIZE,
  AESGCM_TAG_SIZE,
} from '../src/aesgcm';
import {
  ED25519_ECDH_VECTORS,
  HKDF_VECTORS,
  AES_GCM_VECTORS,
  ENCRYPT_VECTORS,
  hexToBytes,
  bytesToHex,
} from './test-vectors';
import { createCipheriv, createDecipheriv } from 'crypto';

describe('AES-256-GCM Encryption', () => {
  describe('HKDF Key Derivation for AES-256-GCM', () => {
    it('should derive correct AES-256-GCM keys from all shared secrets', () => {
      HKDF_VECTORS.forEach(([sharedHex, expectedKeyHex]) => {
        const sharedSecret = hexToBytes(sharedHex);
        const expectedKey = hexToBytes(expectedKeyHex);

        const derivedKey = deriveEncryptionKey(
          sharedSecret,
          AESGCM256_ALGORITHM,
          32
        );

        expect(bytesToHex(derivedKey)).toBe(expectedKeyHex);
        expect(derivedKey).toEqual(expectedKey);
      });
    });
  });

  describe('libcps Test Vectors', () => {
    it('should produce correct ciphertexts for all test vectors', () => {
      AES_GCM_VECTORS.forEach(
        ([aesKeyHex, nonceHex, plaintext, expectedCtHex]) => {
          const aesKey = hexToBytes(aesKeyHex);
          const nonce = hexToBytes(nonceHex);
          const plain = new TextEncoder().encode(plaintext);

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
      );
    });

    it('should decrypt all ciphertexts correctly', () => {
      AES_GCM_VECTORS.forEach(
        ([aesKeyHex, nonceHex, plaintext, ciphertextHex]) => {
          const aesKey = hexToBytes(aesKeyHex);
          const nonce = hexToBytes(nonceHex);
          const ciphertext = hexToBytes(ciphertextHex);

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
      );
    });
  });

  describe('Full Encryption Pipeline', () => {
    it('should match libcps encryption results for all vectors', () => {
      ENCRYPT_VECTORS.forEach(
        ([
          privateHex,
          publicHex,
          plaintext,
          nonceHex,
          expectedAesHex,
          expectedCtHex,
        ]) => {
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

          // Step 3: AES-256-GCM encrypt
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
      );
    });

    it('should decrypt all vectors correctly (round-trip)', () => {
      ENCRYPT_VECTORS.forEach(
        ([privateHex, publicHex, plaintext, nonceHex, , ciphertextHex]) => {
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
      );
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
    it('should encrypt and decrypt using encryptAesGcm256/decryptAesGcm256 functions', () => {
      ENCRYPT_VECTORS.forEach(([privateHex, publicHex, plaintext]) => {
        const privateKey = hexToBytes(privateHex);
        const publicKey = hexToBytes(publicHex);
        const plain = new TextEncoder().encode(plaintext);

        // Encrypt using high-level API
        const { nonce, ciphertext } = encryptAesGcm256(
          plain,
          publicKey,
          privateKey
        );

        expect(nonce.length).toBe(12);
        expect(ciphertext.length).toBeGreaterThan(plain.length);

        // Decrypt using high-level API
        const decrypted = decryptAesGcm256(
          ciphertext,
          nonce,
          publicKey,
          privateKey
        );

        const decryptedText = new TextDecoder().decode(decrypted);
        expect(decryptedText).toBe(plaintext);
      });
    });

    it('should work with fixed nonce matching test vectors', () => {
      ENCRYPT_VECTORS.forEach(
        ([privateHex, publicHex, plaintext, nonceHex, , expectedCtHex]) => {
          const privateKey = hexToBytes(privateHex);
          const publicKey = hexToBytes(publicHex);
          const plain = new TextEncoder().encode(plaintext);
          const fixedNonce = hexToBytes(nonceHex);

          // Manual encryption with fixed nonce to match test vectors
          const sharedSecret = deriveSharedSecretEd25519(privateKey, publicKey);
          const aesKey = deriveEncryptionKey(
            sharedSecret,
            AESGCM256_ALGORITHM,
            32
          );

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

          expect(bytesToHex(ciphertext)).toBe(expectedCtHex);

          // Decrypt using high-level API
          const decrypted = decryptAesGcm256(
            ciphertext,
            fixedNonce,
            publicKey,
            privateKey
          );

          expect(new TextDecoder().decode(decrypted)).toBe(plaintext);
        }
      );
    });

    it('should handle different message sizes', () => {
      const [privateHex, publicHex] = ED25519_ECDH_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);

      const testMessages = [
        '',
        'a',
        'Hello, World!',
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
        'A'.repeat(1000),
        'Multi\nLine\nText\nWith\nSpecial\nChars: 🚀 🌟 ✨',
      ];

      testMessages.forEach((message) => {
        const plain = new TextEncoder().encode(message);

        const { nonce, ciphertext } = encryptAesGcm256(
          plain,
          publicKey,
          privateKey
        );

        expect(nonce.length).toBe(AESGCM_NONCE_SIZE);
        expect(ciphertext.length).toBe(plain.length + AESGCM_TAG_SIZE);

        const decrypted = decryptAesGcm256(
          ciphertext,
          nonce,
          publicKey,
          privateKey
        );

        expect(new TextDecoder().decode(decrypted)).toBe(message);
      });
    });
  });

  describe('Error Handling', () => {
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
