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
