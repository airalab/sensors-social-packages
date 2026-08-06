/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import {
  fromBinary,
  getOwnerAddress,
  getEnvelopeFields,
  MessageSchema,
  SignedEnvelopeSchema,
} from '../src/index';
import { UrbanProtectedSchema } from '../src/index';
import type { Urban, Insight } from '../src/index';
import * as fs from 'fs';
import * as path from 'path';

describe('Binary Encoded Examples', () => {
  test('urban.bin can be deserialized correctly', () => {
    const binPath = path.join(__dirname, '../examples/v1/urban.bin');
    const binData = fs.readFileSync(binPath);

    // Deserialize
    const msg = fromBinary(MessageSchema, binData);

    expect(msg.metadata).toBeDefined();
    expect(msg.payload.case).toBe('urban');

    if (msg.payload.case === 'urban') {
      const publicList = msg.payload.value.public;
      expect(publicList.length).toBeGreaterThan(0);

      // Check that we can read sensor values
      let foundTemp = false;
      let foundPm = false;

      publicList.forEach((sensor: Urban) => {
        if (sensor.sensor.case === 'temperatureC') {
          foundTemp = true;
          expect(sensor.sensor.value).toBeGreaterThan(0);
        }
        if (
          sensor.sensor.case === 'pm10UgM3' ||
          sensor.sensor.case === 'pm25UgM3'
        ) {
          foundPm = true;
        }
      });

      expect(foundTemp || foundPm).toBe(true);
    }
  });

  test('insight.bin can be deserialized correctly', () => {
    const binPath = path.join(__dirname, '../examples/v1/insight.bin');
    const binData = fs.readFileSync(binPath);

    // Deserialize
    const msg = fromBinary(MessageSchema, binData);

    expect(msg.metadata).toBeDefined();
    expect(msg.payload.case).toBe('insight');

    if (msg.payload.case === 'insight') {
      const publicList = msg.payload.value.public;
      expect(publicList.length).toBeGreaterThan(0);

      // Check sensor values
      let foundTemp = false;
      let foundCo2 = false;

      publicList.forEach((sensor: Insight) => {
        if (sensor.sensor.case === 'temperatureC') {
          foundTemp = true;
          expect(sensor.sensor.value).toBeCloseTo(22.1, 1);
        }
        if (sensor.sensor.case === 'co2Ppm') {
          foundCo2 = true;
          expect(sensor.sensor.value).toBeGreaterThan(0);
        }
      });

      expect(foundTemp || foundCo2).toBe(true);
    }
  });

  test('urban-encrypted.bin contains protected section', () => {
    const binPath = path.join(__dirname, '../examples/v1/urban-encrypted.bin');
    const binData = fs.readFileSync(binPath);

    // Deserialize
    const msg = fromBinary(MessageSchema, binData);

    expect(msg.payload.case).toBe('urban');
    if (msg.payload.case === 'urban') {
      // Should have public data
      const publicList = msg.payload.value.public;
      expect(publicList.length).toBeGreaterThan(0);

      // Should have protected data
      const protectedList = msg.payload.value.protected;
      expect(protectedList.length).toBeGreaterThan(0);

      // Check encrypted data structure
      const encrypted = protectedList[0];
      expect(encrypted.version).toBe(1);
      expect(encrypted.algorithm).toBe('xchacha20');
      expect(encrypted.from).toBeInstanceOf(Uint8Array);
      expect(encrypted.nonce).toBeInstanceOf(Uint8Array);
      expect(encrypted.ciphertext).toBeInstanceOf(Uint8Array);

      // Simulate decryption (in reality, this would be encrypted)
      const urbanProtected = fromBinary(
        UrbanProtectedSchema,
        encrypted.ciphertext
      );
      const protectedMeasurements = urbanProtected.protected;

      expect(protectedMeasurements.length).toBeGreaterThan(0);

      // Check we can read the protected sensor data
      let foundNoise = false;
      protectedMeasurements.forEach((sensor: Urban) => {
        if (sensor.sensor.case === 'noiseMaxDb') {
          foundNoise = true;
          expect(sensor.sensor.value).toBeGreaterThan(0);
        }
      });

      expect(foundNoise).toBe(true);
    }
  });

  test('envelope-urban.bin is a valid SignedEnvelope', () => {
    const binPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const binData = fs.readFileSync(binPath);

    // Deserialize envelope
    const envelope = fromBinary(SignedEnvelopeSchema, binData);

    expect(envelope.sensorId).toBeInstanceOf(Uint8Array);
    expect(envelope.sensorId.length).toBeGreaterThan(0);

    expect(Number(envelope.timestamp)).toBeGreaterThan(0);
    expect(envelope.nonce).toBeInstanceOf(Uint8Array);
    expect(envelope.signature).toBeInstanceOf(Uint8Array);
    expect(envelope.message).toBeInstanceOf(Uint8Array);

    // Deserialize the inner message
    const msg = fromBinary(MessageSchema, envelope.message);

    expect(msg.metadata).toBeDefined();
    expect(msg.payload.case).toBe('urban');

    if (msg.payload.case === 'urban') {
      const publicList = msg.payload.value.public;
      expect(publicList.length).toBeGreaterThan(0);
    }
  });

  test('urban.bin matches urban.json structure and values', () => {
    // Load urban.bin
    const urbanBinPath = path.join(__dirname, '../examples/v1/urban.bin');
    const urbanBin = fs.readFileSync(urbanBinPath);
    const urbanMsg = fromBinary(MessageSchema, urbanBin);

    // Load urban.json
    const urbanJsonPath = path.join(__dirname, '../examples/v1/urban.json');
    const urbanJson = JSON.parse(fs.readFileSync(urbanJsonPath, 'utf-8'));

    // Compare metadata
    expect(urbanMsg.metadata).toBeDefined();
    expect(getOwnerAddress(urbanMsg.metadata!)).toBe(urbanJson.metadata.owner);

    // Compare structure
    expect(urbanMsg.payload.case).toBe('urban');
    expect(urbanJson.urban).toBeDefined();

    if (urbanMsg.payload.case === 'urban') {
      const binaryPublicList = urbanMsg.payload.value.public;
      const jsonPublicList = urbanJson.urban.public;

      // Should have same number of measurements
      expect(binaryPublicList.length).toBe(jsonPublicList.length);
    }
  });

  test('insight.bin matches insight.json structure and values', () => {
    // Load insight.bin
    const insightBinPath = path.join(__dirname, '../examples/v1/insight.bin');
    const insightBin = fs.readFileSync(insightBinPath);
    const insightMsg = fromBinary(MessageSchema, insightBin);

    // Load insight.json
    const insightJsonPath = path.join(__dirname, '../examples/v1/insight.json');
    const insightJson = JSON.parse(fs.readFileSync(insightJsonPath, 'utf-8'));

    // Compare metadata
    expect(insightMsg.metadata).toBeDefined();
    expect(getOwnerAddress(insightMsg.metadata!)).toBe(
      insightJson.metadata.owner
    );

    // Compare structure
    expect(insightMsg.payload.case).toBe('insight');
    expect(insightJson.insight).toBeDefined();

    if (insightMsg.payload.case === 'insight') {
      const binaryPublicList = insightMsg.payload.value.public;
      const jsonPublicList = insightJson.insight.public;

      // Should have same number of measurements
      expect(binaryPublicList.length).toBe(jsonPublicList.length);
    }
  });

  test('envelope-urban.bin matches envelope-urban.json structure', () => {
    // Load envelope-urban.bin
    const envelopeBinPath = path.join(
      __dirname,
      '../examples/v1/envelope-urban.bin'
    );
    const envelopeBin = fs.readFileSync(envelopeBinPath);
    const envelope = fromBinary(SignedEnvelopeSchema, envelopeBin);

    // Load envelope-urban.json
    const envelopeJsonPath = path.join(
      __dirname,
      '../examples/v1/envelope-urban.json'
    );
    const envelopeJson = JSON.parse(fs.readFileSync(envelopeJsonPath, 'utf-8'));

    const fields = getEnvelopeFields(envelope);

    expect(fields.sensorId).toBe(envelopeJson.sensor_id);
    expect(fields.timestamp).toBe(envelopeJson.timestamp);
    expect(fields.nonce).toBe(envelopeJson.nonce);
    expect(fields.signature).toBe(envelopeJson.signature);
    expect(fields.message).toBe(envelopeJson.message);
  });
});
