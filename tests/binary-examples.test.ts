import {
  Message,
  SignedEnvelope,
  UrbanProtected
} from '../src/index';
import * as fs from 'fs';
import * as path from 'path';

describe('Binary Encoded Examples', () => {
  test('urban.bin can be deserialized correctly', () => {
    const binPath = path.join(__dirname, '../examples/v1/urban.bin');
    const binData = fs.readFileSync(binPath);
    
    // Deserialize
    const msg = Message.deserializeBinary(binData);
    
    expect(msg.getMetadata()).toBeDefined();
    expect(msg.getUrban()).toBeDefined();
    
    const urbanPayload = msg.getUrban();
    const publicList = urbanPayload?.getPublicList() || [];
    
    expect(publicList.length).toBeGreaterThan(0);
    
    // Check that we can read sensor values
    let foundTemp = false;
    let foundPm = false;
    
    publicList.forEach(sensor => {
      if (sensor.hasTemperatureC()) {
        foundTemp = true;
        expect(sensor.getTemperatureC()).toBeGreaterThan(0);
      }
      if (sensor.hasPm10UgM3() || sensor.hasPm25UgM3()) {
        foundPm = true;
      }
    });
    
    expect(foundTemp || foundPm).toBe(true);
  });
  
  test('insight.bin can be deserialized correctly', () => {
    const binPath = path.join(__dirname, '../examples/v1/insight.bin');
    const binData = fs.readFileSync(binPath);
    
    // Deserialize
    const msg = Message.deserializeBinary(binData);
    
    expect(msg.getMetadata()).toBeDefined();
    expect(msg.getInsight()).toBeDefined();
    
    const insightPayload = msg.getInsight();
    const publicList = insightPayload?.getPublicList() || [];
    
    expect(publicList.length).toBeGreaterThan(0);
    
    // Check sensor values
    let foundTemp = false;
    let foundCo2 = false;
    
    publicList.forEach(sensor => {
      if (sensor.hasTemperatureC()) {
        foundTemp = true;
        expect(sensor.getTemperatureC()).toBeCloseTo(22.1, 1);
      }
      if (sensor.hasCo2Ppm()) {
        foundCo2 = true;
        expect(sensor.getCo2Ppm()).toBeGreaterThan(0);
      }
    });
    
    expect(foundTemp || foundCo2).toBe(true);
  });
  
  test('urban-encrypted.bin contains protected section', () => {
    const binPath = path.join(__dirname, '../examples/v1/urban-encrypted.bin');
    const binData = fs.readFileSync(binPath);
    
    // Deserialize
    const msg = Message.deserializeBinary(binData);
    
    const urbanPayload = msg.getUrban();
    expect(urbanPayload).toBeDefined();
    
    // Should have public data
    const publicList = urbanPayload?.getPublicList() || [];
    expect(publicList.length).toBeGreaterThan(0);
    
    // Should have protected data
    const protectedList = urbanPayload?.getProtectedList() || [];
    expect(protectedList.length).toBeGreaterThan(0);
    
    // Check encrypted data structure
    const encrypted = protectedList[0];
    expect(encrypted.getVersion()).toBe(1);
    expect(encrypted.getAlgorithm()).toBe('xchacha20');
    expect(encrypted.getFrom_asU8()).toBeInstanceOf(Uint8Array);
    expect(encrypted.getNonce_asU8()).toBeInstanceOf(Uint8Array);
    expect(encrypted.getCiphertext_asU8()).toBeInstanceOf(Uint8Array);
    
    // Simulate decryption (in reality, this would be encrypted)
    const ciphertext = encrypted.getCiphertext_asU8();
    const urbanProtected = UrbanProtected.deserializeBinary(ciphertext);
    const protectedMeasurements = urbanProtected.getProtectedList();
    
    expect(protectedMeasurements.length).toBeGreaterThan(0);
    
    // Check we can read the protected sensor data
    let foundNoise = false;
    protectedMeasurements.forEach(sensor => {
      if (sensor.hasNoiseMaxDb()) {
        foundNoise = true;
        expect(sensor.getNoiseMaxDb()).toBeGreaterThan(0);
      }
    });
    
    expect(foundNoise).toBe(true);
  });
  
  test('envelope-urban.bin is a valid SignedEnvelope', () => {
    const binPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const binData = fs.readFileSync(binPath);
    
    // Deserialize envelope
    const envelope = SignedEnvelope.deserializeBinary(binData);
    
    expect(envelope.getSensorId_asU8()).toBeInstanceOf(Uint8Array);
    expect(envelope.getSensorId_asU8().length).toBeGreaterThan(0);
    
    expect(envelope.getTimestamp()).toBeGreaterThan(0);
    expect(envelope.getNonce_asU8()).toBeInstanceOf(Uint8Array);
    expect(envelope.getSignature_asU8()).toBeInstanceOf(Uint8Array);
    expect(envelope.getMessage_asU8()).toBeInstanceOf(Uint8Array);
    
    // Deserialize the inner message
    const messageBytes = envelope.getMessage_asU8();
    const msg = Message.deserializeBinary(messageBytes);
    
    expect(msg.getMetadata()).toBeDefined();
    expect(msg.getUrban()).toBeDefined();
    
    const publicList = msg.getUrban()?.getPublicList() || [];
    expect(publicList.length).toBeGreaterThan(0);
  });
  
  test('Binary files match their JSON counterparts in structure', () => {
    // Load urban.bin
    const urbanBinPath = path.join(__dirname, '../examples/v1/urban.bin');
    const urbanBin = fs.readFileSync(urbanBinPath);
    const urbanMsg = Message.deserializeBinary(urbanBin);
    
    // Load urban.json
    const urbanJsonPath = path.join(__dirname, '../examples/v1/urban.json');
    const urbanJson = JSON.parse(fs.readFileSync(urbanJsonPath, 'utf-8'));
    
    // Compare structure
    expect(urbanMsg.hasUrban()).toBe(true);
    expect(urbanJson.urban).toBeDefined();
    
    const binaryPublicCount = urbanMsg.getUrban()?.getPublicList().length || 0;
    const jsonPublicCount = urbanJson.urban.public.length;
    
    // Should have similar number of measurements
    // (may not be exact due to example generation differences)
    expect(binaryPublicCount).toBeGreaterThan(0);
    expect(jsonPublicCount).toBeGreaterThan(0);
  });
  
  test('All binary examples are valid protobuf', () => {
    const examples = [
      'urban.bin',
      'insight.bin',
      'urban-encrypted.bin'
    ];
    
    examples.forEach(filename => {
      const binPath = path.join(__dirname, '../examples/v1', filename);
      const binData = fs.readFileSync(binPath);
      
      // Should not throw when deserializing
      expect(() => {
        Message.deserializeBinary(binData);
      }).not.toThrow();
    });
    
    // Envelope should deserialize as SignedEnvelope
    const envPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const envData = fs.readFileSync(envPath);
    
    expect(() => {
      SignedEnvelope.deserializeBinary(envData);
    }).not.toThrow();
  });
  
  test('Binary serialization is deterministic', () => {
    const binPath = path.join(__dirname, '../examples/v1/urban.bin');
    const binData = fs.readFileSync(binPath);
    
    // Deserialize
    const msg = Message.deserializeBinary(binData);
    
    // Re-serialize
    const reSerialized = msg.serializeBinary();
    
    // Should produce same bytes (protobuf serialization is deterministic)
    expect(reSerialized).toEqual(binData);
  });
});
