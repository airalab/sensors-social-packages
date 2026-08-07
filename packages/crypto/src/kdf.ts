/**
 * Key Derivation Functions following Robonomics CPS standard
 * Using @noble/curves for proper ED25519->X25519 ECDH
 * Based on: https://github.com/airalab/robonomics/blob/master/tools/libcps/src/crypto/cipher.rs
 */

import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { ed25519 } from '@noble/curves/ed25519.js';
import { x25519 } from '@noble/curves/ed25519.js';

/**
 * HKDF salt for key derivation (matching libcps)
 */
export const HKDF_SALT = new TextEncoder().encode('robonomics-network');

/**
 * Cryptographic scheme type
 */
export type CryptoScheme = 'ed25519';

/**
 * Derive shared secret using X25519 ECDH for ED25519
 * Following the exact libcps implementation
 *
 * @param secretKey - Local ED25519 secret key (32 bytes)
 * @param receiverPublic - Remote ED25519 public key (32 bytes)
 * @returns Shared secret (32 bytes)
 */
export function deriveSharedSecretEd25519(
  secretKey: Uint8Array,
  receiverPublic: Uint8Array
): Uint8Array {
  if (secretKey.length !== 32) {
    throw new Error('Secret key must be 32 bytes');
  }
  if (receiverPublic.length !== 32) {
    throw new Error('Public key must be 32 bytes');
  }

  // 1. Convert ED25519 private key to X25519
  // The ED25519 private key is a seed that is hashed with SHA-512.
  // The first 32 bytes of the hash after bit clamping become the X25519 scalar.
  const x25519PrivateKey = ed25519.utils.toMontgomerySecret(secretKey);

  // 2. Convert ED25519 public key to X25519
  // The Y coordinate of the Edwards point is converted to the X coordinate of the Montgomery point:
  // X = (1 + Y) / (1 - Y)
  const x25519PublicKey = ed25519.utils.toMontgomery(receiverPublic);

  // 3. Perform X25519 ECDH
  // The resulting keys are now fully compatible with standard X25519 Diffie-Hellman
  const sharedSecret = x25519.getSharedSecret(
    x25519PrivateKey,
    x25519PublicKey
  );

  return sharedSecret;
}

/**
 * Derive encryption key from shared secret using HKDF-SHA256
 * Follows Robonomics CPS standard with proper salt and info
 *
 * @param sharedSecret - ECDH shared secret (32 bytes)
 * @param info - Context info string (e.g., 'aesgcm256')
 * @param keyLength - Desired key length in bytes (default 32)
 * @returns Derived encryption key
 */
export function deriveEncryptionKey(
  sharedSecret: Uint8Array,
  info: string,
  keyLength = 32
): Uint8Array {
  const infoBuffer = new TextEncoder().encode(info);
  const derivedKey = hkdf(
    sha256,
    sharedSecret,
    HKDF_SALT,
    infoBuffer,
    keyLength
  );
  return derivedKey;
}

/**
 * High-level function to derive encryption key from ECDH
 *
 * @param scheme - Cryptographic scheme ('ed25519')
 * @param localSecret - Local secret key (32 bytes)
 * @param remotePublic - Remote public key (32 bytes)
 * @param algorithm - Encryption algorithm info string
 * @returns Derived encryption key (32 bytes)
 */
export function deriveKeyFromECDH(
  scheme: CryptoScheme,
  localSecret: Uint8Array,
  remotePublic: Uint8Array,
  algorithm: string
): Uint8Array {
  const sharedSecret = deriveSharedSecretEd25519(localSecret, remotePublic);
  return deriveEncryptionKey(sharedSecret, algorithm);
}
