import {
  Message,
  SignedEnvelope,
  pb,
  MetaCodec,
  EnvelopeCodec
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
    const urbanProtected = pb.UrbanProtected.deserializeBinary(ciphertext);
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
  
  test('urban.bin matches urban.json structure and values', () => {
    // Load urban.bin
    const urbanBinPath = path.join(__dirname, '../examples/v1/urban.bin');
    const urbanBin = fs.readFileSync(urbanBinPath);
    const urbanMsg = Message.deserializeBinary(urbanBin);
    
    // Load urban.json
    const urbanJsonPath = path.join(__dirname, '../examples/v1/urban.json');
    const urbanJson = JSON.parse(fs.readFileSync(urbanJsonPath, 'utf-8'));
    
    // Compare metadata
    const meta = urbanMsg.getMetadata();
    expect(meta).toBeDefined();
    expect(MetaCodec.getOwnerAddress(meta!)).toBe(urbanJson.metadata.owner);
    
    // Compare structure
    expect(urbanMsg.hasUrban()).toBe(true);
    expect(urbanJson.urban).toBeDefined();
    
    const binaryPublicList = urbanMsg.getUrban()?.getPublicList() || [];
    const jsonPublicList = urbanJson.urban.public;
    
    // Should have same number of measurements
    expect(binaryPublicList.length).toBe(jsonPublicList.length);
    
    // Verify each measurement matches
    binaryPublicList.forEach((binSensor, idx) => {
      const jsonSensor = jsonPublicList[idx];
      
      if (binSensor.hasPm10UgM3()) {
        expect(jsonSensor.pm10_ug_m3).toBeDefined();
        expect(binSensor.getPm10UgM3()).toBeCloseTo(jsonSensor.pm10_ug_m3, 1);
      }
      if (binSensor.hasPm25UgM3()) {
        expect(jsonSensor.pm25_ug_m3).toBeDefined();
        expect(binSensor.getPm25UgM3()).toBeCloseTo(jsonSensor.pm25_ug_m3, 1);
      }
      if (binSensor.hasNoiseMaxDb()) {
        expect(jsonSensor.noise_max_db).toBeDefined();
        expect(binSensor.getNoiseMaxDb()).toBeCloseTo(jsonSensor.noise_max_db, 1);
      }
      if (binSensor.hasNoiseAvgDb()) {
        expect(jsonSensor.noise_avg_db).toBeDefined();
        expect(binSensor.getNoiseAvgDb()).toBeCloseTo(jsonSensor.noise_avg_db, 1);
      }
      if (binSensor.hasTemperatureC()) {
        expect(jsonSensor.temperature_c).toBeDefined();
        expect(binSensor.getTemperatureC()).toBeCloseTo(jsonSensor.temperature_c, 1);
      }
      if (binSensor.hasHumidityPct()) {
        expect(jsonSensor.humidity_pct).toBeDefined();
        expect(binSensor.getHumidityPct()).toBeCloseTo(jsonSensor.humidity_pct, 1);
      }
      if (binSensor.hasPressurePa()) {
        expect(jsonSensor.pressure_pa).toBeDefined();
        expect(binSensor.getPressurePa()).toBe(jsonSensor.pressure_pa);
      }
      if (binSensor.hasRadiationUrH()) {
        expect(jsonSensor.radiation_ur_h).toBeDefined();
        expect(binSensor.getRadiationUrH()).toBeCloseTo(jsonSensor.radiation_ur_h, 1);
      }
    });
  });
  
  test('insight.bin matches insight.json structure and values', () => {
    // Load insight.bin
    const insightBinPath = path.join(__dirname, '../examples/v1/insight.bin');
    const insightBin = fs.readFileSync(insightBinPath);
    const insightMsg = Message.deserializeBinary(insightBin);
    
    // Load insight.json
    const insightJsonPath = path.join(__dirname, '../examples/v1/insight.json');
    const insightJson = JSON.parse(fs.readFileSync(insightJsonPath, 'utf-8'));
    
    // Compare metadata
    const meta = insightMsg.getMetadata();
    expect(meta).toBeDefined();
    expect(MetaCodec.getOwnerAddress(meta!)).toBe(insightJson.metadata.owner);
    
    // Compare structure
    expect(insightMsg.hasInsight()).toBe(true);
    expect(insightJson.insight).toBeDefined();
    
    const binaryPublicList = insightMsg.getInsight()?.getPublicList() || [];
    const jsonPublicList = insightJson.insight.public;
    
    // Should have same number of measurements
    expect(binaryPublicList.length).toBe(jsonPublicList.length);
    
    // Verify each measurement matches
    binaryPublicList.forEach((binSensor, idx) => {
      const jsonSensor = jsonPublicList[idx];
      
      if (binSensor.hasTemperatureC()) {
        expect(jsonSensor.temperature_c).toBeDefined();
        expect(binSensor.getTemperatureC()).toBeCloseTo(jsonSensor.temperature_c, 1);
      }
      if (binSensor.hasHumidityPct()) {
        expect(jsonSensor.humidity_pct).toBeDefined();
        expect(binSensor.getHumidityPct()).toBeCloseTo(jsonSensor.humidity_pct, 1);
      }
      if (binSensor.hasPressurePa()) {
        expect(jsonSensor.pressure_pa).toBeDefined();
        expect(binSensor.getPressurePa()).toBe(jsonSensor.pressure_pa);
      }
      if (binSensor.hasCo2Ppm()) {
        expect(jsonSensor.co2_ppm).toBeDefined();
        expect(binSensor.getCo2Ppm()).toBe(jsonSensor.co2_ppm);
      }
      if (binSensor.hasLocation()) {
        expect(jsonSensor.location).toBeDefined();
        const binLoc = binSensor.getLocation();
        expect(binLoc?.getLat()).toBeCloseTo(jsonSensor.location.lat, 2);
        expect(binLoc?.getLon()).toBeCloseTo(jsonSensor.location.lon, 2);
        expect(binLoc?.getHeightM()).toBe(jsonSensor.location.height_m);
      }
    });
  });
  
  test('envelope-urban.bin matches envelope-urban.json structure and values', () => {
    // Load envelope-urban.bin
    const envelopeBinPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const envelopeBin = fs.readFileSync(envelopeBinPath);
    const envelope = SignedEnvelope.deserializeBinary(envelopeBin);
    
    // Load envelope-urban.json
    const envelopeJsonPath = path.join(__dirname, '../examples/v1/envelope-urban.json');
    const envelopeJson = JSON.parse(fs.readFileSync(envelopeJsonPath, 'utf-8'));
    
    // Compare envelope fields using codec helpers
    expect(EnvelopeCodec.getSensorIdAddress(envelope)).toBe(envelopeJson.sensor_id);
    expect(EnvelopeCodec.getTimestampIso(envelope)).toBe(envelopeJson.timestamp);
    expect(EnvelopeCodec.getNonceBase64(envelope)).toBe(envelopeJson.nonce);
    expect(EnvelopeCodec.getSignatureBase64(envelope)).toBe(envelopeJson.signature);
    expect(EnvelopeCodec.getMessageBase64(envelope)).toBe(envelopeJson.message);
  });
  
  test('Binary files are valid protobuf', () => {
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
        pb.Message.deserializeBinary(binData);
      }).not.toThrow();
    });
    
    // Envelope should deserialize as SignedEnvelope
    const envPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const envData = fs.readFileSync(envPath);
    
    expect(() => {
      pb.SignedEnvelope.deserializeBinary(envData);
    }).not.toThrow();
  });
  
  test('Binary serialization is deterministic', () => {
    const binPath = path.join(__dirname, '../examples/v1/urban.bin');
    const binData = fs.readFileSync(binPath);
    
    // Deserialize
    const msg = pb.Message.deserializeBinary(binData);
    
    // Re-serialize
    const reSerialized = msg.serializeBinary();
    
    // Should produce same bytes (protobuf serialization is deterministic)
    expect(reSerialized).toEqual(binData);
  });
});
