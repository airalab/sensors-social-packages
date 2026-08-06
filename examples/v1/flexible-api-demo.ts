import {
  Message,
  Meta,
  SignedEnvelope,
  EncryptedData,
  Urban,
  UrbanPayload
} from '@sensors-social/codec';

// Example 1: Using wrapper with SS58 strings and base64 strings
console.log('=== Example 1: Clean API with encoded strings ===');
const message = new Message();

const meta = new Meta();
// Can set owner as SS58 string directly
meta.setOwner('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
message.setMetadata(meta);

console.log('Owner:', meta.getOwnerAddress());
console.log('Owner (property):', meta.owner);

// Example 2: Using wrapper with byte arrays (same as pb types)
console.log('\n=== Example 2: Compatible with raw bytes ===');
const meta2 = new Meta();
// Can also set as bytes (like original protobuf API)
const ownerBytes = Buffer.from('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ', 'utf-8');
meta2.setOwner(ownerBytes);
console.log('Owner from bytes:', meta2.getOwnerAddress());

// Example 3: SignedEnvelope with flexible setters
console.log('\n=== Example 3: SignedEnvelope with multiple formats ===');
const envelope = new SignedEnvelope();

// SS58 string for sensor_id
envelope.setSensorId('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');

// ISO string for timestamp
envelope.setTimestamp('2024-08-06T12:34:56.789Z');
// Or milliseconds
// envelope.setTimestamp(1722947696789);

// Base64 string for nonce
envelope.setNonce('VVDkAOKbQdSnFkRmVUQAAA==');
// Or bytes
// envelope.setNonce(new Uint8Array([0x55, 0x50, ...]));

// Base64 string for signature
envelope.setSignature('c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmU=');

// Base64 string for message
envelope.setMessage('dGVzdG1lc3NhZ2U=');

console.log('Sensor ID:', envelope.getSensorIdAddress());
console.log('Timestamp:', envelope.getTimestampIso());
console.log('Timestamp (ms):', envelope.getTimestamp());
console.log('Nonce:', envelope.getNonceBase64());
console.log('Signature:', envelope.getSignatureBase64());

// Example 4: Properties for convenience
console.log('\n=== Example 4: Properties for convenience ===');
const envelope2 = new SignedEnvelope();
envelope2.sensorId = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
envelope2.timestamp = '2024-08-06T12:34:56.789Z';
envelope2.nonce = 'VVDkAOKbQdSnFkRmVUQAAA==';
envelope2.signature = 'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmU=';

console.log('Using properties:', {
  sensorId: envelope2.sensorId,
  timestamp: envelope2.timestamp,
  timestampMs: envelope2.timestampMs,
  nonce: envelope2.nonce,
  signature: envelope2.signature
});

// Example 5: EncryptedData with flexible API
console.log('\n=== Example 5: EncryptedData ===');
const encrypted = new EncryptedData();
encrypted.setVersion(1);
encrypted.setAlgorithm('xchacha20');

// SS58 string for from
encrypted.setFrom('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');

// Base64 strings for nonce and ciphertext
encrypted.setNonce('c29tZXJhbmRvbW5vbmNl');
encrypted.setCiphertext('ZW5jcnlwdGVkZGF0YQ==');

console.log('Encrypted data:', {
  from: encrypted.getFromAddress(),
  nonce: encrypted.getNonceBase64(),
  ciphertext: encrypted.getCiphertextBase64()
});

// Example 6: Full workflow
console.log('\n=== Example 6: Full workflow ===');
const fullMessage = new Message();
const fullMeta = new Meta();
fullMeta.setOwner('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
fullMessage.setMetadata(fullMeta);

const payload = new UrbanPayload();
payload.addPublic(new Urban().setTemperatureC(22.5));
payload.addPublic(new Urban().setPm25UgM3(12.3));
fullMessage.setUrban(payload);

const fullEnvelope = new SignedEnvelope();
fullEnvelope.setSensorId('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
fullEnvelope.setTimestamp('2024-08-06T12:34:56.789Z');
fullEnvelope.setNonce('VVDkAOKbQdSnFkRmVUQAAA==');
fullEnvelope.setSignature('c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmU=');
fullEnvelope.setEncodedMessage(fullMessage);

// Serialize
const binary = fullEnvelope.serializeBinary();
console.log('Binary size:', binary.length, 'bytes');

// Deserialize
const loaded = SignedEnvelope.deserializeBinary(binary);
console.log('Loaded envelope:', {
  sensorId: loaded.sensorId,
  timestamp: loaded.timestamp,
  nonce: loaded.nonce
});

const innerMsg = loaded.getDecodedMessage();
console.log('Inner message owner:', innerMsg.metadata?.owner);

// Example 7: toJSON
console.log('\n=== Example 7: JSON serialization ===');
const json = fullEnvelope.toJSON();
console.log('JSON:', JSON.stringify(json, null, 2));

// Example 8: fromJSON
console.log('\n=== Example 8: From JSON ===');
const fromJson = SignedEnvelope.fromJSON({
  sensor_id: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
  timestamp: '2024-08-06T12:34:56.789Z',
  nonce: 'VVDkAOKbQdSnFkRmVUQAAA==',
  signature: 'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmU=',
  message: 'dGVzdG1lc3NhZ2U='
});
console.log('From JSON:', fromJson.sensorId, fromJson.timestamp);

console.log('\n=== All examples completed successfully! ===');
