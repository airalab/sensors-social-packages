import {
  pb,
  Urban,
  UrbanPayload,
  UrbanProtected
} from '../src/index';

describe('Encryption and Protected Sections', () => {
  test('Create message with protected section', () => {
    const msg = new pb.Message();
    
    // Set metadata
    const meta = new pb.Meta();
    const ownerBytes = Buffer.from('test_owner_address_32_bytes_long!');
    meta.setOwner(ownerBytes);
    msg.setMetadata(meta);
    
    const urbanPayload = new UrbanPayload();
    
    // Public measurements
    const publicTemp = new Urban();
    publicTemp.setTemperatureC(21.4);
    urbanPayload.addPublic(publicTemp);
    
    // Protected section
    const protected1 = new UrbanProtected();
    const privateNoise = new Urban();
    privateNoise.setNoiseMaxDb(85.2);
    protected1.addProtected(privateNoise);
    
    // Simulate encryption (in real usage, this would be actual encryption)
    const protectedBytes = protected1.serializeBinary();
    
    const encrypted = new pb.EncryptedData();
    encrypted.setVersion(1);
    encrypted.setAlgorithm('xchacha20');
    encrypted.setFrom(Buffer.from('sensor_pubkey_32_bytes_long_here'));
    encrypted.setNonce(Buffer.from('random_nonce_24_bytes_12'));
    encrypted.setCiphertext(protectedBytes); // In reality, this should be encrypted
    
    urbanPayload.addProtected(encrypted);
    msg.setUrban(urbanPayload);
    
    // Serialize
    const bytes = msg.serializeBinary();
    expect(bytes).toBeInstanceOf(Uint8Array);
    
    // Deserialize
    const decoded = pb.Message.deserializeBinary(bytes);
    const decodedUrban = decoded.getUrban();
    
    // Check public data
    const publicList = decodedUrban?.getPublicList() || [];
    expect(publicList.length).toBe(1);
    expect(publicList[0].getTemperatureC()).toBe(21.4);
    
    // Check protected data
    const protectedList = decodedUrban?.getProtectedList() || [];
    expect(protectedList.length).toBe(1);
    
    const encryptedData = protectedList[0];
    expect(encryptedData.getVersion()).toBe(1);
    expect(encryptedData.getAlgorithm()).toBe('xchacha20');
    
    // Simulate decryption
    const decryptedBytes = encryptedData.getCiphertext_asU8();
    const urbanProtected = UrbanProtected.deserializeBinary(decryptedBytes);
    const protectedMeasurements = urbanProtected.getProtectedList();
    
    expect(protectedMeasurements.length).toBe(1);
    expect(protectedMeasurements[0].getNoiseMaxDb()).toBe(85.2);
  });
  
  test('Create fully private message', () => {
    const msg = new pb.Message();
    
    const meta = new pb.Meta();
    meta.setOwner(Buffer.from('owner_32_bytes_long_address_here'));
    msg.setMetadata(meta);
    
    const urbanPayload = new UrbanPayload();
    
    // No public data
    
    // All data in protected section
    const protected1 = new UrbanProtected();
    protected1.addProtected(new Urban().setTemperatureC(21.4));
    protected1.addProtected(new Urban().setPm25UgM3(12.5));
    protected1.addProtected(new Urban().setNoiseMaxDb(65.0));
    
    const encrypted = new pb.EncryptedData();
    encrypted.setVersion(1);
    encrypted.setAlgorithm('xchacha20');
    encrypted.setFrom(Buffer.from('sensor_key_32_bytes_long_here!!!'));
    encrypted.setNonce(Buffer.from('nonce_24_bytes_long_here'));
    encrypted.setCiphertext(protected1.serializeBinary());
    
    urbanPayload.addProtected(encrypted);
    msg.setUrban(urbanPayload);
    
    // Serialize and deserialize
    const bytes = msg.serializeBinary();
    const decoded = pb.Message.deserializeBinary(bytes);
    const decodedUrban = decoded.getUrban();
    
    // No public data
    expect(decodedUrban?.getPublicList().length).toBe(0);
    
    // Has protected data
    expect(decodedUrban?.getProtectedList().length).toBe(1);
  });
  
  test('Create mixed message (public + multiple protected sections)', () => {
    const msg = new pb.Message();
    
    const meta = new pb.Meta();
    meta.setOwner(Buffer.from('owner_32_bytes_long_address_here'));
    msg.setMetadata(meta);
    
    const urbanPayload = new UrbanPayload();
    
    // Public data (approximate)
    urbanPayload.addPublic(new Urban().setTemperatureC(21.0));
    urbanPayload.addPublic(new Urban().setPm25UgM3(12.0));
    
    // Protected section 1: For city authority (noise + precise location)
    const protected1 = new UrbanProtected();
    protected1.addProtected(new Urban().setNoiseMaxDb(85.2));
    protected1.addProtected(new Urban().setNoiseAvgDb(68.5));
    
    const encrypted1 = new pb.EncryptedData();
    encrypted1.setVersion(1);
    encrypted1.setAlgorithm('xchacha20');
    encrypted1.setFrom(Buffer.from('sensor_key_32_bytes_long_here!!!'));
    encrypted1.setNonce(Buffer.from('nonce1_24_bytes_long_her'));
    encrypted1.setCiphertext(protected1.serializeBinary());
    urbanPayload.addProtected(encrypted1);
    
    // Protected section 2: For device owner (all sensors)
    const protected2 = new UrbanProtected();
    protected2.addProtected(new Urban().setTemperatureC(21.4));
    protected2.addProtected(new Urban().setPm25UgM3(12.5));
    protected2.addProtected(new Urban().setNoiseMaxDb(85.2));
    
    const encrypted2 = new pb.EncryptedData();
    encrypted2.setVersion(1);
    encrypted2.setAlgorithm('aesgcm256');
    encrypted2.setFrom(Buffer.from('sensor_key_32_bytes_long_here!!!'));
    encrypted2.setNonce(Buffer.from('nonce2_12byt'));
    encrypted2.setCiphertext(protected2.serializeBinary());
    urbanPayload.addProtected(encrypted2);
    
    msg.setUrban(urbanPayload);
    
    // Serialize and deserialize
    const bytes = msg.serializeBinary();
    const decoded = pb.Message.deserializeBinary(bytes);
    const decodedUrban = decoded.getUrban();
    
    // Check structure
    expect(decodedUrban?.getPublicList().length).toBe(2);
    expect(decodedUrban?.getProtectedList().length).toBe(2);
    
    // Verify different algorithms
    const protectedList = decodedUrban?.getProtectedList() || [];
    expect(protectedList[0].getAlgorithm()).toBe('xchacha20');
    expect(protectedList[1].getAlgorithm()).toBe('aesgcm256');
  });
});
