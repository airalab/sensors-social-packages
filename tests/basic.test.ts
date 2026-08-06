import {
  Message,
  Meta,
  UrbanPayload,
  Urban,
  InsightPayload,
  Insight,
  Location
} from '../src/index';

describe('Basic Message Creation', () => {
  test('Create simple urban message with public data', () => {
    const msg = new Message();
    
    // Set metadata
    const meta = new Meta();
    const ownerBytes = Buffer.from('test_owner_address_32_bytes_long!');
    meta.setOwner(ownerBytes);
    msg.setMetadata(meta);
    
    // Create urban measurements
    const temp = new Urban();
    temp.setTemperatureC(21.4);
    
    const pm25 = new Urban();
    pm25.setPm25UgM3(12.5);
    
    const location = new Urban();
    const loc = new Location();
    loc.setLat(51.5074);
    loc.setLon(-0.1278);
    loc.setHeightM(11);
    location.setLocation(loc);
    
    // Add all measurements as public
    const urbanPayload = new UrbanPayload();
    urbanPayload.addPublic(temp);
    urbanPayload.addPublic(pm25);
    urbanPayload.addPublic(location);
    msg.setUrban(urbanPayload);
    
    // Serialize
    const bytes = msg.serializeBinary();
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBeGreaterThan(0);
    
    // Deserialize
    const decoded = Message.deserializeBinary(bytes);
    expect(decoded.getMetadata()?.getOwner_asU8()).toEqual(ownerBytes);
    
    const decodedUrban = decoded.getUrban();
    expect(decodedUrban).toBeDefined();
    
    const publicList = decodedUrban?.getPublicList() || [];
    expect(publicList.length).toBe(3);
    
    // Check temperature
    expect(publicList[0].getTemperatureC()).toBe(21.4);
    
    // Check PM2.5
    expect(publicList[1].getPm25UgM3()).toBe(12.5);
    
    // Check location
    const decodedLoc = publicList[2].getLocation();
    expect(decodedLoc?.getLat()).toBe(51.5074);
    expect(decodedLoc?.getLon()).toBe(-0.1278);
    expect(decodedLoc?.getHeightM()).toBe(11);
  });
  
  test('Create simple insight message with public data', () => {
    const msg = new Message();
    
    // Set metadata
    const meta = new Meta();
    const ownerBytes = Buffer.from('test_owner_address_32_bytes_long!');
    meta.setOwner(ownerBytes);
    msg.setMetadata(meta);
    
    // Create insight measurements
    const temp = new Insight();
    temp.setTemperatureC(22.1);
    
    const humidity = new Insight();
    humidity.setHumidityPct(47.0);
    
    const co2 = new Insight();
    co2.setCo2Ppm(850);
    
    // Add all measurements as public
    const insightPayload = new InsightPayload();
    insightPayload.addPublic(temp);
    insightPayload.addPublic(humidity);
    insightPayload.addPublic(co2);
    msg.setInsight(insightPayload);
    
    // Serialize
    const bytes = msg.serializeBinary();
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBeGreaterThan(0);
    
    // Deserialize
    const decoded = Message.deserializeBinary(bytes);
    const decodedInsight = decoded.getInsight();
    expect(decodedInsight).toBeDefined();
    
    const publicList = decodedInsight?.getPublicList() || [];
    expect(publicList.length).toBe(3);
    
    // Check measurements
    expect(publicList[0].getTemperatureC()).toBe(22.1);
    expect(publicList[1].getHumidityPct()).toBe(47.0);
    expect(publicList[2].getCo2Ppm()).toBe(850);
  });
  
  test('Each Urban message contains one sensor reading (oneof)', () => {
    const temp = new Urban();
    temp.setTemperatureC(21.4);
    
    // oneof means only one field is set
    expect(temp.getTemperatureC()).toBe(21.4);
    expect(temp.getPm25UgM3()).toBe(0); // default value for unset field
    expect(temp.getHumidityPct()).toBe(0);
    
    const pm25 = new Urban();
    pm25.setPm25UgM3(12.5);
    
    expect(pm25.getPm25UgM3()).toBe(12.5);
    expect(pm25.getTemperatureC()).toBe(0); // default value for unset field
  });
});
