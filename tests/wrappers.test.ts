import {
  Message,
  SignedEnvelope,
  Meta,
  Location,
  EncryptedData
} from '../src/index';
import * as fs from 'fs';
import * as path from 'path';

describe('Wrapper Classes', () => {
  test('Message provides clean interface for metadata', () => {
    const wrapper = new Message();
    
    const meta = new Meta();
    meta.owner = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
    wrapper.metadata = meta;
    
    expect(wrapper.metadata?.owner).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
  });

  test('Message can deserialize binary examples', () => {
    const binPath = path.join(__dirname, '../examples/v1/urban.bin');
    const binData = fs.readFileSync(binPath);
    
    const wrapper = Message.deserializeBinary(binData);
    
    expect(wrapper.metadata?.owner).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
    expect(wrapper.hasUrban()).toBe(true);
    expect(wrapper.hasInsight()).toBe(false);
  });

  test('SignedEnvelope provides clean interface', () => {
    const wrapper = new SignedEnvelope();
    
    wrapper.sensorId = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
    wrapper.timestamp = '2024-08-06T12:34:56.789Z';
    wrapper.nonce = 'VVDkAOKbQdSnFkRmVUQAAA==';
    wrapper.signature = 'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==';
    
    expect(wrapper.sensorId).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
    expect(wrapper.timestamp).toBe('2024-08-06T12:34:56.789Z');
    expect(wrapper.timestampMs).toBe(1722947696789);
    expect(wrapper.nonce).toBe('VVDkAOKbQdSnFkRmVUQAAA==');
    expect(wrapper.signature).toBe('c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==');
  });

  test('SignedEnvelope can deserialize and provide clean interface', () => {
    const binPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const binData = fs.readFileSync(binPath);
    
    const wrapper = SignedEnvelope.deserializeBinary(binData);
    
    expect(wrapper.sensorId).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
    expect(wrapper.timestamp).toBe('2024-08-06T12:34:56.789Z');
    expect(wrapper.nonce).toBe('VVDkAOKbQdSnFkRmVUQAAA==');
    
    // Can decode inner message
    const message = wrapper.getDecodedMessage();
    expect(message.metadata?.owner).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
    expect(message.hasUrban()).toBe(true);
  });

  test('SignedEnvelope toJSON matches example JSON', () => {
    const binPath = path.join(__dirname, '../examples/v1/envelope-urban.bin');
    const binData = fs.readFileSync(binPath);
    
    const jsonPath = path.join(__dirname, '../examples/v1/envelope-urban.json');
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    
    const wrapper = SignedEnvelope.deserializeBinary(binData);
    const json = wrapper.toJSON();
    
    expect(json.sensor_id).toBe(jsonData.sensor_id);
    expect(json.timestamp).toBe(jsonData.timestamp);
    expect(json.nonce).toBe(jsonData.nonce);
    expect(json.signature).toBe(jsonData.signature);
    expect(json.message).toBe(jsonData.message);
  });

  test('SignedEnvelope fromJSON creates correct envelope', () => {
    const jsonPath = path.join(__dirname, '../examples/v1/envelope-urban.json');
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    
    const wrapper = SignedEnvelope.fromJSON(jsonData);
    
    expect(wrapper.sensorId).toBe(jsonData.sensor_id);
    expect(wrapper.timestamp).toBe(jsonData.timestamp);
    expect(wrapper.nonce).toBe(jsonData.nonce);
    expect(wrapper.signature).toBe(jsonData.signature);
    expect(wrapper.message).toBe(jsonData.message);
  });

  test('SignedEnvelope round-trip binary serialization', () => {
    const wrapper = new SignedEnvelope();
    
    wrapper.sensorId = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
    wrapper.timestamp = '2024-08-06T12:34:56.789Z';
    wrapper.nonce = 'VVDkAOKbQdSnFkRmVUQAAA==';
    wrapper.signature = 'c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==';
    wrapper.message = 'dGVzdG1lc3NhZ2U=';
    
    const binary = wrapper.serializeBinary();
    const wrapper2 = SignedEnvelope.deserializeBinary(binary);
    
    expect(wrapper2.sensorId).toBe(wrapper.sensorId);
    expect(wrapper2.timestamp).toBe(wrapper.timestamp);
    expect(wrapper2.nonce).toBe(wrapper.nonce);
    expect(wrapper2.signature).toBe(wrapper.signature);
    expect(wrapper2.message).toBe(wrapper.message);
  });

  test('Location provides clean interface', () => {
    const wrapper = new Location();
    
    wrapper.lat = 55.75;
    wrapper.lon = 37.62;
    wrapper.heightM = 156;
    
    expect(wrapper.lat).toBe(55.75);
    expect(wrapper.lon).toBe(37.62);
    expect(wrapper.heightM).toBe(156);
    
    const json = wrapper.toJSON();
    expect(json).toEqual({ lat: 55.75, lon: 37.62, height_m: 156 });
  });

  test('Location fromJSON creates correct location', () => {
    const json = { lat: 51.5074, lon: -0.1278, height_m: 11 };
    const wrapper = Location.fromJSON(json);
    
    expect(wrapper.lat).toBe(51.5074);
    expect(wrapper.lon).toBe(-0.1278);
    expect(wrapper.heightM).toBe(11);
  });

  test('EncryptedData provides clean interface', () => {
    const wrapper = new EncryptedData();
    
    wrapper.version = 1;
    wrapper.algorithm = 'xchacha20';
    wrapper.from = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
    wrapper.nonce = 'c29tZXJhbmRvbW5vbmNlMTIzNDU2Nzg5MA==';
    wrapper.ciphertext = 'ZW5jcnlwdGVkZGF0YQ==';
    
    expect(wrapper.version).toBe(1);
    expect(wrapper.algorithm).toBe('xchacha20');
    expect(wrapper.from).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
    expect(wrapper.nonce).toBe('c29tZXJhbmRvbW5vbmNlMTIzNDU2Nzg5MA==');
    expect(wrapper.ciphertext).toBe('ZW5jcnlwdGVkZGF0YQ==');
  });

  test('EncryptedData toJSON and fromJSON', () => {
    const json = {
      version: 1,
      algorithm: 'aesgcm256',
      from: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
      nonce: 'bm9uY2U=',
      ciphertext: 'Y2lwaGVydGV4dA=='
    };
    
    const wrapper = EncryptedData.fromJSON(json);
    const roundTrip = wrapper.toJSON();
    
    expect(roundTrip).toEqual(json);
  });

  test('Meta provides clean interface', () => {
    const wrapper = new Meta();
    wrapper.owner = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';
    
    expect(wrapper.owner).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
    
    const json = wrapper.toJSON();
    expect(json.owner).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
  });

  test('Meta fromJSON creates correct metadata', () => {
    const json = { owner: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ' };
    const wrapper = Meta.fromJSON(json);
    
    expect(wrapper.owner).toBe('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ');
  });
});
