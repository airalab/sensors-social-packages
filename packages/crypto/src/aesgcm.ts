/**
 * AES-256-GCM encryption implementation
 * Following Robonomics CPS standard
 * Uses Node.js built-in crypto for hardware acceleration
 */

import {
  createCipheriv,
  createDecipheriv,
  randomBytes as nodeRandomBytes,
} from 'crypto';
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
 * @param scheme - Cryptographic scheme ('sr25519' or 'ed25519')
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
  const nonce = nodeRandomBytes(AESGCM_NONCE_SIZE);

  // Encrypt with AES-256-GCM
  const cipher = createCipheriv('aes-256-gcm', encryptionKey, nonce);

  const encrypted = cipher.update(plaintext);
  const final = cipher.final();
  const tag = cipher.getAuthTag();

  // Combine ciphertext and tag
  const ciphertext = new Uint8Array(
    encrypted.length + final.length + tag.length
  );
  ciphertext.set(encrypted, 0);
  ciphertext.set(final, encrypted.length);
  ciphertext.set(tag, encrypted.length + final.length);

  return { nonce, ciphertext };
}

/**
 * Decrypt data using AES-256-GCM with ECDH key derivation
 *
 * @param ciphertext - Encrypted data with authentication tag appended
 * @param nonce - Nonce used for encryption (12 bytes)
 * @param senderPublicKey - Sender's public key (32 bytes)
 * @param receiverSecretKey - Receiver's secret key (32 bytes)
 * @param scheme - Cryptographic scheme ('sr25519' or 'ed25519')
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

  // Split ciphertext and tag
  const tagOffset = ciphertext.length - AESGCM_TAG_SIZE;
  const actualCiphertext = ciphertext.slice(0, tagOffset);
  const tag = ciphertext.slice(tagOffset);

  // Decrypt with AES-256-GCM
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey, nonce);
  decipher.setAuthTag(tag);

  const decrypted = decipher.update(actualCiphertext);
  const final = decipher.final();

  // Combine decrypted chunks
  const plaintext = new Uint8Array(decrypted.length + final.length);
  plaintext.set(decrypted, 0);
  plaintext.set(final, decrypted.length);

  return plaintext;
}
