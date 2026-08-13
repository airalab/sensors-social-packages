/**
 * Example: ISO 8601 timestamp conversion
 *
 * No additional packages needed - uses built-in Date
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { create, toBinary } from '@bufbuild/protobuf';
import { SignedEnvelopeSchema } from '@buf/airalab_sensors-social-proto.bufbuild_es/crypto/v1/envelope_pb';

// Convert ISO string to Unix timestamp (milliseconds)
function isoToTimestamp(iso: string): number {
  return new Date(iso).getTime();
}

// Convert Unix timestamp to ISO string
function timestampToIso(timestampMs: number): string {
  return new Date(timestampMs).toISOString();
}

// Example: Create envelope with ISO timestamp
const isoTimestamp = '2024-08-06T12:34:56.789Z';

const envelope = create(SignedEnvelopeSchema, {
  sensorId: new Uint8Array(32),
  timestamp: BigInt(isoToTimestamp(isoTimestamp)),
  nonce: new Uint8Array(16),
  signature: new Uint8Array(64),
  message: new Uint8Array(0),
});

const bytes = toBinary(SignedEnvelopeSchema, envelope);
console.log(`Encoded envelope: ${bytes.length} bytes`);

// Read timestamp back
const timestampMs = Number(envelope.timestamp);
const isoString = timestampToIso(timestampMs);

console.log(`Original ISO: ${isoTimestamp}`);
console.log(`Decoded ISO:  ${isoString}`);
console.log(`Timestamps match: ${isoTimestamp === isoString}`);
