/**
 * Example: ED25519 ECDH key derivation using @sensors-social/crypto
 *
 * Install: npm install @sensors-social/crypto @noble/curves
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import {
  deriveSharedSecretEd25519,
  deriveEncryptionKey,
  AESGCM256_ALGORITHM,
  XCHACHA20POLY1305_ALGORITHM,
  HKDF_SALT,
} from '@sensors-social/crypto';
import { ed25519 } from '@noble/curves/ed25519';

console.log('=== ED25519 ECDH Key Derivation Example ===\n');

// Alice and Bob generate their keypairs
const aliceSecretKey = ed25519.utils.randomPrivateKey();
const alicePublicKey = ed25519.getPublicKey(aliceSecretKey);

const bobSecretKey = ed25519.utils.randomPrivateKey();
const bobPublicKey = ed25519.getPublicKey(bobSecretKey);

console.log('Alice public key:', Buffer.from(alicePublicKey).toString('hex'));
console.log('Bob public key:', Buffer.from(bobPublicKey).toString('hex'));

// Step 1: Alice derives shared secret with Bob
console.log('\n--- Step 1: ECDH Key Exchange ---');
const aliceSharedSecret = deriveSharedSecretEd25519(
  aliceSecretKey,
  bobPublicKey
);
console.log(
  "Alice's shared secret:",
  Buffer.from(aliceSharedSecret).toString('hex')
);

// Step 2: Bob derives shared secret with Alice
const bobSharedSecret = deriveSharedSecretEd25519(bobSecretKey, alicePublicKey);
console.log(
  "Bob's shared secret:",
  Buffer.from(bobSharedSecret).toString('hex')
);

// Verify symmetry: Both should have the same shared secret
console.log(
  'Shared secrets match:',
  Buffer.from(aliceSharedSecret).toString('hex') ===
    Buffer.from(bobSharedSecret).toString('hex')
);

// Step 3: Derive encryption keys using HKDF
console.log('\n--- Step 2: HKDF Key Derivation ---');
console.log('HKDF Salt:', new TextDecoder().decode(HKDF_SALT));

const aesKey = deriveEncryptionKey(aliceSharedSecret, AESGCM256_ALGORITHM, 32);
console.log('\nAES-256-GCM key:', Buffer.from(aesKey).toString('hex'));
console.log('Key size:', aesKey.length, 'bytes (256 bits)');

const xchachaKey = deriveEncryptionKey(
  aliceSharedSecret,
  XCHACHA20POLY1305_ALGORITHM,
  32
);
console.log(
  '\nXChaCha20Poly1305 key:',
  Buffer.from(xchachaKey).toString('hex')
);
console.log('Key size:', xchachaKey.length, 'bytes (256 bits)');

// Demonstrate that different algorithms produce different keys
console.log('\n--- Key Separation ---');
console.log(
  'AES and XChaCha keys are different:',
  Buffer.from(aesKey).toString('hex') !==
    Buffer.from(xchachaKey).toString('hex')
);
console.log('This is achieved through algorithm-specific info strings in HKDF');

// Show the complete key derivation path
console.log('\n--- Complete Key Derivation Path ---');
console.log('1. ED25519 keypairs → X25519 ECDH');
console.log('2. Shared secret (32 bytes)');
console.log('3. HKDF-SHA256 with:');
console.log('   - Salt: "robonomics-network"');
console.log('   - Info: algorithm name (e.g., "aesgcm256")');
console.log('4. Final encryption key (32 bytes)');
