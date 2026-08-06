import * as fs from 'fs';
import * as path from 'path';
import {
  Message,
  Meta,
  UrbanPayload,
  Urban,
  InsightPayload,
  Insight,
  UrbanProtected,
  InsightProtected,
  EncryptedData,
  Location,
  SignedEnvelope
} from '../../src/index';

// Helper to convert base64 to bytes
function base64ToBytes(base64: string): Uint8Array {
  return Buffer.from(base64, 'base64');
}

// Helper to convert SS58 address to bytes (simplified, real impl would use actual SS58 decoding)
function ss58ToBytes(address: string): Uint8Array {
  // For demo purposes, we'll create a 32-byte hash
  // In production, use proper SS58 decoding library
  const hash = Buffer.alloc(32);
  Buffer.from(address).copy(hash);
  return hash;
}

// Generate urban.bin - simple public message
function generateUrbanBin() {
  const msg = new Message();
  
  const meta = new Meta();
  meta.setOwner(ss58ToBytes('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'));
  msg.setMetadata(meta);
  
  const urbanPayload = new UrbanPayload();
  urbanPayload.addPublic(new Urban().setPm10UgM3(12.5));
  urbanPayload.addPublic(new Urban().setPm25UgM3(8.1));
  urbanPayload.addPublic(new Urban().setTemperatureC(21.4));
  urbanPayload.addPublic(new Urban().setHumidityPct(53.2));
  
  const location = new Urban();
  const loc = new Location();
  loc.setLat(51.5074);
  loc.setLon(-0.1278);
  loc.setHeightM(11);
  location.setLocation(loc);
  urbanPayload.addPublic(location);
  
  msg.setUrban(urbanPayload);
  
  const bytes = msg.serializeBinary();
  fs.writeFileSync(path.join(__dirname, 'urban.bin'), bytes);
  console.log(`Generated urban.bin (${bytes.length} bytes)`);
}

// Generate insight.bin - simple public message
function generateInsightBin() {
  const msg = new Message();
  
  const meta = new Meta();
  meta.setOwner(ss58ToBytes('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'));
  msg.setMetadata(meta);
  
  const insightPayload = new InsightPayload();
  insightPayload.addPublic(new Insight().setTemperatureC(22.1));
  insightPayload.addPublic(new Insight().setHumidityPct(47.0));
  insightPayload.addPublic(new Insight().setPressurePa(101325));
  insightPayload.addPublic(new Insight().setCo2Ppm(850));
  
  msg.setInsight(insightPayload);
  
  const bytes = msg.serializeBinary();
  fs.writeFileSync(path.join(__dirname, 'insight.bin'), bytes);
  console.log(`Generated insight.bin (${bytes.length} bytes)`);
}

// Generate urban-encrypted.bin - message with protected section
function generateUrbanEncryptedBin() {
  const msg = new Message();
  
  const meta = new Meta();
  meta.setOwner(ss58ToBytes('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'));
  msg.setMetadata(meta);
  
  const urbanPayload = new UrbanPayload();
  
  // Public data
  urbanPayload.addPublic(new Urban().setTemperatureC(21.4));
  urbanPayload.addPublic(new Urban().setPm25UgM3(8.1));
  
  // Protected data (simulated encryption)
  const protected1 = new UrbanProtected();
  protected1.addProtected(new Urban().setNoiseMaxDb(85.2));
  protected1.addProtected(new Urban().setNoiseAvgDb(68.5));
  
  const encrypted = new EncryptedData();
  encrypted.setVersion(1);
  encrypted.setAlgorithm('xchacha20');
  encrypted.setFrom(ss58ToBytes('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'));
  encrypted.setNonce(Buffer.from('somerandomnonce1234567890', 'utf-8'));
  encrypted.setCiphertext(protected1.serializeBinary()); // In reality, encrypted
  
  urbanPayload.addProtected(encrypted);
  msg.setUrban(urbanPayload);
  
  const bytes = msg.serializeBinary();
  fs.writeFileSync(path.join(__dirname, 'urban-encrypted.bin'), bytes);
  console.log(`Generated urban-encrypted.bin (${bytes.length} bytes)`);
}

// Generate envelope-urban.bin - signed envelope
function generateEnvelopeUrbanBin() {
  // First create the message
  const msg = new Message();
  
  const meta = new Meta();
  meta.setOwner(ss58ToBytes('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'));
  msg.setMetadata(meta);
  
  const urbanPayload = new UrbanPayload();
  urbanPayload.addPublic(new Urban().setTemperatureC(21.4));
  urbanPayload.addPublic(new Urban().setPm25UgM3(12.5));
  
  msg.setUrban(urbanPayload);
  const messageBytes = msg.serializeBinary();
  
  // Wrap in envelope
  const envelope = new SignedEnvelope();
  envelope.setSensorId(ss58ToBytes('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'));
  envelope.setTimestamp(1722951896789); // 2024-08-06T12:34:56.789Z
  envelope.setNonce(Buffer.from('VVDkAOKbQdSnFkRmVUQAAA==', 'base64'));
  envelope.setSignature(Buffer.from('c29tZWJhc2U2NGVuY29kZWRzaWduYXR1cmVieXRlczY0Ynl0ZXNsb25nZm9yZWQyNTUxOXNpZ25hdHVyZQ==', 'base64'));
  envelope.setMessage(messageBytes);
  
  const bytes = envelope.serializeBinary();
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
