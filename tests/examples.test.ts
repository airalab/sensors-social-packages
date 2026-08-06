/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */
import * as fs from 'fs';
import * as path from 'path';

describe('Example Files Validation', () => {
  test('urban.json example matches expected structure', () => {
    const jsonPath = path.join(__dirname, '../examples/v1/urban.json');
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

    expect(jsonData.metadata).toBeDefined();
    expect(jsonData.metadata.owner).toBeDefined();
    expect(jsonData.urban).toBeDefined();
    expect(jsonData.urban.public).toBeInstanceOf(Array);
    expect(jsonData.urban.public.length).toBeGreaterThan(0);

    // Each public entry should have exactly one field (oneof)
    jsonData.urban.public.forEach((entry: Record<string, unknown>) => {
      const keys = Object.keys(entry);
      expect(keys.length).toBe(1);
    });
  });

  test('insight.json example matches expected structure', () => {
    const jsonPath = path.join(__dirname, '../examples/v1/insight.json');
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

    expect(jsonData.metadata).toBeDefined();
    expect(jsonData.metadata.owner).toBeDefined();
    expect(jsonData.insight).toBeDefined();
    expect(jsonData.insight.public).toBeInstanceOf(Array);
    expect(jsonData.insight.public.length).toBeGreaterThan(0);

    // Each public entry should have exactly one field (oneof)
    jsonData.insight.public.forEach((entry: Record<string, unknown>) => {
      const keys = Object.keys(entry);
      expect(keys.length).toBe(1);
    });
  });

  test('urban-encrypted-full.json example has protected sections', () => {
    const jsonPath = path.join(
      __dirname,
      '../examples/v1/urban-encrypted-full.json'
    );
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

    expect(jsonData.metadata).toBeDefined();
    expect(jsonData.urban).toBeDefined();
    expect(jsonData.urban.protected).toBeInstanceOf(Array);
    expect(jsonData.urban.protected.length).toBeGreaterThan(0);

    // Check encrypted data structure
    const encrypted = jsonData.urban.protected[0];
    expect(encrypted.version).toBe(1);
    expect(encrypted.algorithm).toBeDefined();
    expect(encrypted.from).toBeDefined();
    expect(encrypted.nonce).toBeDefined();
    expect(encrypted.ciphertext).toBeDefined();
  });

  test('insight-encrypted-full.json example has protected sections', () => {
    const jsonPath = path.join(
      __dirname,
      '../examples/v1/insight-encrypted-full.json'
    );
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

    expect(jsonData.metadata).toBeDefined();
    expect(jsonData.insight).toBeDefined();
    expect(jsonData.insight.protected).toBeInstanceOf(Array);
    expect(jsonData.insight.protected.length).toBeGreaterThan(0);

    // Check encrypted data structure
    const encrypted = jsonData.insight.protected[0];
    expect(encrypted.version).toBe(1);
    expect(encrypted.algorithm).toBe('aesgcm256');
    expect(encrypted.from).toBeDefined();
    expect(encrypted.nonce).toBeDefined();
    expect(encrypted.ciphertext).toBeDefined();
  });

  test('envelope-urban.json example contains SignedEnvelope fields', () => {
    const jsonPath = path.join(__dirname, '../examples/v1/envelope-urban.json');
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

    expect(jsonData.sensor_id).toBeDefined();
    expect(jsonData.timestamp).toBeDefined();
    expect(jsonData.nonce).toBeDefined();
    expect(jsonData.signature).toBeDefined();
    expect(jsonData.message).toBeDefined();
  });
});
