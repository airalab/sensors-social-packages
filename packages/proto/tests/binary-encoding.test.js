'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
const protobuf_1 = require('@bufbuild/protobuf');
const common_pb_1 = require('../src/gen/common_pb');
const urban_pb_1 = require('../src/gen/urban_pb');
const insight_pb_1 = require('../src/gen/insight_pb');
const message_pb_1 = require('../src/gen/message_pb');
const envelope_pb_1 = require('../src/gen/envelope_pb');
describe('Binary Message Encoding/Decoding', () => {
  describe('Meta', () => {
    it('should encode and decode Meta message', () => {
      const original = (0, protobuf_1.create)(common_pb_1.MetaSchema, {
        owner: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]),
      });
      const binary = (0, protobuf_1.toBinary)(common_pb_1.MetaSchema, original);
      const decoded = (0, protobuf_1.fromBinary)(
        common_pb_1.MetaSchema,
        binary
      );
      expect(decoded.owner).toEqual(original.owner);
    });
    it('should handle empty owner', () => {
      const original = (0, protobuf_1.create)(common_pb_1.MetaSchema, {
        owner: new Uint8Array(0),
      });
      const binary = (0, protobuf_1.toBinary)(common_pb_1.MetaSchema, original);
      const decoded = (0, protobuf_1.fromBinary)(
        common_pb_1.MetaSchema,
        binary
      );
      expect(decoded.owner).toEqual(original.owner);
    });
  });
  describe('Location', () => {
    it('should encode and decode Location message', () => {
      const original = (0, protobuf_1.create)(common_pb_1.LocationSchema, {
        lat: 55.7558,
        lon: 37.6173,
        heightM: 156.0,
      });
      const binary = (0, protobuf_1.toBinary)(
        common_pb_1.LocationSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        common_pb_1.LocationSchema,
        binary
      );
      expect(decoded.lat).toBe(original.lat);
      expect(decoded.lon).toBe(original.lon);
      expect(decoded.heightM).toBe(original.heightM);
    });
    it('should handle zero height', () => {
      const original = (0, protobuf_1.create)(common_pb_1.LocationSchema, {
        lat: 0.0,
        lon: 0.0,
        heightM: 0.0,
      });
      const binary = (0, protobuf_1.toBinary)(
        common_pb_1.LocationSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        common_pb_1.LocationSchema,
        binary
      );
      expect(decoded.lat).toBe(0);
      expect(decoded.lon).toBe(0);
      expect(decoded.heightM).toBe(0);
    });
    it('should handle negative coordinates', () => {
      const original = (0, protobuf_1.create)(common_pb_1.LocationSchema, {
        lat: -33.8688,
        lon: 151.2093,
        heightM: 10.5,
      });
      const binary = (0, protobuf_1.toBinary)(
        common_pb_1.LocationSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        common_pb_1.LocationSchema,
        binary
      );
      expect(decoded.lat).toBe(original.lat);
      expect(decoded.lon).toBe(original.lon);
      expect(decoded.heightM).toBe(original.heightM);
    });
  });
  describe('EncryptedData', () => {
    it('should encode and decode EncryptedData message', () => {
      const original = (0, protobuf_1.create)(common_pb_1.EncryptedDataSchema, {
        version: 1,
        algorithm: 'xchacha20',
        from: new Uint8Array(32).fill(1),
        nonce: new Uint8Array(24).fill(2),
        ciphertext: new Uint8Array(64).fill(3),
      });
      const binary = (0, protobuf_1.toBinary)(
        common_pb_1.EncryptedDataSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        common_pb_1.EncryptedDataSchema,
        binary
      );
      expect(decoded.version).toBe(original.version);
      expect(decoded.algorithm).toBe(original.algorithm);
      expect(decoded.from).toEqual(original.from);
      expect(decoded.nonce).toEqual(original.nonce);
      expect(decoded.ciphertext).toEqual(original.ciphertext);
    });
    it('should handle different algorithms', () => {
      const algorithms = ['xchacha20', 'aesgcm256', 'chacha20'];
      algorithms.forEach((algo) => {
        const original = (0, protobuf_1.create)(
          common_pb_1.EncryptedDataSchema,
          {
            version: 1,
            algorithm: algo,
            from: new Uint8Array(32),
            nonce: new Uint8Array(algo === 'xchacha20' ? 24 : 12),
            ciphertext: new Uint8Array(48),
          }
        );
        const binary = (0, protobuf_1.toBinary)(
          common_pb_1.EncryptedDataSchema,
          original
        );
        const decoded = (0, protobuf_1.fromBinary)(
          common_pb_1.EncryptedDataSchema,
          binary
        );
        expect(decoded.algorithm).toBe(algo);
        expect(decoded.nonce.length).toBe(original.nonce.length);
      });
    });
  });
  describe('Urban', () => {
    it('should encode and decode Urban message with temperature', () => {
      const original = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: {
          case: 'temperatureC',
          value: 25.5,
        },
      });
      const binary = (0, protobuf_1.toBinary)(urban_pb_1.UrbanSchema, original);
      const decoded = (0, protobuf_1.fromBinary)(
        urban_pb_1.UrbanSchema,
        binary
      );
      expect(decoded.sensor.case).toBe('temperatureC');
      if (decoded.sensor.case === 'temperatureC') {
        expect(decoded.sensor.value).toBe(25.5);
      }
    });
    it('should encode and decode Urban message with PM2.5', () => {
      const original = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: {
          case: 'pm25UgM3',
          value: 42.3,
        },
      });
      const binary = (0, protobuf_1.toBinary)(urban_pb_1.UrbanSchema, original);
      const decoded = (0, protobuf_1.fromBinary)(
        urban_pb_1.UrbanSchema,
        binary
      );
      expect(decoded.sensor.case).toBe('pm25UgM3');
      if (decoded.sensor.case === 'pm25UgM3') {
        expect(decoded.sensor.value).toBe(42.3);
      }
    });
    it('should encode and decode Urban message with location', () => {
      const location = (0, protobuf_1.create)(common_pb_1.LocationSchema, {
        lat: 55.7558,
        lon: 37.6173,
        heightM: 156.0,
      });
      const original = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: {
          case: 'location',
          value: location,
        },
      });
      const binary = (0, protobuf_1.toBinary)(urban_pb_1.UrbanSchema, original);
      const decoded = (0, protobuf_1.fromBinary)(
        urban_pb_1.UrbanSchema,
        binary
      );
      expect(decoded.sensor.case).toBe('location');
      if (decoded.sensor.case === 'location') {
        expect(decoded.sensor.value.lat).toBe(55.7558);
        expect(decoded.sensor.value.lon).toBe(37.6173);
        expect(decoded.sensor.value.heightM).toBe(156.0);
      }
    });
    it('should encode and decode Urban message with noise levels', () => {
      const original = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: {
          case: 'noiseMaxDb',
          value: 85.5,
        },
      });
      const binary = (0, protobuf_1.toBinary)(urban_pb_1.UrbanSchema, original);
      const decoded = (0, protobuf_1.fromBinary)(
        urban_pb_1.UrbanSchema,
        binary
      );
      expect(decoded.sensor.case).toBe('noiseMaxDb');
      if (decoded.sensor.case === 'noiseMaxDb') {
        expect(decoded.sensor.value).toBe(85.5);
      }
    });
  });
  describe('UrbanPayload', () => {
    it('should encode and decode UrbanPayload with public sensors', () => {
      const sensor1 = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: { case: 'temperatureC', value: 25.5 },
      });
      const sensor2 = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: { case: 'humidityPct', value: 60.0 },
      });
      const original = (0, protobuf_1.create)(urban_pb_1.UrbanPayloadSchema, {
        public: [sensor1, sensor2],
      });
      const binary = (0, protobuf_1.toBinary)(
        urban_pb_1.UrbanPayloadSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        urban_pb_1.UrbanPayloadSchema,
        binary
      );
      expect(decoded.public.length).toBe(2);
      expect(decoded.public[0].sensor.case).toBe('temperatureC');
      expect(decoded.public[1].sensor.case).toBe('humidityPct');
    });
    it('should encode and decode UrbanPayload with protected data', () => {
      const encrypted = (0, protobuf_1.create)(
        common_pb_1.EncryptedDataSchema,
        {
          version: 1,
          algorithm: 'xchacha20',
          from: new Uint8Array(32).fill(1),
          nonce: new Uint8Array(24).fill(2),
          ciphertext: new Uint8Array(64).fill(3),
        }
      );
      const original = (0, protobuf_1.create)(urban_pb_1.UrbanPayloadSchema, {
        protected: [encrypted],
      });
      const binary = (0, protobuf_1.toBinary)(
        urban_pb_1.UrbanPayloadSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        urban_pb_1.UrbanPayloadSchema,
        binary
      );
      expect(decoded.protected.length).toBe(1);
      expect(decoded.protected[0].algorithm).toBe('xchacha20');
    });
    it('should encode and decode UrbanPayload with both public and protected', () => {
      const sensor = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: { case: 'temperatureC', value: 22.0 },
      });
      const encrypted = (0, protobuf_1.create)(
        common_pb_1.EncryptedDataSchema,
        {
          version: 1,
          algorithm: 'aesgcm256',
          from: new Uint8Array(32),
          nonce: new Uint8Array(12),
          ciphertext: new Uint8Array(32),
        }
      );
      const original = (0, protobuf_1.create)(urban_pb_1.UrbanPayloadSchema, {
        public: [sensor],
        protected: [encrypted],
      });
      const binary = (0, protobuf_1.toBinary)(
        urban_pb_1.UrbanPayloadSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        urban_pb_1.UrbanPayloadSchema,
        binary
      );
      expect(decoded.public.length).toBe(1);
      expect(decoded.protected.length).toBe(1);
    });
  });
  describe('Insight', () => {
    it('should encode and decode Insight message with temperature', () => {
      const original = (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
        sensor: {
          case: 'temperatureC',
          value: 22.5,
        },
      });
      const binary = (0, protobuf_1.toBinary)(
        insight_pb_1.InsightSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        insight_pb_1.InsightSchema,
        binary
      );
      expect(decoded.sensor.case).toBe('temperatureC');
      if (decoded.sensor.case === 'temperatureC') {
        expect(decoded.sensor.value).toBe(22.5);
      }
    });
    it('should encode and decode Insight message with CO2', () => {
      const original = (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
        sensor: {
          case: 'co2Ppm',
          value: 850.0,
        },
      });
      const binary = (0, protobuf_1.toBinary)(
        insight_pb_1.InsightSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        insight_pb_1.InsightSchema,
        binary
      );
      expect(decoded.sensor.case).toBe('co2Ppm');
      if (decoded.sensor.case === 'co2Ppm') {
        expect(decoded.sensor.value).toBe(850.0);
      }
    });
    it('should encode and decode Insight message with pressure', () => {
      const original = (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
        sensor: {
          case: 'pressurePa',
          value: 101325.0,
        },
      });
      const binary = (0, protobuf_1.toBinary)(
        insight_pb_1.InsightSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        insight_pb_1.InsightSchema,
        binary
      );
      expect(decoded.sensor.case).toBe('pressurePa');
      if (decoded.sensor.case === 'pressurePa') {
        expect(decoded.sensor.value).toBe(101325.0);
      }
    });
  });
  describe('InsightPayload', () => {
    it('should encode and decode InsightPayload with multiple sensors', () => {
      const sensor1 = (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
        sensor: { case: 'temperatureC', value: 21.0 },
      });
      const sensor2 = (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
        sensor: { case: 'co2Ppm', value: 650.0 },
      });
      const sensor3 = (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
        sensor: { case: 'humidityPct', value: 45.0 },
      });
      const original = (0, protobuf_1.create)(
        insight_pb_1.InsightPayloadSchema,
        {
          public: [sensor1, sensor2, sensor3],
        }
      );
      const binary = (0, protobuf_1.toBinary)(
        insight_pb_1.InsightPayloadSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        insight_pb_1.InsightPayloadSchema,
        binary
      );
      expect(decoded.public.length).toBe(3);
      expect(decoded.public[0].sensor.case).toBe('temperatureC');
      expect(decoded.public[1].sensor.case).toBe('co2Ppm');
      expect(decoded.public[2].sensor.case).toBe('humidityPct');
    });
  });
  describe('Message', () => {
    it('should encode and decode Message with Urban payload', () => {
      const meta = (0, protobuf_1.create)(common_pb_1.MetaSchema, {
        owner: new Uint8Array([1, 2, 3, 4]),
      });
      const sensor = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: { case: 'temperatureC', value: 25.5 },
      });
      const payload = (0, protobuf_1.create)(urban_pb_1.UrbanPayloadSchema, {
        public: [sensor],
      });
      const original = (0, protobuf_1.create)(message_pb_1.MessageSchema, {
        metadata: meta,
        payload: {
          case: 'urban',
          value: payload,
        },
      });
      const binary = (0, protobuf_1.toBinary)(
        message_pb_1.MessageSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        message_pb_1.MessageSchema,
        binary
      );
      expect(decoded.metadata?.owner).toEqual(meta.owner);
      expect(decoded.payload.case).toBe('urban');
      if (decoded.payload.case === 'urban') {
        expect(decoded.payload.value.public.length).toBe(1);
      }
    });
    it('should encode and decode Message with Insight payload', () => {
      const meta = (0, protobuf_1.create)(common_pb_1.MetaSchema, {
        owner: new Uint8Array([5, 6, 7, 8]),
      });
      const sensor = (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
        sensor: { case: 'co2Ppm', value: 750.0 },
      });
      const payload = (0, protobuf_1.create)(
        insight_pb_1.InsightPayloadSchema,
        {
          public: [sensor],
        }
      );
      const original = (0, protobuf_1.create)(message_pb_1.MessageSchema, {
        metadata: meta,
        payload: {
          case: 'insight',
          value: payload,
        },
      });
      const binary = (0, protobuf_1.toBinary)(
        message_pb_1.MessageSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        message_pb_1.MessageSchema,
        binary
      );
      expect(decoded.metadata?.owner).toEqual(meta.owner);
      expect(decoded.payload.case).toBe('insight');
      if (decoded.payload.case === 'insight') {
        expect(decoded.payload.value.public.length).toBe(1);
      }
    });
    it('should encode and decode complex Message', () => {
      const meta = (0, protobuf_1.create)(common_pb_1.MetaSchema, {
        owner: new Uint8Array(32).fill(255),
      });
      const location = (0, protobuf_1.create)(common_pb_1.LocationSchema, {
        lat: 40.7128,
        lon: -74.006,
        heightM: 10.0,
      });
      const sensor1 = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: { case: 'pm25UgM3', value: 15.5 },
      });
      const sensor2 = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: { case: 'temperatureC', value: 18.5 },
      });
      const sensor3 = (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
        sensor: { case: 'location', value: location },
      });
      const encrypted = (0, protobuf_1.create)(
        common_pb_1.EncryptedDataSchema,
        {
          version: 1,
          algorithm: 'chacha20',
          from: new Uint8Array(32).fill(10),
          nonce: new Uint8Array(12).fill(20),
          ciphertext: new Uint8Array(80).fill(30),
        }
      );
      const payload = (0, protobuf_1.create)(urban_pb_1.UrbanPayloadSchema, {
        public: [sensor1, sensor2, sensor3],
        protected: [encrypted],
      });
      const original = (0, protobuf_1.create)(message_pb_1.MessageSchema, {
        metadata: meta,
        payload: {
          case: 'urban',
          value: payload,
        },
      });
      const binary = (0, protobuf_1.toBinary)(
        message_pb_1.MessageSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        message_pb_1.MessageSchema,
        binary
      );
      expect(decoded.metadata?.owner).toEqual(meta.owner);
      expect(decoded.payload.case).toBe('urban');
      if (decoded.payload.case === 'urban') {
        expect(decoded.payload.value.public.length).toBe(3);
        expect(decoded.payload.value.protected.length).toBe(1);
      }
    });
  });
  describe('SignedEnvelope', () => {
    it('should encode and decode SignedEnvelope', () => {
      const innerMessage = (0, protobuf_1.create)(message_pb_1.MessageSchema, {
        metadata: (0, protobuf_1.create)(common_pb_1.MetaSchema, {
          owner: new Uint8Array([1, 2, 3, 4]),
        }),
        payload: {
          case: 'urban',
          value: (0, protobuf_1.create)(urban_pb_1.UrbanPayloadSchema, {
            public: [
              (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
                sensor: { case: 'temperatureC', value: 22.0 },
              }),
            ],
          }),
        },
      });
      const messageBinary = (0, protobuf_1.toBinary)(
        message_pb_1.MessageSchema,
        innerMessage
      );
      const original = (0, protobuf_1.create)(
        envelope_pb_1.SignedEnvelopeSchema,
        {
          sensorId: new Uint8Array(32).fill(1),
          timestamp: BigInt(1691234567890),
          nonce: new Uint8Array(16).fill(2),
          signature: new Uint8Array(64).fill(3),
          message: messageBinary,
        }
      );
      const binary = (0, protobuf_1.toBinary)(
        envelope_pb_1.SignedEnvelopeSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        envelope_pb_1.SignedEnvelopeSchema,
        binary
      );
      expect(decoded.sensorId).toEqual(original.sensorId);
      expect(decoded.timestamp).toBe(original.timestamp);
      expect(decoded.nonce).toEqual(original.nonce);
      expect(decoded.signature).toEqual(original.signature);
      expect(decoded.message).toEqual(original.message);
      const decodedInner = (0, protobuf_1.fromBinary)(
        message_pb_1.MessageSchema,
        decoded.message
      );
      expect(decodedInner.payload.case).toBe('urban');
    });
    it('should handle large timestamps', () => {
      const original = (0, protobuf_1.create)(
        envelope_pb_1.SignedEnvelopeSchema,
        {
          sensorId: new Uint8Array(32),
          timestamp: BigInt('9999999999999'),
          nonce: new Uint8Array(16),
          signature: new Uint8Array(64),
          message: new Uint8Array(10),
        }
      );
      const binary = (0, protobuf_1.toBinary)(
        envelope_pb_1.SignedEnvelopeSchema,
        original
      );
      const decoded = (0, protobuf_1.fromBinary)(
        envelope_pb_1.SignedEnvelopeSchema,
        binary
      );
      expect(decoded.timestamp).toBe(BigInt('9999999999999'));
    });
  });
  describe('Binary Efficiency', () => {
    it('should produce compact binary encoding', () => {
      const message = (0, protobuf_1.create)(message_pb_1.MessageSchema, {
        metadata: (0, protobuf_1.create)(common_pb_1.MetaSchema, {
          owner: new Uint8Array(32),
        }),
        payload: {
          case: 'urban',
          value: (0, protobuf_1.create)(urban_pb_1.UrbanPayloadSchema, {
            public: [
              (0, protobuf_1.create)(urban_pb_1.UrbanSchema, {
                sensor: { case: 'temperatureC', value: 22.5 },
              }),
            ],
          }),
        },
      });
      const binary = (0, protobuf_1.toBinary)(
        message_pb_1.MessageSchema,
        message
      );
      expect(binary.length).toBeLessThan(100);
    });
    it('should maintain data integrity through multiple encode/decode cycles', () => {
      const original = (0, protobuf_1.create)(message_pb_1.MessageSchema, {
        metadata: (0, protobuf_1.create)(common_pb_1.MetaSchema, {
          owner: new Uint8Array([1, 2, 3, 4, 5]),
        }),
        payload: {
          case: 'insight',
          value: (0, protobuf_1.create)(insight_pb_1.InsightPayloadSchema, {
            public: [
              (0, protobuf_1.create)(insight_pb_1.InsightSchema, {
                sensor: { case: 'co2Ppm', value: 456.789 },
              }),
            ],
          }),
        },
      });
      let binary = (0, protobuf_1.toBinary)(
        message_pb_1.MessageSchema,
        original
      );
      for (let i = 0; i < 5; i++) {
        const decoded = (0, protobuf_1.fromBinary)(
          message_pb_1.MessageSchema,
          binary
        );
        binary = (0, protobuf_1.toBinary)(message_pb_1.MessageSchema, decoded);
      }
      const final = (0, protobuf_1.fromBinary)(
        message_pb_1.MessageSchema,
        binary
      );
      expect(final.metadata?.owner).toEqual(original.metadata?.owner);
      expect(final.payload.case).toBe('insight');
      if (final.payload.case === 'insight') {
        const sensor = final.payload.value.public[0];
        if (sensor.sensor.case === 'co2Ppm') {
          expect(sensor.sensor.value).toBeCloseTo(456.789);
        }
      }
    });
  });
});
//# sourceMappingURL=binary-encoding.test.js.map
