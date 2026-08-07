/**
 * Example: XChaCha20-Poly1305 encryption with @noble/ciphers
 *
 * Install: npm install @noble/ciphers
 *
 * This example shows authenticated encryption of sensor data.
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */

import { xchacha20poly1305 } from '@noble/ciphers/chacha';
import { randomBytes } from '@noble/ciphers/webcrypto';
import { create, toBinary, fromBinary } from '@sensors-social/proto';
import {
  UrbanSchema,
  UrbanProtectedSchema,
  UrbanPayloadSchema,
  MessageSchema,
  MetaSchema,
} from '@sensors-social/proto';
import { createEncryptedData } from '@sensors-social/crypto';

// Generate a 32-byte key (in real usage, derive from keypair)
const encryptionKey = randomBytes(32);

// Create sensitive sensor data
const protectedData = create(UrbanProtectedSchema, {
  protected: [
    create(UrbanSchema, { sensor: { case: 'noiseMaxDb', value: 95.3 } }),
    create(UrbanSchema, { sensor: { case: 'noiseAvgDb', value: 72.8 } }),
  ],
});

// Serialize to binary
const plaintext = toBinary(UrbanProtectedSchema, protectedData);

// Encrypt with XChaCha20-Poly1305
const nonce = randomBytes(24); // XChaCha20 uses 24-byte nonce
const cipher = xchacha20poly1305(encryptionKey, nonce);
const ciphertext = cipher.encrypt(plaintext);

console.log(`Plaintext: ${plaintext.length} bytes`);
console.log(`Ciphertext: ${ciphertext.length} bytes (includes auth tag)`);

// Create encrypted data structure
const encrypted = createEncryptedData({
  algorithm: 'xchacha20',
  from: new Uint8Array(32), // Sender's public key
  nonce,
  ciphertext,
});

// Add to message
const msg = create(MessageSchema, {
  metadata: create(MetaSchema, {
    owner: new Uint8Array(32),
  }),
  payload: {
    case: 'urban',
    value: create(UrbanPayloadSchema, {
      public: [
        create(UrbanSchema, { sensor: { case: 'temperatureC', value: 21.4 } }),
      ],
      protected: [encrypted],
    }),
  },
});

console.log('Message created with encrypted section');

// Decrypt (recipient side)
const decryptCipher = xchacha20poly1305(encryptionKey, encrypted.nonce);
const decryptedBytes = decryptCipher.decrypt(encrypted.ciphertext);

// Deserialize
const decryptedData = fromBinary(UrbanProtectedSchema, decryptedBytes);
console.log(`Decrypted ${decryptedData.protected.length} protected sensors`);

decryptedData.protected.forEach((sensor, idx) => {
  if (sensor.sensor.case === 'noiseMaxDb') {
    console.log(`  [${idx}] Noise Max: ${sensor.sensor.value} dB`);
  }
});
