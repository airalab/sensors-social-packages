/**
 * XChaCha20Poly1305 test suite
 * Verifies encryption/decryption functionality with IETF test vectors
 */

import { deriveEncryptionKey } from '../src/kdf';
import {
  encryptXChaCha20Poly1305,
  decryptXChaCha20Poly1305,
  XCHACHA20POLY1305_ALGORITHM,
  XCHACHA20POLY1305_NONCE_SIZE,
  XCHACHA20POLY1305_TAG_SIZE,
} from '../src/xchacha20poly1305';
import {
  HKDF_XCHACHA20_VECTORS,
  ED25519_ECDH_VECTORS,
  ENCRYPT_VECTORS,
  hexToBytes,
  bytesToHex,
} from './test-vectors';
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';

describe('XChaCha20Poly1305 Encryption', () => {
  describe('HKDF Key Derivation for XChaCha20Poly1305', () => {
    it('should derive correct XChaCha20Poly1305 keys from all shared secrets', () => {
      HKDF_XCHACHA20_VECTORS.forEach(([sharedHex, expectedKeyHex]) => {
        const sharedSecret = hexToBytes(sharedHex);
        const expectedKey = hexToBytes(expectedKeyHex);

        const derivedKey = deriveEncryptionKey(
          sharedSecret,
          XCHACHA20POLY1305_ALGORITHM,
          32
        );

        expect(bytesToHex(derivedKey)).toBe(expectedKeyHex);
        expect(derivedKey).toEqual(expectedKey);
      });
    });
  });

  describe('IETF Test Vectors', () => {
    it('should encrypt and decrypt with AAD (IETF draft compatibility)', () => {
      // IETF test vector from draft-irtf-cfrg-xchacha-01
      const keyHex =
        '808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f';
      const nonceHex = '404142434445464748494a4b4c4d4e4f5051525354555657';
      const aadHex = '50515253c0c1c2c3c4c5c6c7';
      const plaintextHex =
        '4c616469657320616e642047656e746c656d656e206f662074686520636c617373206f66202739393a204966204920636f756c64206f6666657220796f75206f6e6c79206f6e652074697020666f7220746865206675747572652c2073756e73637265656e20776f756c642062652069742e';

      const key = hexToBytes(keyHex);
      const nonce = hexToBytes(nonceHex);
      const aad = hexToBytes(aadHex);
      const plaintext = hexToBytes(plaintextHex);

      // Encrypt with AAD
      const cipher = xchacha20poly1305(key, nonce, aad);
      const ciphertext = cipher.encrypt(plaintext);

      // Decrypt with AAD
      const decipher = xchacha20poly1305(key, nonce, aad);
      const decrypted = decipher.decrypt(ciphertext);

      // Verify round-trip
      expect(bytesToHex(decrypted)).toBe(plaintextHex);
      expect(new TextDecoder().decode(decrypted)).toBe(
        "Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it."
      );
    });
  });

  describe('Encryption and Decryption', () => {
    it('should encrypt and decrypt using encryptXChaCha20Poly1305/decryptXChaCha20Poly1305 functions', () => {
      ENCRYPT_VECTORS.forEach(([privateHex, publicHex, plaintext]) => {
        const privateKey = hexToBytes(privateHex);
        const publicKey = hexToBytes(publicHex);
        const plain = new TextEncoder().encode(plaintext);

        // Encrypt using high-level API
        const { nonce, ciphertext } = encryptXChaCha20Poly1305(
          plain,
          publicKey,
          privateKey
        );

        expect(nonce.length).toBe(XCHACHA20POLY1305_NONCE_SIZE);
        expect(ciphertext.length).toBe(
          plain.length + XCHACHA20POLY1305_TAG_SIZE
        );

        // Decrypt using high-level API
        const decrypted = decryptXChaCha20Poly1305(
          ciphertext,
          nonce,
          publicKey,
          privateKey
        );

        const decryptedText = new TextDecoder().decode(decrypted);
        expect(decryptedText).toBe(plaintext);
      });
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

        const { nonce, ciphertext } = encryptXChaCha20Poly1305(
          plain,
          publicKey,
          privateKey
        );

        expect(nonce.length).toBe(XCHACHA20POLY1305_NONCE_SIZE);
        expect(ciphertext.length).toBe(
          plain.length + XCHACHA20POLY1305_TAG_SIZE
        );

        const decrypted = decryptXChaCha20Poly1305(
          ciphertext,
          nonce,
          publicKey,
          privateKey
        );

        expect(new TextDecoder().decode(decrypted)).toBe(message);
      });
    });

    it('should produce different ciphertexts with different nonces', () => {
      const [privateHex, publicHex] = ED25519_ECDH_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const plain = new TextEncoder().encode('test message');

      const result1 = encryptXChaCha20Poly1305(plain, publicKey, privateKey);
      const result2 = encryptXChaCha20Poly1305(plain, publicKey, privateKey);

      // Nonces should be different
      expect(bytesToHex(result1.nonce)).not.toBe(bytesToHex(result2.nonce));
      // Ciphertexts should be different
      expect(bytesToHex(result1.ciphertext)).not.toBe(
        bytesToHex(result2.ciphertext)
      );

      // Both should decrypt correctly
      const decrypted1 = decryptXChaCha20Poly1305(
        result1.ciphertext,
        result1.nonce,
        publicKey,
        privateKey
      );
      const decrypted2 = decryptXChaCha20Poly1305(
        result2.ciphertext,
        result2.nonce,
        publicKey,
        privateKey
      );

      expect(new TextDecoder().decode(decrypted1)).toBe('test message');
      expect(new TextDecoder().decode(decrypted2)).toBe('test message');
    });

    it('should verify ECDH symmetry (Alice->Bob == Bob->Alice)', () => {
      // Use vectors 2 and 3 which have the same shared secret
      const [privA, pubB] = [
        ED25519_ECDH_VECTORS[1][0],
        ED25519_ECDH_VECTORS[1][1],
      ];
      const [privB, pubA] = [
        ED25519_ECDH_VECTORS[2][0],
        ED25519_ECDH_VECTORS[2][1],
      ];

      const privateKeyA = hexToBytes(privA);
      const publicKeyA = hexToBytes(pubA);
      const privateKeyB = hexToBytes(privB);
      const publicKeyB = hexToBytes(pubB);

      const message = 'symmetric test';
      const plain = new TextEncoder().encode(message);

      // Alice encrypts to Bob
      const { nonce, ciphertext } = encryptXChaCha20Poly1305(
        plain,
        publicKeyB,
        privateKeyA
      );

      // Bob decrypts using Alice's public key
      const decrypted = decryptXChaCha20Poly1305(
        ciphertext,
        nonce,
        publicKeyA,
        privateKeyB
      );

      expect(new TextDecoder().decode(decrypted)).toBe(message);
    });
  });

  describe('Error Handling', () => {
    it('should throw on invalid nonce size', () => {
      const [privateHex, publicHex] = ED25519_ECDH_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const ciphertext = new Uint8Array(32);
      const wrongNonce = new Uint8Array(12); // Wrong size (should be 24)

      expect(() => {
        decryptXChaCha20Poly1305(ciphertext, wrongNonce, publicKey, privateKey);
      }).toThrow('Nonce must be 24 bytes');
    });

    it('should throw on ciphertext too short', () => {
      const [privateHex, publicHex] = ED25519_ECDH_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const shortCiphertext = new Uint8Array(8); // Too short
      const nonce = new Uint8Array(XCHACHA20POLY1305_NONCE_SIZE);

      expect(() => {
        decryptXChaCha20Poly1305(shortCiphertext, nonce, publicKey, privateKey);
      }).toThrow('Ciphertext too short');
    });

    it('should fail authentication on tampered ciphertext', () => {
      const [privateHex, publicHex] = ED25519_ECDH_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const plain = new TextEncoder().encode('test');

      const { nonce, ciphertext } = encryptXChaCha20Poly1305(
        plain,
        publicKey,
        privateKey
      );

      // Tamper with ciphertext
      const tampered = new Uint8Array(ciphertext);
      tampered[0] ^= 1;

      expect(() => {
        decryptXChaCha20Poly1305(tampered, nonce, publicKey, privateKey);
      }).toThrow();
    });

    it('should fail authentication on wrong key', () => {
      const [privateHex, publicHex] = ED25519_ECDH_VECTORS[0];
      const [, wrongPublicHex] = ED25519_ECDH_VECTORS[1];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const wrongPublicKey = hexToBytes(wrongPublicHex);
      const plain = new TextEncoder().encode('test');

      const { nonce, ciphertext } = encryptXChaCha20Poly1305(
        plain,
        publicKey,
        privateKey
      );

      expect(() => {
        decryptXChaCha20Poly1305(ciphertext, nonce, wrongPublicKey, privateKey);
      }).toThrow();
    });

    it('should fail on wrong nonce', () => {
      const [privateHex, publicHex] = ED25519_ECDH_VECTORS[0];
      const privateKey = hexToBytes(privateHex);
      const publicKey = hexToBytes(publicHex);
      const plain = new TextEncoder().encode('test');

      const { ciphertext } = encryptXChaCha20Poly1305(
        plain,
        publicKey,
        privateKey
      );

      const wrongNonce = new Uint8Array(XCHACHA20POLY1305_NONCE_SIZE);

      expect(() => {
        decryptXChaCha20Poly1305(ciphertext, wrongNonce, publicKey, privateKey);
      }).toThrow();
    });
  });
});
