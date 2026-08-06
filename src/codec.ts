/**
 * Codec helpers for converting between Protocol Buffer binary format and JSON representations.
 * Handles SS58 addresses, base64 encoding, and timestamp conversions.
 */

import { encodeAddress, decodeAddress } from '@polkadot/util-crypto';
import { u8aToHex, hexToU8a } from '@polkadot/util';

/**
 * SS58 address format used by Robonomics Network
 */
const SS58_FORMAT = 32;

/**
 * Convert bytes to SS58 address string (Robonomics format)
 * @param bytes - Public key bytes
 * @returns SS58-encoded address string
 */
export function bytesToSs58(bytes: Uint8Array): string {
  return encodeAddress(bytes, SS58_FORMAT);
}

/**
 * Convert SS58 address string to bytes
 * @param address - SS58-encoded address string
 * @returns Public key bytes
 */
export function ss58ToBytes(address: string): Uint8Array {
  return decodeAddress(address);
}

/**
 * Convert bytes to base64 string
 * @param bytes - Binary data
 * @returns Base64-encoded string
 */
export function bytesToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}

/**
 * Convert base64 string to bytes
 * @param base64 - Base64-encoded string
 * @returns Binary data
 */
export function base64ToBytes(base64: string): Uint8Array {
  return new Uint8Array(Buffer.from(base64, 'base64'));
}

/**
 * Convert Unix timestamp in milliseconds to ISO 8601 string
 * @param timestampMs - Unix timestamp in milliseconds
 * @returns ISO 8601 date string
 */
export function timestampToIso(timestampMs: number): string {
  return new Date(timestampMs).toISOString();
}

/**
 * Convert ISO 8601 string to Unix timestamp in milliseconds
 * @param iso - ISO 8601 date string
 * @returns Unix timestamp in milliseconds
 */
export function isoToTimestamp(iso: string): number {
  return new Date(iso).getTime();
}

/**
 * Codec utilities for Message metadata
 */
export class MetaCodec {
  /**
   * Get owner address as SS58 string from Meta message
   * @param meta - Meta protobuf message
   * @returns SS58-encoded owner address
   */
  static getOwnerAddress(meta: { getOwner_asU8(): Uint8Array }): string {
    const bytes = meta.getOwner_asU8();
    // Owner is stored as UTF-8 encoded SS58 string in protobuf
    return new TextDecoder().decode(bytes);
  }

  /**
   * Set owner address from SS58 string to Meta message
   * @param meta - Meta protobuf message
   * @param address - SS58-encoded owner address
   */
  static setOwnerAddress(meta: { setOwner(value: Uint8Array | string): void }, address: string): void {
    // Store as UTF-8 encoded string
    meta.setOwner(new TextEncoder().encode(address));
  }
}

/**
 * Codec utilities for SignedEnvelope
 */
export class EnvelopeCodec {
  /**
   * Get sensor ID as SS58 string from SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @returns SS58-encoded sensor ID
   */
  static getSensorIdAddress(envelope: { getSensorId_asU8(): Uint8Array }): string {
    const bytes = envelope.getSensorId_asU8();
    // Sensor ID is stored as UTF-8 encoded SS58 string in protobuf
    return new TextDecoder().decode(bytes);
  }

  /**
   * Set sensor ID from SS58 string to SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @param address - SS58-encoded sensor ID
   */
  static setSensorIdAddress(envelope: { setSensorId(value: Uint8Array | string): void }, address: string): void {
    // Store as UTF-8 encoded string
    envelope.setSensorId(new TextEncoder().encode(address));
  }

  /**
   * Get timestamp as ISO 8601 string from SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @returns ISO 8601 timestamp string
   */
  static getTimestampIso(envelope: { getTimestamp(): number }): string {
    return timestampToIso(envelope.getTimestamp());
  }

  /**
   * Set timestamp from ISO 8601 string to SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @param iso - ISO 8601 timestamp string
   */
  static setTimestampIso(envelope: { setTimestamp(value: number): void }, iso: string): void {
    envelope.setTimestamp(isoToTimestamp(iso));
  }

  /**
   * Get nonce as base64 string from SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @returns Base64-encoded nonce
   */
  static getNonceBase64(envelope: { getNonce_asU8(): Uint8Array }): string {
    return bytesToBase64(envelope.getNonce_asU8());
  }

  /**
   * Set nonce from base64 string to SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @param base64 - Base64-encoded nonce
   */
  static setNonceBase64(envelope: { setNonce(value: Uint8Array | string): void }, base64: string): void {
    envelope.setNonce(base64ToBytes(base64));
  }

  /**
   * Get signature as base64 string from SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @returns Base64-encoded signature
   */
  static getSignatureBase64(envelope: { getSignature_asU8(): Uint8Array }): string {
    return bytesToBase64(envelope.getSignature_asU8());
  }

  /**
   * Set signature from base64 string to SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @param base64 - Base64-encoded signature
   */
  static setSignatureBase64(envelope: { setSignature(value: Uint8Array | string): void }, base64: string): void {
    envelope.setSignature(base64ToBytes(base64));
  }

  /**
   * Get message as base64 string from SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @returns Base64-encoded message
   */
  static getMessageBase64(envelope: { getMessage_asU8(): Uint8Array }): string {
    return bytesToBase64(envelope.getMessage_asU8());
  }

  /**
   * Set message from base64 string to SignedEnvelope
   * @param envelope - SignedEnvelope protobuf message
   * @param base64 - Base64-encoded message
   */
  static setMessageBase64(envelope: { setMessage(value: Uint8Array | string): void }, base64: string): void {
    envelope.setMessage(base64ToBytes(base64));
  }
}

/**
 * Codec utilities for EncryptedData
 */
export class EncryptedDataCodec {
  /**
   * Get sender public key as SS58 string from EncryptedData
   * @param encrypted - EncryptedData protobuf message
   * @returns SS58-encoded sender address
   */
  static getFromAddress(encrypted: { getFrom_asU8(): Uint8Array }): string {
    const bytes = encrypted.getFrom_asU8();
    // From is stored as UTF-8 encoded SS58 string in protobuf
    return new TextDecoder().decode(bytes);
  }

  /**
   * Set sender public key from SS58 string to EncryptedData
   * @param encrypted - EncryptedData protobuf message
   * @param address - SS58-encoded sender address
   */
  static setFromAddress(encrypted: { setFrom(value: Uint8Array | string): void }, address: string): void {
    // Store as UTF-8 encoded string
    encrypted.setFrom(new TextEncoder().encode(address));
  }

  /**
   * Get nonce as base64 string from EncryptedData
   * @param encrypted - EncryptedData protobuf message
   * @returns Base64-encoded nonce
   */
  static getNonceBase64(encrypted: { getNonce_asU8(): Uint8Array }): string {
    return bytesToBase64(encrypted.getNonce_asU8());
  }

  /**
   * Set nonce from base64 string to EncryptedData
   * @param encrypted - EncryptedData protobuf message
   * @param base64 - Base64-encoded nonce
   */
  static setNonceBase64(encrypted: { setNonce(value: Uint8Array | string): void }, base64: string): void {
    encrypted.setNonce(base64ToBytes(base64));
  }

  /**
   * Get ciphertext as base64 string from EncryptedData
   * @param encrypted - EncryptedData protobuf message
   * @returns Base64-encoded ciphertext
   */
  static getCiphertextBase64(encrypted: { getCiphertext_asU8(): Uint8Array }): string {
    return bytesToBase64(encrypted.getCiphertext_asU8());
  }

  /**
   * Set ciphertext from base64 string to EncryptedData
   * @param encrypted - EncryptedData protobuf message
   * @param base64 - Base64-encoded ciphertext
   */
  static setCiphertextBase64(encrypted: { setCiphertext(value: Uint8Array | string): void }, base64: string): void {
    encrypted.setCiphertext(base64ToBytes(base64));
  }
}
