/**
 * AES-256-GCM encryption implementation
 * Following Robonomics CPS standard
 * Uses @noble/ciphers for secure and portable implementation
 */

import { gcm } from '@noble/ciphers/aes.js';
import { randomBytes } from '@noble/ciphers/utils.js';
import type { CryptoScheme } from './kdf';
import { deriveKeyFromECDH } from './kdf';

/**
 * Algorithm identifier for AES-256-GCM
 */
export const AESGCM256_ALGORITHM = 'aesgcm256';

/**
 * AES-GCM nonce size (12 bytes / 96 bits)
 */
export const AESGCM_NONCE_SIZE = 12;

/**
 * Authentication tag size (16 bytes / 128 bits)
 */
export const AESGCM_TAG_SIZE = 16;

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
 * Encrypt data using AES-256-GCM with ECDH key derivation
 *
 * @param plaintext - Data to encrypt
 * @param receiverPublicKey - Receiver's public key (32 bytes)
 * @param senderSecretKey - Sender's secret key (32 bytes)
 * @param scheme - Cryptographic scheme ('ed25519')
 * @returns Encryption result with nonce and ciphertext
 */
export function encryptAesGcm256(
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
    AESGCM256_ALGORITHM
  );

  // Generate random nonce (12 bytes for AES-GCM)
  const nonce = randomBytes(AESGCM_NONCE_SIZE);

  // Encrypt with AES-256-GCM
  const cipher = gcm(encryptionKey, nonce);
  const ciphertext = cipher.encrypt(plaintext);

  return { nonce, ciphertext };
}

/**
 * Decrypt data using AES-256-GCM with ECDH key derivation
 *
 * @param ciphertext - Encrypted data with authentication tag appended
 * @param nonce - Nonce used for encryption (12 bytes)
 * @param senderPublicKey - Sender's public key (32 bytes)
 * @param receiverSecretKey - Receiver's secret key (32 bytes)
 * @param scheme - Cryptographic scheme ('ed25519')
 * @returns Decrypted plaintext
 * @throws Error if authentication fails
 */
export function decryptAesGcm256(
  ciphertext: Uint8Array,
  nonce: Uint8Array,
  senderPublicKey: Uint8Array,
  receiverSecretKey: Uint8Array,
  scheme: CryptoScheme = 'ed25519'
): Uint8Array {
  if (nonce.length !== AESGCM_NONCE_SIZE) {
    throw new Error(`Nonce must be ${AESGCM_NONCE_SIZE} bytes`);
  }

  if (ciphertext.length < AESGCM_TAG_SIZE) {
    throw new Error('Ciphertext too short to contain auth tag');
  }

  // Derive encryption key using ECDH + HKDF
  const encryptionKey = deriveKeyFromECDH(
    scheme,
    receiverSecretKey,
    senderPublicKey,
    AESGCM256_ALGORITHM
  );

  // Decrypt with AES-256-GCM
  const decipher = gcm(encryptionKey, nonce);
  const plaintext = decipher.decrypt(ciphertext);

  return plaintext;
}
