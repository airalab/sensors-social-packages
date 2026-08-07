/**
 * Example: AES-256-GCM encryption using @sensors-social/crypto
 *
 * Install: npm install @sensors-social/crypto @noble/curves
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { encryptAesGcm256, decryptAesGcm256 } from '@sensors-social/crypto';
import { ed25519 } from '@noble/curves/ed25519';

// Generate keypairs for sender and receiver
const senderSecretKey = ed25519.utils.randomPrivateKey();
const senderPublicKey = ed25519.getPublicKey(senderSecretKey);

const receiverSecretKey = ed25519.utils.randomPrivateKey();
const receiverPublicKey = ed25519.getPublicKey(receiverSecretKey);

console.log('=== AES-256-GCM Encryption Example ===\n');
console.log(
  'Sender public key:',
  Buffer.from(senderPublicKey).toString('hex').slice(0, 32) + '...'
);
console.log(
  'Receiver public key:',
  Buffer.from(receiverPublicKey).toString('hex').slice(0, 32) + '...\n'
);

// Sender encrypts sensor data for receiver
const sensorData = new TextEncoder().encode(
  '{"temperature": 23.5, "humidity": 65.2}'
);
console.log('Original data:', new TextDecoder().decode(sensorData));
console.log('Data size:', sensorData.length, 'bytes\n');

const { nonce, ciphertext } = encryptAesGcm256(
  sensorData,
  receiverPublicKey,
  senderSecretKey
);

console.log('Encrypted with AES-256-GCM:');
console.log('  Nonce:', Buffer.from(nonce).toString('hex'));
console.log('  Nonce size:', nonce.length, 'bytes (96 bits)');
console.log('  Ciphertext size:', ciphertext.length, 'bytes');
console.log(
  '  Ciphertext (hex):',
  Buffer.from(ciphertext).toString('hex').slice(0, 64) + '...\n'
);

// Receiver decrypts the data
const decrypted = decryptAesGcm256(
  ciphertext,
  nonce,
  senderPublicKey,
  receiverSecretKey
);

console.log('Decrypted data:', new TextDecoder().decode(decrypted));
console.log(
  'Decryption successful:',
  new TextDecoder().decode(decrypted) === new TextDecoder().decode(sensorData)
);

// Try tampering with ciphertext (should fail)
try {
  const tamperedCiphertext = new Uint8Array(ciphertext);
  tamperedCiphertext[0] ^= 0x01; // Flip one bit

  decryptAesGcm256(
    tamperedCiphertext,
    nonce,
    senderPublicKey,
    receiverSecretKey
  );
  console.log('\n❌ ERROR: Tampered ciphertext was not detected!');
} catch (error) {
  console.log('\n✅ Authentication verified: Tampered ciphertext rejected');
}
