/**
 * XChaCha20Poly1305 encryption implementation
 * Following Robonomics CPS standard
 * Uses @noble/ciphers for secure XChaCha20Poly1305 implementation
 */

import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { randomBytes } from '@noble/ciphers/utils.js';
import type { CryptoScheme } from './kdf';
import { deriveKeyFromECDH } from './kdf';

/**
 * Algorithm identifier for XChaCha20Poly1305
 */
export const XCHACHA20POLY1305_ALGORITHM = 'xchacha20poly1305';

/**
 * XChaCha20Poly1305 nonce size (24 bytes / 192 bits)
 */
export const XCHACHA20POLY1305_NONCE_SIZE = 24;

/**
 * Authentication tag size (16 bytes / 128 bits)
 */
export const XCHACHA20POLY1305_TAG_SIZE = 16;

/**
 * Encryption result
 */
export interface EncryptionResult {
  /** Random nonce */
  nonce: Uint8Array;
  /** Ciphertext with authentication tag appended */
  ciphertext: Uint8Array;
}

/**
 * Encrypt data using XChaCha20Poly1305 with ECDH key derivation
 *
 * @param plaintext - Data to encrypt
 * @param receiverPublicKey - Receiver's public key (32 bytes)
 * @param senderSecretKey - Sender's secret key (32 bytes)
 * @param scheme - Cryptographic scheme ('ed25519')
 * @returns Encryption result with nonce and ciphertext
 */
export function encryptXChaCha20Poly1305(
  plaintext: Uint8Array,
  receiverPublicKey: Uint8Array,
  senderSecretKey: Uint8Array,
  scheme: CryptoScheme = 'ed25519'
): EncryptionResult {
  // Derive encryption key using ECDH + HKDF
  const encryptionKey = deriveKeyFromECDH(
    scheme,
    senderSecretKey,
    receiverPublicKey,
    XCHACHA20POLY1305_ALGORITHM
  );

  // Generate random nonce (24 bytes for XChaCha20)
  const nonce = randomBytes(XCHACHA20POLY1305_NONCE_SIZE);

  // Encrypt with XChaCha20Poly1305
  const cipher = xchacha20poly1305(encryptionKey, nonce);
  const ciphertext = cipher.encrypt(plaintext);

  return { nonce, ciphertext };
}

/**
 * Decrypt data using XChaCha20Poly1305 with ECDH key derivation
 *
 * @param ciphertext - Encrypted data with authentication tag appended
 * @param nonce - Nonce used for encryption (24 bytes)
 * @param senderPublicKey - Sender's public key (32 bytes)
 * @param receiverSecretKey - Receiver's secret key (32 bytes)
 * @param scheme - Cryptographic scheme ('ed25519')
 * @returns Decrypted plaintext
 * @throws Error if authentication fails
 */
export function decryptXChaCha20Poly1305(
  ciphertext: Uint8Array,
  nonce: Uint8Array,
  senderPublicKey: Uint8Array,
  receiverSecretKey: Uint8Array,
  scheme: CryptoScheme = 'ed25519'
): Uint8Array {
  if (nonce.length !== XCHACHA20POLY1305_NONCE_SIZE) {
    throw new Error(`Nonce must be ${XCHACHA20POLY1305_NONCE_SIZE} bytes`);
  }

  if (ciphertext.length < XCHACHA20POLY1305_TAG_SIZE) {
    throw new Error('Ciphertext too short to contain auth tag');
  }

  // Derive encryption key using ECDH + HKDF
  const encryptionKey = deriveKeyFromECDH(
    scheme,
    receiverSecretKey,
    senderPublicKey,
    XCHACHA20POLY1305_ALGORITHM
  );

  // Decrypt with XChaCha20Poly1305
  const decipher = xchacha20poly1305(encryptionKey, nonce);
  const plaintext = decipher.decrypt(ciphertext);

  return plaintext;
}
