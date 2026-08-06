import {
  create,
  createMeta,
  getOwnerAddress,
  createEncryptedData,
  getEncryptedDataFields,
  createSignedEnvelope,
  getEnvelopeFields,
  envelopeToJSON,
  envelopeFromJSON,
  MessageSchema,
  LocationSchema,
  SignedEnvelopeSchema,
  toBinary,
  fromBinary,
} from '../src/index';
import * as fs from 'fs';
import * as path from 'path';

describe('Helper Functions', () => {
  test('createMeta and getOwnerAddress work correctly', () => {
    const meta = createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');

    expect(getOwnerAddress(meta)).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );
  });

  test('create Location directly', () => {
    const location = create(LocationSchema, {
      lat: 51.5074,
      lon: -0.1278,
      heightM: 11,
    });

    expect(location.lat).toBe(51.5074);
    expect(location.lon).toBe(-0.1278);
    expect(location.heightM).toBe(11);
  });

  test('createEncryptedData works with base64 strings', () => {
    const encrypted = createEncryptedData({
      version: 1,
      algorithm: 'xchacha20',
      from: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
      nonce: 'c29tZXJhbmRvbW5vbmNlMTIzNDU2Nzg5MA==',
      ciphertext: 'ZW5jcnlwdGVkZGF0YQ==',
    });

    const fields = getEncryptedDataFields(encrypted);
    expect(fields.version).toBe(1);
    expect(fields.algorithm).toBe('xchacha20');
    expect(fields.from).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );
    expect(fields.nonce).toBe('c29tZXJhbmRvbW5vbmNlMTIzNDU2Nzg5MA==');
    expect(fields.ciphertext).toBe('ZW5jcnlwdGVkZGF0YQ==');
  });

  test('createSignedEnvelope and helpers work correctly', () => {
    const message = create(MessageSchema, {
      metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
    });

    const envelope = createSignedEnvelope({
      sensorId: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
      timestamp: '2024-08-06T12:34:56.789Z',
      nonce: 'VVDkAOKbQdSnFkRmVUQAAA==',
      signature:
        'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==',
      message: message,
    });

    const fields = getEnvelopeFields(envelope);
    expect(fields.sensorId).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );
    expect(fields.timestamp).toBe('2024-08-06T12:34:56.789Z');
    expect(fields.timestampMs).toBe(1722947696789);
    expect(fields.nonce).toBe('VVDkAOKbQdSnFkRmVUQAAA==');
  });

  test('envelope serialization round-trip', () => {
    const envelope = createSignedEnvelope({
      sensorId: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
      timestamp: '2024-08-06T12:34:56.789Z',
      nonce: 'VVDkAOKbQdSnFkRmVUQAAA==',
      signature:
        'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==',
      message: 'dGVzdG1lc3NhZ2U=',
    });

    const binary = toBinary(SignedEnvelopeSchema, envelope);
    const decoded = fromBinary(SignedEnvelopeSchema, binary);

    const fields1 = getEnvelopeFields(envelope);
    const fields2 = getEnvelopeFields(decoded);

    expect(fields2).toEqual(fields1);
  });

  test('envelopeToJSON and envelopeFromJSON', () => {
    const envelope = createSignedEnvelope({
      sensorId: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
      timestamp: '2024-08-06T12:34:56.789Z',
      nonce: 'VVDkAOKbQdSnFkRmVUQAAA==',
      signature:
        'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==',
      message: 'dGVzdG1lc3NhZ2U=',
    });

    const json = envelopeToJSON(envelope);
    const decoded = envelopeFromJSON(json);

    const fields1 = getEnvelopeFields(envelope);
    const fields2 = getEnvelopeFields(decoded);

    expect(fields2).toEqual(fields1);
  });

  test('envelope with Message object', () => {
    const binPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const binData = fs.readFileSync(binPath);

    const envelope = fromBinary(SignedEnvelopeSchema, binData);

    const fields = getEnvelopeFields(envelope);
    expect(fields.sensorId).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );
    expect(fields.timestamp).toBe('2024-08-06T12:34:56.789Z');

    // Can decode inner message
    const message = fromBinary(MessageSchema, envelope.message);
    expect(message.metadata).toBeDefined();
    expect(getOwnerAddress(message.metadata!)).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );
    expect(message.payload.case).toBe('urban');
  });
});
