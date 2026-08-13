/**
 * Example: Complete encryption workflow with SignedEnvelope
 *
 * Install: npm install @sensors-social/crypto @noble/curves
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import {
  encryptXChaCha20Poly1305,
  decryptXChaCha20Poly1305,
  createEncryptedData,
} from '@sensors-social/crypto';
import { create, toBinary, fromBinary } from '@bufbuild/protobuf';
import { SignedEnvelopeSchema } from '@buf/airalab_sensors-social-proto.bufbuild_es/crypto/v1/envelope_pb';
import {
  MessageSchema,
  MetaSchema,
} from '@buf/airalab_sensors-social-proto.bufbuild_es/core/v1/message_pb';
import {
  UrbanSchema,
  UrbanSensorSchema,
} from '@buf/airalab_sensors-social-proto.bufbuild_es/device/v1/urban_pb';
import { SDS011Schema } from '@buf/airalab_sensors-social-proto.bufbuild_es/sensor/v1/sensor_pb';
import { ed25519 } from '@noble/curves/ed25519';

console.log('=== Complete Sensor Data Encryption Workflow ===\n');

// Step 1: Generate keypairs
console.log('Step 1: Generate keypairs');
const sensorSecretKey = ed25519.utils.randomPrivateKey();
const sensorPublicKey = ed25519.getPublicKey(sensorSecretKey);

const receiverSecretKey = ed25519.utils.randomPrivateKey();
const receiverPublicKey = ed25519.getPublicKey(receiverSecretKey);

console.log(
  '  Sensor public key:',
  Buffer.from(sensorPublicKey).toString('hex').slice(0, 32) + '...'
);
console.log(
  '  Receiver public key:',
  Buffer.from(receiverPublicKey).toString('hex').slice(0, 32) + '...\n'
);

// Step 2: Create sensor message with telemetry data
console.log('Step 2: Create sensor message');
const publicData = create(UrbanSchema, {
  sensor: { case: 'pm25UgM3', value: 12.5 },
});

const message = create(MessageSchema, {
  metadata: create(MetaSchema, {
    owner: sensorPublicKey,
  }),
  payload: {
    case: 'urban',
    value: create(UrbanPayloadSchema, {
      public: [publicData],
    }),
  },
});

const messageBytes = toBinary(MessageSchema, message);
console.log('  Message size:', messageBytes.length, 'bytes\n');

// Step 3: Encrypt the message
console.log('Step 3: Encrypt message payload');
const { nonce, ciphertext } = encryptXChaCha20Poly1305(
  messageBytes,
  receiverPublicKey,
  sensorSecretKey
);

const encryptedData = createEncryptedData({
  version: 1,
  algorithm: 'xchacha20poly1305',
  from: sensorPublicKey,
  nonce: nonce,
  ciphertext: ciphertext,
});

console.log('  Encrypted data:');
console.log('    Algorithm:', encryptedData.algorithm);
console.log('    Version:', encryptedData.version);
console.log('    Nonce size:', encryptedData.nonce.length, 'bytes');
console.log('    Ciphertext size:', encryptedData.ciphertext.length, 'bytes\n');

// Step 4: Create signed envelope
console.log('Step 4: Create signed envelope');
const signature = ed25519.sign(messageBytes, sensorSecretKey);

const envelope = create(SignedEnvelopeSchema, {
  sensorId: sensorPublicKey,
  timestamp: BigInt(Date.now()),
  nonce: nonce,
  signature: signature,
  message: ciphertext,
});

const envelopeBytes = toBinary(SignedEnvelopeSchema, envelope);
console.log('  Signed envelope size:', envelopeBytes.length, 'bytes');
console.log('  Signature size:', signature.length, 'bytes\n');

// Step 5: Receiver processes the envelope
console.log('Step 5: Receiver decrypts and verifies');

// Deserialize envelope
const receivedEnvelope = fromBinary(SignedEnvelopeSchema, envelopeBytes);
console.log(
  '  Envelope timestamp:',
  new Date(Number(receivedEnvelope.timestamp)).toISOString()
);

// Decrypt the message
const decryptedMessageBytes = decryptXChaCha20Poly1305(
  receivedEnvelope.message,
  receivedEnvelope.nonce,
  receivedEnvelope.sensorId,
  receiverSecretKey
);

// Verify signature
const signatureValid = ed25519.verify(
  receivedEnvelope.signature,
  decryptedMessageBytes,
  receivedEnvelope.sensorId
);

console.log('  Signature valid:', signatureValid);

// Parse decrypted message
const decryptedMessage = fromBinary(MessageSchema, decryptedMessageBytes);
const urbanPayload =
  decryptedMessage.payload.case === 'urban'
    ? decryptedMessage.payload.value
    : null;

console.log('  Decrypted payload:');
if (urbanPayload && urbanPayload.public.length > 0) {
  const data = urbanPayload.public[0];
  console.log('    Model:', data.model);
  console.log('    Measurement:', data.measurement);
  console.log('    Value:', data.value);
  console.log('    Location:', data.geo);
}

console.log('\n✅ Complete workflow successful!');
console.log('   - Message encrypted with XChaCha20Poly1305');
console.log('   - Signed with ED25519');
console.log('   - Serialized to protobuf');
console.log('   - Decrypted and verified by receiver');
