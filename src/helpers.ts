/**
 * Helper functions for working with @bufbuild/protobuf types.
 * Provides convenience methods for encoding/decoding and working with
 * SS58 addresses, base64, and ISO timestamps.
 */

import { create, toBinary } from '@bufbuild/protobuf';
import type { Meta, EncryptedData } from './gen/common_pb';
import { MetaSchema, EncryptedDataSchema } from './gen/common_pb';
import type { Message } from './gen/message_pb';
import { MessageSchema } from './gen/message_pb';
import type { SignedEnvelope } from './gen/envelope_pb';
import { SignedEnvelopeSchema } from './gen/envelope_pb';
import {
  bytesToBase64,
  base64ToBytes,
  timestampToIso,
  isoToTimestamp,
  ss58ToBytes,
  bytesToSs58,
} from './codec';

// ============================================================================
// Meta Helpers
// ============================================================================

/**
 * Create Meta with SS58 owner address
 */
export function createMeta(ownerAddress: string): Meta {
  return create(MetaSchema, {
    owner: ss58ToBytes(ownerAddress),
  });
}

/**
 * Get owner as SS58 address string
 */
export function getOwnerAddress(meta: Meta): string {
  return bytesToSs58(meta.owner);
}

// ============================================================================
// EncryptedData Helpers
// ============================================================================

export interface EncryptedDataOptions {
  version?: number;
  algorithm?: string;
  from: string; // SS58 address
  nonce: string | Uint8Array; // base64 or bytes
  ciphertext: string | Uint8Array; // base64 or bytes
}

/**
 * Create EncryptedData with flexible input types
 */
export function createEncryptedData(
  options: EncryptedDataOptions
): EncryptedData {
  return create(EncryptedDataSchema, {
    version: options.version ?? 1,
    algorithm: options.algorithm ?? 'xchacha20',
    from: ss58ToBytes(options.from),
    nonce:
      typeof options.nonce === 'string'
        ? base64ToBytes(options.nonce)
        : options.nonce,
    ciphertext:
      typeof options.ciphertext === 'string'
        ? base64ToBytes(options.ciphertext)
        : options.ciphertext,
  });
}

/**
 * Get encrypted data fields in readable format
 */
export function getEncryptedDataFields(encrypted: EncryptedData) {
  return {
    version: encrypted.version,
    algorithm: encrypted.algorithm,
    from: bytesToSs58(encrypted.from),
    nonce: bytesToBase64(encrypted.nonce),
    ciphertext: bytesToBase64(encrypted.ciphertext),
  };
}

// ============================================================================
// SignedEnvelope Helpers
// ============================================================================

export interface SignedEnvelopeOptions {
  sensorId: string; // SS58 address
  timestamp: string | number; // ISO string or milliseconds
  nonce: string | Uint8Array; // base64 or bytes
  signature: string | Uint8Array; // base64 or bytes
  message: Message | Uint8Array | string; // Message object, bytes, or base64
}

/**
 * Create SignedEnvelope with flexible input types
 */
export function createSignedEnvelope(
  options: SignedEnvelopeOptions
): SignedEnvelope {
  let messageBytes: Uint8Array;

  if (typeof options.message === 'string') {
    // base64 string
    messageBytes = base64ToBytes(options.message);
  } else if (options.message instanceof Uint8Array) {
    messageBytes = options.message;
  } else {
    // Message object
    messageBytes = toBinary(MessageSchema, options.message);
  }

  return create(SignedEnvelopeSchema, {
    sensorId: ss58ToBytes(options.sensorId),
    timestamp: BigInt(
      typeof options.timestamp === 'string'
        ? isoToTimestamp(options.timestamp)
        : options.timestamp
    ),
    nonce:
      typeof options.nonce === 'string'
        ? base64ToBytes(options.nonce)
        : options.nonce,
    signature:
      typeof options.signature === 'string'
        ? base64ToBytes(options.signature)
        : options.signature,
    message: messageBytes,
  });
}

/**
 * Get SignedEnvelope fields in readable format
 */
export function getEnvelopeFields(envelope: SignedEnvelope) {
  return {
    sensorId: bytesToSs58(envelope.sensorId),
    timestamp: timestampToIso(Number(envelope.timestamp)),
    timestampMs: Number(envelope.timestamp),
    nonce: bytesToBase64(envelope.nonce),
    signature: bytesToBase64(envelope.signature),
    message: bytesToBase64(envelope.message),
  };
}

/**
 * Convert SignedEnvelope to JSON
 */
export function envelopeToJSON(envelope: SignedEnvelope) {
  const fields = getEnvelopeFields(envelope);
  return {
    sensor_id: fields.sensorId,
    timestamp: fields.timestamp,
    nonce: fields.nonce,
    signature: fields.signature,
    message: fields.message,
  };
}

/**
 * Create SignedEnvelope from JSON
 */
export function envelopeFromJSON(json: {
  sensor_id: string;
  timestamp: string;
  nonce: string;
  signature: string;
  message: string;
}): SignedEnvelope {
  return createSignedEnvelope({
    sensorId: json.sensor_id,
    timestamp: json.timestamp,
    nonce: json.nonce,
    signature: json.signature,
    message: json.message,
  });
}
