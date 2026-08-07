/**
 * Key Derivation Functions following Robonomics CPS standard
 * Using elliptic for proper ED25519->X25519 ECDH
 * Based on: https://github.com/airalab/robonomics/blob/master/tools/libcps/src/crypto/cipher.rs
 */

import { createHash, hkdfSync } from 'crypto';
import { eddsa as EdDSA } from 'elliptic';
import BN from 'bn.js';

/**
 * HKDF salt for key derivation (matching libcps)
 */
export const HKDF_SALT = Buffer.from('robonomics-network', 'utf8');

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

  // Hash and clamp secret for X25519 (matching libcps)
  const hash = createHash('sha512').update(secretKey).digest();
  const scalar = new Uint8Array(hash.slice(0, 32));

  // Clamp for X25519
  scalar[0] &= 248;
  scalar[31] &= 127;
  scalar[31] |= 64;

  // Convert ED25519 public key to X25519 (Montgomery) form
  // Using the birational map: u = (1 + y) / (1 - y)
  const ed = new EdDSA('ed25519');

  // Decode the Ed25519 point
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-explicit-any
  const point = ed.decodePoint(Array.from(receiverPublic) as any);
  const y = point.getY();

  // Get the field prime
  const p = new BN(
    '7fffffffffffffff ffffffffffffffff ffffffffffffffff ffffffffffffffed',
    16
  );
  const one = new BN(1);

  // Calculate u = (1 + y) / (1 - y) mod p
  const yBN = new BN(y);
  const numerator = one.add(yBN).umod(p);
  const denominator = one.sub(yBN).umod(p);
  const u = numerator.mul(denominator.invm(p)).umod(p);

  // Convert to little-endian bytes for X25519
  const x25519PublicKey = Buffer.alloc(32);
  u.toArrayLike(Buffer, 'le', 32).copy(x25519PublicKey);

  // Perform X25519 scalar multiplication manually
  // This is a simple implementation - for production use a proper X25519 library
  const sharedSecret = x25519ScalarMult(
    scalar,
    new Uint8Array(x25519PublicKey)
  );

  return sharedSecret;
}

/**
 * X25519 scalar multiplication (Montgomery ladder)
 * @param n - Scalar (32 bytes, clamped)
 * @param p - Point (32 bytes, u-coordinate)
 * @returns Shared secret (32 bytes)
 */
function x25519ScalarMult(n: Uint8Array, p: Uint8Array): Uint8Array {
  const prime = new BN(
    '7fffffffffffffff ffffffffffffffff ffffffffffffffff ffffffffffffffed',
    16
  );
  const a24 = new BN(121665); // (486662 - 2) / 4

  // Decode u coordinate (little-endian)
  const u = new BN(Array.from(p).reverse());

  // Montgomery ladder
  const x_1 = u;
  let x_2 = new BN(1);
  let z_2 = new BN(0);
  let x_3 = u;
  let z_3 = new BN(1);

  // Process scalar bits from MSB to LSB
  for (let t = 254; t >= 0; t--) {
    const k_t = (n[t >>> 3] >>> (t & 7)) & 1;

    // Conditional swap
    if (k_t === 1) {
      [x_2, x_3] = [x_3, x_2];
      [z_2, z_3] = [z_3, z_2];
    }

    // Differential addition and doubling
    const A = x_2.add(z_2).umod(prime);
    const AA = A.mul(A).umod(prime);
    const B = x_2.sub(z_2).umod(prime);
    const BB = B.mul(B).umod(prime);
    const E = AA.sub(BB).umod(prime);
    const C = x_3.add(z_3).umod(prime);
    const D = x_3.sub(z_3).umod(prime);
    const DA = D.mul(A).umod(prime);
    const CB = C.mul(B).umod(prime);

    x_3 = DA.add(CB).umod(prime);
    x_3 = x_3.mul(x_3).umod(prime);
    z_3 = DA.sub(CB).umod(prime);
    z_3 = z_3.mul(z_3).umod(prime);
    z_3 = z_3.mul(x_1).umod(prime);

    x_2 = AA.mul(BB).umod(prime);
    z_2 = E.mul(AA.add(a24.mul(E))).umod(prime);

    // Conditional swap
    if (k_t === 1) {
      [x_2, x_3] = [x_3, x_2];
      [z_2, z_3] = [z_3, z_2];
    }
  }

  // Final inversion: x_2 * z_2^(p-2)
  const result = x_2.mul(z_2.invm(prime)).umod(prime);

  // Encode as little-endian
  const output = Buffer.alloc(32);
  result.toArrayLike(Buffer, 'le', 32).copy(output);
  return new Uint8Array(output);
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
  const infoBuffer = Buffer.from(info, 'utf8');
  const derivedKey = hkdfSync(
    'sha256',
    sharedSecret,
    HKDF_SALT,
    infoBuffer,
    keyLength
  );
  return new Uint8Array(derivedKey);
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
