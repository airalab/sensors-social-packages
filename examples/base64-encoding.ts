/**
 * Example: Using native Node.js for base64 encoding
 *
 * No additional packages needed - uses built-in Buffer
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */

import { create } from '@bufbuild/protobuf';
import { SignedEnvelopeSchema } from '@buf/airalab_sensors-social-proto.bufbuild_es/crypto/v1/envelope_pb';

// Convert bytes to base64
function bytesToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}

// Convert base64 to bytes
function base64ToBytes(base64: string): Uint8Array {
  return new Uint8Array(Buffer.from(base64, 'base64'));
}

// Example: Create signed envelope with base64-encoded fields
const envelope = create(SignedEnvelopeSchema, {
  sensorId: base64ToBytes('dGVzdC1zZW5zb3ItaWQ='), // 'test-sensor-id'
  timestamp: BigInt(Date.now()),
  nonce: base64ToBytes('cmFuZG9tLW5vbmNl'), // 'random-nonce'
  signature: base64ToBytes('c2lnbmF0dXJlLWRhdGE='), // 'signature-data'
  message: new Uint8Array(0),
});

console.log('Envelope created with base64-encoded fields:');
console.log(`  Sensor ID: ${bytesToBase64(envelope.sensorId)}`);
console.log(`  Nonce: ${bytesToBase64(envelope.nonce)}`);
console.log(`  Signature: ${bytesToBase64(envelope.signature)}`);
