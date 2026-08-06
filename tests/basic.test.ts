import {
  create,
  toBinary,
  fromBinary,
  createMeta,
  getOwnerAddress,
  UrbanSchema,
  UrbanPayloadSchema,
  InsightSchema,
  InsightPayloadSchema,
  LocationSchema,
  MessageSchema,
} from '../src/index';

describe('Basic Message Creation', () => {
  test('Create simple urban message with public data', () => {
    const msg = create(MessageSchema, {
      metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
      payload: {
        case: 'urban',
        value: create(UrbanPayloadSchema, {
          public: [
            create(UrbanSchema, {
              sensor: { case: 'temperatureC', value: 21.4 },
            }),
            create(UrbanSchema, { sensor: { case: 'pm25UgM3', value: 12.5 } }),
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

    // Serialize
    const bytes = toBinary(MessageSchema, msg);
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBeGreaterThan(0);

    // Deserialize
    const decoded = fromBinary(MessageSchema, bytes);
    expect(decoded.metadata).toBeDefined();
    expect(getOwnerAddress(decoded.metadata!)).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );

    expect(decoded.payload.case).toBe('urban');
    if (decoded.payload.case === 'urban') {
      const publicList = decoded.payload.value.public;
      expect(publicList.length).toBe(3);

      // Check temperature
      expect(publicList[0].sensor.case).toBe('temperatureC');
      expect(
        publicList[0].sensor.case === 'temperatureC' &&
          publicList[0].sensor.value
      ).toBe(21.4);

      // Check PM2.5
      expect(publicList[1].sensor.case).toBe('pm25UgM3');
      expect(
        publicList[1].sensor.case === 'pm25UgM3' && publicList[1].sensor.value
      ).toBe(12.5);

      // Check location
      expect(publicList[2].sensor.case).toBe('location');
      if (publicList[2].sensor.case === 'location') {
        const loc = publicList[2].sensor.value;
        expect(loc.lat).toBe(51.5074);
        expect(loc.lon).toBe(-0.1278);
        expect(loc.heightM).toBe(11);
      }
    }
  });

  test('Create message with flexible API (SS58 strings)', () => {
    const msg = create(MessageSchema, {
      metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
    });

    // Verify owner is properly stored and retrieved
    expect(getOwnerAddress(msg.metadata!)).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );

    // Serialize and deserialize
    const bytes = toBinary(MessageSchema, msg);
    const decoded = fromBinary(MessageSchema, bytes);

    // Should retrieve the same SS58 address
    expect(getOwnerAddress(decoded.metadata!)).toBe(
      '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'
    );
  });

  test('Create simple insight message with public data', () => {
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
            create(InsightSchema, { sensor: { case: 'co2Ppm', value: 850 } }),
          ],
        }),
      },
    });

    // Serialize
    const bytes = toBinary(MessageSchema, msg);
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBeGreaterThan(0);

    // Deserialize
    const decoded = fromBinary(MessageSchema, bytes);
    expect(decoded.payload.case).toBe('insight');
    if (decoded.payload.case === 'insight') {
      const publicList = decoded.payload.value.public;
      expect(publicList.length).toBe(3);

      // Check measurements
      expect(publicList[0].sensor.case).toBe('temperatureC');
      expect(
        publicList[0].sensor.case === 'temperatureC' &&
          publicList[0].sensor.value
      ).toBe(22.1);
      expect(publicList[1].sensor.case).toBe('humidityPct');
      expect(
        publicList[1].sensor.case === 'humidityPct' &&
          publicList[1].sensor.value
      ).toBe(47.0);
      expect(publicList[2].sensor.case).toBe('co2Ppm');
      expect(
        publicList[2].sensor.case === 'co2Ppm' && publicList[2].sensor.value
      ).toBe(850);
    }
  });

  test('Each Urban message contains one sensor reading (oneof)', () => {
    const temp = create(UrbanSchema, {
      sensor: { case: 'temperatureC', value: 21.4 },
    });

    // oneof means only one field is set
    expect(temp.sensor.case).toBe('temperatureC');
    expect(temp.sensor.case === 'temperatureC' && temp.sensor.value).toBe(21.4);

    const pm25 = create(UrbanSchema, {
      sensor: { case: 'pm25UgM3', value: 12.5 },
    });

    expect(pm25.sensor.case).toBe('pm25UgM3');
    expect(pm25.sensor.case === 'pm25UgM3' && pm25.sensor.value).toBe(12.5);
  });
});
