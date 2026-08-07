/**
 * Example: Comparing AES-256-GCM vs XChaCha20Poly1305
 *
 * Install: npm install @sensors-social/crypto @noble/curves
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import {
  encryptAesGcm256,
  decryptAesGcm256,
  encryptXChaCha20Poly1305,
  decryptXChaCha20Poly1305,
  AESGCM_NONCE_SIZE,
  XCHACHA20POLY1305_NONCE_SIZE,
} from '@sensors-social/crypto';
import { ed25519 } from '@noble/curves/ed25519';

console.log('=== Encryption Algorithm Comparison ===\n');

// Generate test keypairs
const senderSecret = ed25519.utils.randomPrivateKey();
const senderPublic = ed25519.getPublicKey(senderSecret);
const receiverSecret = ed25519.utils.randomPrivateKey();
const receiverPublic = ed25519.getPublicKey(receiverSecret);

// Test data of various sizes
const testCases = [
  { name: 'Small', data: new TextEncoder().encode('{"temp":23.5}') },
  {
    name: 'Medium',
    data: new TextEncoder().encode(
      JSON.stringify({
        sensors: Array(10).fill({ temp: 23.5, humidity: 65, pressure: 1013 }),
      })
    ),
  },
  {
    name: 'Large',
    data: new TextEncoder().encode(
      JSON.stringify({
        readings: Array(100).fill({
          timestamp: Date.now(),
          values: [1, 2, 3, 4, 5],
        }),
      })
    ),
  },
];

console.log('--- Algorithm Characteristics ---\n');
console.log('AES-256-GCM:');
console.log('  • Hardware accelerated on modern CPUs (AES-NI)');
console.log('  • Nonce size: 12 bytes (96 bits)');
console.log('  • Tag size: 16 bytes (128 bits)');
console.log('  • Requires careful nonce management');
console.log('  • NIST-approved standard\n');

console.log('XChaCha20Poly1305:');
console.log('  • Software-optimized, constant-time');
console.log('  • Nonce size: 24 bytes (192 bits)');
console.log('  • Tag size: 16 bytes (128 bits)');
console.log('  • Safe for random nonces');
console.log('  • Modern, audited design\n');

console.log('--- Performance Comparison ---\n');

for (const testCase of testCases) {
  console.log(`${testCase.name} payload (${testCase.data.length} bytes):`);

  // Test AES-256-GCM
  const aesStart = performance.now();
  const aesResult = encryptAesGcm256(
    testCase.data,
    receiverPublic,
    senderSecret
  );
  const aesDecrypted = decryptAesGcm256(
    aesResult.ciphertext,
    aesResult.nonce,
    senderPublic,
    receiverSecret
  );
  const aesTime = performance.now() - aesStart;

  console.log(`  AES-256-GCM:`);
  console.log(`    Time: ${aesTime.toFixed(3)}ms`);
  console.log(
    `    Overhead: ${aesResult.ciphertext.length - testCase.data.length} bytes`
  );
  console.log(
    `    Total size: ${aesResult.nonce.length + aesResult.ciphertext.length} bytes`
  );

  // Test XChaCha20Poly1305
  const xchachaStart = performance.now();
  const xchachaResult = encryptXChaCha20Poly1305(
    testCase.data,
    receiverPublic,
    senderSecret
  );
  const xchachaDecrypted = decryptXChaCha20Poly1305(
    xchachaResult.ciphertext,
    xchachaResult.nonce,
    senderPublic,
    receiverSecret
  );
  const xchachaTime = performance.now() - xchachaStart;

  console.log(`  XChaCha20Poly1305:`);
  console.log(`    Time: ${xchachaTime.toFixed(3)}ms`);
  console.log(
    `    Overhead: ${xchachaResult.ciphertext.length - testCase.data.length} bytes`
  );
  console.log(
    `    Total size: ${xchachaResult.nonce.length + xchachaResult.ciphertext.length} bytes`
  );

  // Verify correctness
  const aesCorrect =
    new TextDecoder().decode(aesDecrypted) ===
    new TextDecoder().decode(testCase.data);
  const xchachaCorrect =
    new TextDecoder().decode(xchachaDecrypted) ===
    new TextDecoder().decode(testCase.data);
  console.log(`  Both algorithms correct: ${aesCorrect && xchachaCorrect}\n`);
}

console.log('--- Recommendation ---');
console.log(
  '• Use AES-256-GCM for maximum compatibility and hardware acceleration'
);
console.log(
  '• Use XChaCha20Poly1305 for simpler nonce management and constant-time guarantees'
);
console.log('• Both are secure and suitable for production use');
console.log('• Robonomics CPS standard supports both algorithms');
