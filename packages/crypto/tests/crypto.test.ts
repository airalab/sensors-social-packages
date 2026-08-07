/**
 * Core cryptographic primitives test suite
 * Tests ED25519 ECDH key exchange
 */

import { deriveSharedSecretEd25519 } from '../src/kdf';
import { ED25519_ECDH_VECTORS, hexToBytes, bytesToHex } from './test-vectors';

describe('Core Cryptographic Primitives', () => {
  describe('ED25519 ECDH', () => {
    it('should derive correct shared secrets for all test vectors', () => {
      ED25519_ECDH_VECTORS.forEach(
        ([privateHex, publicHex, expectedSharedHex]) => {
          const privateKey = hexToBytes(privateHex);
          const publicKey = hexToBytes(publicHex);
          const expectedShared = hexToBytes(expectedSharedHex);

          const sharedSecret = deriveSharedSecretEd25519(privateKey, publicKey);

          expect(bytesToHex(sharedSecret)).toBe(expectedSharedHex);
          expect(sharedSecret).toEqual(expectedShared);
        }
      );
    });

    it('should be symmetric (Alice->Bob == Bob->Alice)', () => {
      // Vector #2 and #3 have same shared secret
      const [privA, pubB] = [
        ED25519_ECDH_VECTORS[1][0],
        ED25519_ECDH_VECTORS[1][1],
      ];
      const [privB, pubA] = [
        ED25519_ECDH_VECTORS[2][0],
        ED25519_ECDH_VECTORS[2][1],
      ];

      const sharedAB = deriveSharedSecretEd25519(
        hexToBytes(privA),
        hexToBytes(pubB)
      );
      const sharedBA = deriveSharedSecretEd25519(
        hexToBytes(privB),
        hexToBytes(pubA)
      );

      expect(bytesToHex(sharedAB)).toBe(bytesToHex(sharedBA));
      expect(bytesToHex(sharedAB)).toBe(ED25519_ECDH_VECTORS[1][2]);
    });
  });
});
