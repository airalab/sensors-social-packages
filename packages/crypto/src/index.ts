/**
 * Encryption utilities for sensors.social telemetry
 * Following Robonomics CPS standard
 *
 * Based on: https://github.com/airalab/robonomics/tree/master/tools/libcps
 */

import type { Encrypted } from '@buf/airalab_sensors-social-proto.bufbuild_es/crypto/v1/encrypted_pb';
import { create } from '@bufbuild/protobuf';
import { EncryptedSchema } from '@buf/airalab_sensors-social-proto.bufbuild_es/crypto/v1/encrypted_pb';

// Re-export key derivation functions
export type { CryptoScheme } from './kdf';
export {
  HKDF_SALT,
  deriveSharedSecretEd25519,
  deriveEncryptionKey,
  deriveKeyFromECDH,
} from './kdf';

// Re-export AES-256-GCM encryption
export type { EncryptionResult as AesGcmEncryptionResult } from './aesgcm';
export {
  AESGCM256_ALGORITHM,
  AESGCM_NONCE_SIZE,
  AESGCM_TAG_SIZE,
  encryptAesGcm256,
  decryptAesGcm256,
} from './aesgcm';

// Re-export XChaCha20Poly1305 encryption
export type { EncryptionResult as XChaCha20Poly1305EncryptionResult } from './xchacha20poly1305';
export {
  XCHACHA20POLY1305_ALGORITHM,
  XCHACHA20POLY1305_NONCE_SIZE,
  XCHACHA20POLY1305_TAG_SIZE,
  encryptXChaCha20Poly1305,
  decryptXChaCha20Poly1305,
} from './xchacha20poly1305';

/**
 * Encryption algorithm types
 */
export type EncryptionAlgorithm = 'aesgcm256' | 'xchacha20poly1305';

/**
 * Options for creating encrypted data
 */
export interface CreateEncryptedDataOptions {
  version?: number;
  algorithm?: EncryptionAlgorithm;
  from: Uint8Array; // Sender's public key
  nonce: Uint8Array;
  ciphertext: Uint8Array;
}

/**
 * Create Encrypted structure compatible with protobuf
 */
export function createEncryptedData(
  options: CreateEncryptedDataOptions
): Encrypted {
  return create(EncryptedSchema, {
    version: options.version ?? 1,
    algorithm: options.algorithm ?? 'aesgcm256',
    from: options.from,
    nonce: options.nonce,
    ciphertext: options.ciphertext,
  });
}
