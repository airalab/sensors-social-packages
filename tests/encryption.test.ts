import { create, toBinary, fromBinary } from '@bufbuild/protobuf';
import {
  createMeta,
  createEncryptedData,
  UrbanSchema,
  UrbanPayloadSchema,
  UrbanProtectedSchema,
  MessageSchema,
} from '../src/index';

describe('Encryption and Protected Sections', () => {
  test('Create message with protected section', () => {
    const msg = create(MessageSchema, {
      metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
      payload: {
        case: 'urban',
        value: create(UrbanPayloadSchema, {
          public: [
            create(UrbanSchema, {
              sensor: { case: 'temperatureC', value: 21.4 },
            }),
          ],
          protected: [
            createEncryptedData({
              version: 1,
              algorithm: 'xchacha20',
              from: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
              nonce: 'cmFuZG9tX25vbmNlXzI0X2J5dGVzXzEy',
              ciphertext: toBinary(
                UrbanProtectedSchema,
                create(UrbanProtectedSchema, {
                  protected: [
                    create(UrbanSchema, {
                      sensor: { case: 'noiseMaxDb', value: 85.2 },
                    }),
                  ],
                })
              ),
            }),
          ],
        }),
      },
    });

    // Serialize
    const bytes = toBinary(MessageSchema, msg);
    expect(bytes).toBeInstanceOf(Uint8Array);

    // Deserialize
    const decoded = fromBinary(MessageSchema, bytes);

    // Check public data
    if (decoded.payload.case === 'urban') {
      const publicList = decoded.payload.value.public;
      expect(publicList.length).toBe(1);
      expect(publicList[0].sensor.case).toBe('temperatureC');

      // Check protected data
      const protectedList = decoded.payload.value.protected;
      expect(protectedList.length).toBe(1);

      const encryptedData = protectedList[0];
      expect(encryptedData.version).toBe(1);
      expect(encryptedData.algorithm).toBe('xchacha20');

      // Simulate decryption
      const urbanProtected = fromBinary(
        UrbanProtectedSchema,
        encryptedData.ciphertext
      );
      expect(urbanProtected.protected.length).toBe(1);
      expect(urbanProtected.protected[0].sensor.case).toBe('noiseMaxDb');
    }
  });

  test('Create fully private message', () => {
    const msg = create(MessageSchema, {
      metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
      payload: {
        case: 'urban',
        value: create(UrbanPayloadSchema, {
          public: [],
          protected: [
            createEncryptedData({
              version: 1,
              algorithm: 'xchacha20',
              from: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
              nonce: Buffer.from('nonce_24_bytes_long_here'),
              ciphertext: toBinary(
                UrbanProtectedSchema,
                create(UrbanProtectedSchema, {
                  protected: [
                    create(UrbanSchema, {
                      sensor: { case: 'temperatureC', value: 21.4 },
                    }),
                    create(UrbanSchema, {
                      sensor: { case: 'pm25UgM3', value: 12.5 },
                    }),
                    create(UrbanSchema, {
                      sensor: { case: 'noiseMaxDb', value: 65.0 },
                    }),
                  ],
                })
              ),
            }),
          ],
        }),
      },
    });

    // Serialize and deserialize
    const bytes = toBinary(MessageSchema, msg);
    const decoded = fromBinary(MessageSchema, bytes);

    if (decoded.payload.case === 'urban') {
      // No public data
      expect(decoded.payload.value.public.length).toBe(0);

      // Has protected data
      expect(decoded.payload.value.protected.length).toBe(1);
    }
  });

  test('Create mixed message (public + multiple protected sections)', () => {
    const msg = create(MessageSchema, {
      metadata: createMeta('4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'),
      payload: {
        case: 'urban',
        value: create(UrbanPayloadSchema, {
          public: [
            create(UrbanSchema, {
              sensor: { case: 'temperatureC', value: 21.0 },
            }),
            create(UrbanSchema, { sensor: { case: 'pm25UgM3', value: 12.0 } }),
          ],
          protected: [
            // Protected section 1: For city authority
            createEncryptedData({
              version: 1,
              algorithm: 'xchacha20',
              from: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
              nonce: Buffer.from('nonce1_24_bytes_long_her'),
              ciphertext: toBinary(
                UrbanProtectedSchema,
                create(UrbanProtectedSchema, {
                  protected: [
                    create(UrbanSchema, {
                      sensor: { case: 'noiseMaxDb', value: 85.2 },
                    }),
                    create(UrbanSchema, {
                      sensor: { case: 'noiseAvgDb', value: 68.5 },
                    }),
                  ],
                })
              ),
            }),
            // Protected section 2: For device owner
            createEncryptedData({
              version: 1,
              algorithm: 'aesgcm256',
              from: '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ',
              nonce: Buffer.from('nonce2_12byt'),
              ciphertext: toBinary(
                UrbanProtectedSchema,
                create(UrbanProtectedSchema, {
                  protected: [
                    create(UrbanSchema, {
                      sensor: { case: 'temperatureC', value: 21.4 },
                    }),
                    create(UrbanSchema, {
                      sensor: { case: 'pm25UgM3', value: 12.5 },
                    }),
                    create(UrbanSchema, {
                      sensor: { case: 'noiseMaxDb', value: 85.2 },
                    }),
                  ],
                })
              ),
            }),
          ],
        }),
      },
    });

    // Serialize and deserialize
    const bytes = toBinary(MessageSchema, msg);
    const decoded = fromBinary(MessageSchema, bytes);

    if (decoded.payload.case === 'urban') {
      // Check structure
      expect(decoded.payload.value.public.length).toBe(2);
      expect(decoded.payload.value.protected.length).toBe(2);

      // Verify different algorithms
      expect(decoded.payload.value.protected[0].algorithm).toBe('xchacha20');
      expect(decoded.payload.value.protected[1].algorithm).toBe('aesgcm256');
    }
  });
});
