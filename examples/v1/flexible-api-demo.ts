/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */
import { create } from '@bufbuild/protobuf';
import {
  Message,
  Meta,
  SignedEnvelope,
  EncryptedData,
  UrbanSchema,
  UrbanPayloadSchema,
} from '@sensors-social/codec';

// Example 1: Using wrapper with SS58 strings and base64 strings
console.log('=== Example 1: Clean API with encoded strings ===');
const message = new Message();

const meta = new Meta();
// Can set owner as SS58 string directly
meta.owner = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
message.metadata = meta;

console.log('Owner (property):', meta.owner);

// Example 2: Using wrapper with byte arrays (same as pb types)
console.log('\n=== Example 2: Compatible with raw bytes ===');
const meta2 = new Meta();
// Can also set as bytes (like original protobuf API)
const ownerBytes = Buffer.from(
  '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
  'utf-8'
);
meta2.setOwner(ownerBytes);
console.log('Owner from bytes:', meta2.owner);

// Example 3: SignedEnvelope with flexible setters
console.log('\n=== Example 3: SignedEnvelope with multiple formats ===');
const envelope = new SignedEnvelope();

// SS58 string for sensor_id
envelope.sensorId = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';

// ISO string for timestamp
envelope.timestamp = '2024-08-06T12:34:56.789Z';
// Or milliseconds
// envelope.timestampMs = 1722947696789;

// Base64 string for nonce
envelope.nonce = 'VVDkAOKbQdSnFkRmVUQAAA==';
// Or bytes
// envelope.setNonce(new Uint8Array([0x55, 0x50, ...]));

// Base64 string for signature
envelope.signature = 'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmU=';

// Base64 string for message
envelope.message = 'dGVzdG1lc3NhZ2U=';

console.log('Sensor ID:', envelope.sensorId);
console.log('Timestamp:', envelope.timestamp);
console.log('Timestamp (ms):', envelope.timestampMs);
console.log('Nonce:', envelope.nonce);
console.log('Signature:', envelope.signature);

// Example 4: EncryptedData with flexible API
console.log('\n=== Example 4: EncryptedData ===');
const encrypted = new EncryptedData();
encrypted.version = 1;
encrypted.algorithm = 'xchacha20';

// SS58 string for from
encrypted.from = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';

// Base64 strings for nonce and ciphertext
encrypted.nonce = 'c29tZXJhbmRvbW5vbmNl';
encrypted.ciphertext = 'ZW5jcnlwdGVkZGF0YQ==';

console.log('Encrypted data:', {
  version: encrypted.version,
  algorithm: encrypted.algorithm,
  from: encrypted.from,
  nonce: encrypted.nonce,
  ciphertext: encrypted.ciphertext,
});

// Example 5: Full workflow using modern create() API
console.log('\n=== Example 5: Full workflow with modern API ===');
const fullMessage = new Message();
const fullMeta = new Meta();
fullMeta.owner = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
fullMessage.metadata = fullMeta;

// Use create() for protobuf types
const payload = create(UrbanPayloadSchema, {
  public: [
    create(UrbanSchema, { sensor: { case: 'temperatureC', value: 22.5 } }),
    create(UrbanSchema, { sensor: { case: 'pm25UgM3', value: 12.3 } }),
  ],
});
fullMessage.setUrban(payload);

const fullEnvelope = new SignedEnvelope();
fullEnvelope.sensorId = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
fullEnvelope.timestamp = '2024-08-06T12:34:56.789Z';
fullEnvelope.nonce = 'VVDkAOKbQdSnFkRmVUQAAA==';
fullEnvelope.signature = 'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmU=';
fullEnvelope.setEncodedMessage(fullMessage);

// Serialize
const binary = fullEnvelope.serializeBinary();
console.log('Binary size:', binary.length, 'bytes');

// Deserialize
const loaded = SignedEnvelope.deserializeBinary(binary);
console.log('Loaded envelope:', {
  sensorId: loaded.sensorId,
  timestamp: loaded.timestamp,
  nonce: loaded.nonce,
});

const innerMsg = loaded.getDecodedMessage();
console.log('Inner message owner:', innerMsg.metadata?.owner);
console.log('Number of sensors:', innerMsg.getUrban()?.public.length);

// Example 6: toJSON
console.log('\n=== Example 6: JSON serialization ===');
const json = fullEnvelope.toJSON();
console.log('JSON:', JSON.stringify(json, null, 2));

// Example 7: fromJSON
console.log('\n=== Example 7: From JSON ===');
const fromJson = SignedEnvelope.fromJSON({
  sensor_id: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
  timestamp: '2024-08-06T12:34:56.789Z',
  nonce: 'VVDkAOKbQdSnFkRmVUQAAA==',
  signature: 'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmU=',
  message: 'dGVzdG1lc3NhZ2U=',
});
console.log('From JSON:', fromJson.sensorId, fromJson.timestamp);

console.log('\n=== All examples completed successfully! ===');
console.log('\nKey features demonstrated:');
console.log('✓ Property-based API (envelope.sensorId = ...)');
console.log('✓ Flexible input types (SS58 strings, base64, ISO dates, bytes)');
console.log('✓ Modern create() API for protobuf messages');
console.log('✓ Backward-compatible with byte arrays');
console.log('✓ JSON serialization/deserialization');
console.log('✓ Wrapper classes maintain protobuf compatibility');
