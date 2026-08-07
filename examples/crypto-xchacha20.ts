/**
 * Example: XChaCha20Poly1305 encryption using @sensors-social/crypto
 *
 * Install: npm install @sensors-social/crypto @noble/curves
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import {
  encryptXChaCha20Poly1305,
  decryptXChaCha20Poly1305,
} from '@sensors-social/crypto';
import { ed25519 } from '@noble/curves/ed25519';

// Generate keypairs for sensor and data consumer
const sensorSecretKey = ed25519.utils.randomPrivateKey();
const sensorPublicKey = ed25519.getPublicKey(sensorSecretKey);

const consumerSecretKey = ed25519.utils.randomPrivateKey();
const consumerPublicKey = ed25519.getPublicKey(consumerSecretKey);

console.log('=== XChaCha20Poly1305 Encryption Example ===\n');
console.log(
  'Sensor public key:',
  Buffer.from(sensorPublicKey).toString('hex').slice(0, 32) + '...'
);
console.log(
  'Consumer public key:',
  Buffer.from(consumerPublicKey).toString('hex').slice(0, 32) + '...\n'
);

// Sensor encrypts telemetry data for consumer
const telemetryData = new TextEncoder().encode(
  JSON.stringify({
    timestamp: Date.now(),
    location: { lat: 55.7558, lon: 37.6173 },
    pm25: 12.5,
    pm10: 18.3,
    co2: 410,
  })
);

console.log('Original telemetry:', new TextDecoder().decode(telemetryData));
console.log('Data size:', telemetryData.length, 'bytes\n');

const { nonce, ciphertext } = encryptXChaCha20Poly1305(
  telemetryData,
  consumerPublicKey,
  sensorSecretKey
);

console.log('Encrypted with XChaCha20Poly1305:');
console.log('  Nonce:', Buffer.from(nonce).toString('hex'));
console.log('  Nonce size:', nonce.length, 'bytes (192 bits)');
console.log('  Ciphertext size:', ciphertext.length, 'bytes');
console.log(
  '  Ciphertext (hex):',
  Buffer.from(ciphertext).toString('hex').slice(0, 64) + '...\n'
);

// Consumer decrypts the data
const decrypted = decryptXChaCha20Poly1305(
  ciphertext,
  nonce,
  sensorPublicKey,
  consumerSecretKey
);

const decryptedData = JSON.parse(new TextDecoder().decode(decrypted));
console.log('Decrypted telemetry:', decryptedData);
console.log(
  'Decryption successful:',
  JSON.stringify(decryptedData) === new TextDecoder().decode(telemetryData)
);

// Demonstrate nonce reuse safety
console.log('\n=== XChaCha20 Extended Nonce Benefits ===');
console.log("XChaCha20 uses 192-bit nonces (vs AES-GCM's 96-bit)");
console.log('Collision probability: ~2^-96 vs ~2^-48');
console.log('Safe for random nonces without counter management');
