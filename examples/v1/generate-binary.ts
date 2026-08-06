import * as fs from 'fs';
import * as path from 'path';
import { create, toBinary } from '@bufbuild/protobuf';
import {
  createMeta,
  createEncryptedData,
  createSignedEnvelope,
  MessageSchema,
  SignedEnvelopeSchema,
  UrbanSchema,
  UrbanPayloadSchema,
  UrbanProtectedSchema,
  InsightSchema,
  InsightPayloadSchema,
  LocationSchema,
} from '../../src/index';
import type {
  Message as _Message,
  Urban as _Urban,
  UrbanPayload as _UrbanPayload,
  UrbanProtected as _UrbanProtected,
  Insight as _Insight,
  InsightPayload as _InsightPayload,
} from '../../src/index';

// Generate urban.bin - simple public message
function generateUrbanBin() {
  const msg = create(MessageSchema, {
    metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
    payload: {
      case: 'urban',
      value: create(UrbanPayloadSchema, {
        public: [
          create(UrbanSchema, { sensor: { case: 'pm10UgM3', value: 12.5 } }),
          create(UrbanSchema, { sensor: { case: 'pm25UgM3', value: 8.1 } }),
          create(UrbanSchema, { sensor: { case: 'noiseMaxDb', value: 61.2 } }),
          create(UrbanSchema, { sensor: { case: 'noiseAvgDb', value: 48.0 } }),
          create(UrbanSchema, {
            sensor: { case: 'temperatureC', value: 21.4 },
          }),
          create(UrbanSchema, { sensor: { case: 'humidityPct', value: 53.2 } }),
          create(UrbanSchema, {
            sensor: { case: 'pressurePa', value: 100870 },
          }),
          create(UrbanSchema, {
            sensor: { case: 'radiationUrH', value: 15.2 },
          }),
          create(UrbanSchema, { sensor: { case: 'co', value: 0.8 } }),
          create(UrbanSchema, { sensor: { case: 'o3', value: 45.3 } }),
          create(UrbanSchema, { sensor: { case: 'no2', value: 32.1 } }),
          create(UrbanSchema, { sensor: { case: 'fastAqi', value: 42.0 } }),
          create(UrbanSchema, { sensor: { case: 'epaAqi', value: 38.0 } }),
          create(UrbanSchema, {
            sensor: {
              case: 'location',
              value: create(LocationSchema, {
                lat: 51.5074,
                lon: -0.1278,
                heightM: 11,
              }),
            },
          }),
        ],
      }),
    },
  });

  const bytes = toBinary(MessageSchema, msg);
  fs.writeFileSync(path.join(__dirname, 'urban.bin'), bytes);
  console.log(`Generated urban.bin (${bytes.length} bytes)`);
}

// Generate insight.bin - simple public message
function generateInsightBin() {
  const msg = create(MessageSchema, {
    metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
    payload: {
      case: 'insight',
      value: create(InsightPayloadSchema, {
        public: [
          create(InsightSchema, {
            sensor: { case: 'temperatureC', value: 22.1 },
          }),
          create(InsightSchema, {
            sensor: { case: 'humidityPct', value: 47.0 },
          }),
          create(InsightSchema, {
            sensor: { case: 'pressurePa', value: 101325 },
          }),
          create(InsightSchema, { sensor: { case: 'co2Ppm', value: 850 } }),
          create(InsightSchema, {
            sensor: {
              case: 'location',
              value: create(LocationSchema, {
                lat: 55.75,
                lon: 37.62,
                heightM: 156,
              }),
            },
          }),
        ],
      }),
    },
  });

  const bytes = toBinary(MessageSchema, msg);
  fs.writeFileSync(path.join(__dirname, 'insight.bin'), bytes);
  console.log(`Generated insight.bin (${bytes.length} bytes)`);
}

// Generate urban-encrypted.bin - message with protected section
function generateUrbanEncryptedBin() {
  const protected1 = create(UrbanProtectedSchema, {
    protected: [
      create(UrbanSchema, { sensor: { case: 'noiseMaxDb', value: 85.2 } }),
      create(UrbanSchema, { sensor: { case: 'noiseAvgDb', value: 68.5 } }),
    ],
  });

  const protectedBytes = toBinary(UrbanProtectedSchema, protected1);

  const encrypted = createEncryptedData({
    version: 1,
    algorithm: 'xchacha20',
    from: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
    nonce: Buffer.from('somerandomnonce1234567890', 'utf-8').toString('base64'),
    ciphertext: Buffer.from(protectedBytes).toString('base64'),
  });

  const msg = create(MessageSchema, {
    metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
    payload: {
      case: 'urban',
      value: create(UrbanPayloadSchema, {
        public: [
          create(UrbanSchema, {
            sensor: { case: 'temperatureC', value: 21.4 },
          }),
          create(UrbanSchema, { sensor: { case: 'pm25UgM3', value: 8.1 } }),
        ],
        protected: [encrypted],
      }),
    },
  });

  const bytes = toBinary(MessageSchema, msg);
  fs.writeFileSync(path.join(__dirname, 'urban-encrypted.bin'), bytes);
  console.log(`Generated urban-encrypted.bin (${bytes.length} bytes)`);
}

// Generate envelope-urban.bin - signed envelope
function generateEnvelopeUrbanBin() {
  // Read the already generated urban.bin as the message content
  const messageBytes = fs.readFileSync(path.join(__dirname, 'urban.bin'));

  const envelope = createSignedEnvelope({
    sensorId: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
    timestamp: '2024-08-06T12:34:56.789Z',
    nonce: 'VVDkAOKbQdSnFkRmVUQAAA==',
    signature:
      'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==',
    message: messageBytes,
  });

  const bytes = toBinary(SignedEnvelopeSchema, envelope);
  fs.writeFileSync(path.join(__dirname, 'envelope-urban.bin'), bytes);
  console.log(`Generated envelope-urban.bin (${bytes.length} bytes)`);
}

// Generate all examples
console.log('Generating binary examples...\n');
generateUrbanBin();
generateInsightBin();
generateUrbanEncryptedBin();
generateEnvelopeUrbanBin();
console.log('\nDone! Binary examples generated in examples/v1/');
