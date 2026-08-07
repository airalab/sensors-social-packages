/**
 * Test vectors from Altruist firmware
 * Source: https://github.com/zirreal/altruist-firmware/blob/esp32-dev/libcps_TEST_VECTORS.md
 *
 * These vectors verify compatibility with the Robonomics libcps implementation
 */

/**
 * ED25519 ECDH test vectors
 * Format: [private_key, public_key, expected_shared_secret]
 */
export const ED25519_ECDH_VECTORS: [string, string, string][] = [
  [
    '0101010101010101010101010101010101010101010101010101010101010101',
    '8a88e3dd7409f195fd52db2d3cba5d72ca6709bf1d94121bf3748801b40f6f5c',
    '4150985bdebdc58f3e3c59cc2274570ea847a9812089b835593aeb0f1829d621',
  ],
  [
    '0101010101010101010101010101010101010101010101010101010101010101',
    '8139770ea87d175f56a35466c34c7ecccb8d8a91b4ee37a25df60f5b8fc9b394',
    '4181d7302557342bdb6d061c4b1eebea828ecb625c3368b7111680793307220b',
  ],
  [
    '0202020202020202020202020202020202020202020202020202020202020202',
    '8a88e3dd7409f195fd52db2d3cba5d72ca6709bf1d94121bf3748801b40f6f5c',
    '4181d7302557342bdb6d061c4b1eebea828ecb625c3368b7111680793307220b',
  ],
  [
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    'a2f96ca5200376b6756b152834971f271b078f74f15ec409e307c53d4e68f9c4',
    '190ae9b11a0d48ca394f52330f904f5ab91e25f995c3c5d40ed1ebfa671cdf64',
  ],
  [
    '1111111111111111111111111111111122222222222222222222222222222222',
    'e734ea6c2b6257de72355e472aa05a4c487e6b463c029ed306df2f01b5636b58',
    '190ae9b11a0d48ca394f52330f904f5ab91e25f995c3c5d40ed1ebfa671cdf64',
  ],
];

/**
 * HKDF test vectors for AES-256-GCM key derivation
 * Format: [shared_secret, expected_aes_key]
 * Uses: salt="robonomics-network", info="aes-256-gcm"
 */
export const HKDF_VECTORS: [string, string][] = [
  [
    '4150985bdebdc58f3e3c59cc2274570ea847a9812089b835593aeb0f1829d621',
    '127cc72ec661b3da60ae651cc432cdf05172169b50ddcce15021edfa917e21a3',
  ],
  [
    '4181d7302557342bdb6d061c4b1eebea828ecb625c3368b7111680793307220b',
    '3786d7e58731b989f86ec993f684e52187473ace7ca0a97a39a56dd26d82fbf5',
  ],
  [
    '190ae9b11a0d48ca394f52330f904f5ab91e25f995c3c5d40ed1ebfa671cdf64',
    'e60e05f2a5f05c1922e9eb9b6b98bcec5228ad2485e5ef2e841c063e942530dd',
  ],
];

/**
 * HKDF test vectors for XChaCha20Poly1305 key derivation
 * Format: [shared_secret, expected_xchacha20_key]
 * Uses: salt="robonomics-network", info="xchacha20poly1305"
 */
export const HKDF_XCHACHA20_VECTORS: [string, string][] = [
  [
    '4150985bdebdc58f3e3c59cc2274570ea847a9812089b835593aeb0f1829d621',
    '0e0fb931a0d5633b089544019be7412cbfe9335366a5297709641a3662f51d27',
  ],
  [
    '4181d7302557342bdb6d061c4b1eebea828ecb625c3368b7111680793307220b',
    '03e7b6e4ec544a2d0cf31b1f6787245f120ee12e79f942ea0c89ac2397c6b489',
  ],
  [
    '190ae9b11a0d48ca394f52330f904f5ab91e25f995c3c5d40ed1ebfa671cdf64',
    'b4382bed955bc1b2df27930ce5a6d637f6927cb6d90c69bc5b016723f3cf113a',
  ],
];

/**
 * XChaCha20Poly1305 AEAD test vectors
 * From: https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-xchacha-01#appendix-A.3.1
 * Format: [key, nonce, aad, plaintext, ciphertext_with_tag]
 */
export const XCHACHA20POLY1305_VECTORS: [
  string,
  string,
  string,
  string,
  string,
][] = [
  [
    // Key (32 bytes)
    '808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f',
    // Nonce (24 bytes)
    '404142434445464748494a4b4c4d4e4f5051525354555657',
    // AAD (12 bytes)
    '50515253c0c1c2c3c4c5c6c7',
    // Plaintext
    '4c616469657320616e642047656e746c656d656e206f662074686520636c617373206f66202739393a204966204920636f756c64206f6666657220796f75206f6e6c79206f6e652074697020666f7220746865206675747572652c2073756e73637265656e20776f756c642062652069742e',
    // Ciphertext with tag (plaintext length + 16 bytes tag)
    'bd6d179d3e83d43b9576579493c0e939572a1700252bfaccbed2902c21396cbb731c7f1b0b4aa6440bf3a82f4eda7e39ae64c6708c54c216cb96b72e1213b4522f8c9ba40db5d945b11b69b982c1bb9e3f3fac2bc369488f76b2383565d3fff921f9664c97637da9768812f615c68b13b52e',
  ],
];

/**
 * AES-256-GCM encryption test vectors
 * Format: [aes_key, nonce, plaintext, ciphertext_with_tag]
 * Fixed: plaintext="850", nonce="000102030405060708090a0b"
 */
export const AES_GCM_VECTORS: [string, string, string, string][] = [
  [
    '127cc72ec661b3da60ae651cc432cdf05172169b50ddcce15021edfa917e21a3',
    '000102030405060708090a0b',
    '850',
    'da7a64d7c20cea65161cab8b01d344210d613c',
  ],
  [
    '3786d7e58731b989f86ec993f684e52187473ace7ca0a97a39a56dd26d82fbf5',
    '000102030405060708090a0b',
    '850',
    '31ffdff4407a99a4fb8c85cc5be4111280e6fb',
  ],
  [
    'e60e05f2a5f05c1922e9eb9b6b98bcec5228ad2485e5ef2e841c063e942530dd',
    '000102030405060708090a0b',
    '850',
    '6060b7d1179a44f4f449309280d6fa0438609c',
  ],
];

/**
 * Full encryption pipeline test vectors
 * Format: [private_key, public_key, plaintext, nonce, expected_aes_key, expected_ciphertext, expected_from_ss58]
 */
export const ENCRYPT_VECTORS: [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
][] = [
  [
    '0101010101010101010101010101010101010101010101010101010101010101',
    '8a88e3dd7409f195fd52db2d3cba5d72ca6709bf1d94121bf3748801b40f6f5c',
    '850',
    '000102030405060708090a0b',
    '127cc72ec661b3da60ae651cc432cdf05172169b50ddcce15021edfa917e21a3',
    'da7a64d7c20cea65161cab8b01d344210d613c',
    '4FKkYaWDUkairCj7PniuyCsrVWBk6SFDRjMTHmEwBz2UBqc9',
  ],
  [
    '0101010101010101010101010101010101010101010101010101010101010101',
    '8139770ea87d175f56a35466c34c7ecccb8d8a91b4ee37a25df60f5b8fc9b394',
    '850',
    '000102030405060708090a0b',
    '3786d7e58731b989f86ec993f684e52187473ace7ca0a97a39a56dd26d82fbf5',
    '31ffdff4407a99a4fb8c85cc5be4111280e6fb',
    '4FKkYaWDUkairCj7PniuyCsrVWBk6SFDRjMTHmEwBz2UBqc9',
  ],
  [
    '0202020202020202020202020202020202020202020202020202020202020202',
    '8a88e3dd7409f195fd52db2d3cba5d72ca6709bf1d94121bf3748801b40f6f5c',
    '850',
    '000102030405060708090a0b',
    '3786d7e58731b989f86ec993f684e52187473ace7ca0a97a39a56dd26d82fbf5',
    '31ffdff4407a99a4fb8c85cc5be4111280e6fb',
    '4F7YX7z6BMEJmnM2gTWzSmczatVwA9euxEmZmNLTaDnmbfu6',
  ],
  [
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    'a2f96ca5200376b6756b152834971f271b078f74f15ec409e307c53d4e68f9c4',
    '850',
    '000102030405060708090a0b',
    'e60e05f2a5f05c1922e9eb9b6b98bcec5228ad2485e5ef2e841c063e942530dd',
    '6060b7d1179a44f4f449309280d6fa0438609c',
    '4HRG42KdgDYNtSYrAnsf84bE7Nq41yzvhhnNHqnrgzLwufu9',
  ],
  [
    '1111111111111111111111111111111122222222222222222222222222222222',
    'e734ea6c2b6257de72355e472aa05a4c487e6b463c029ed306df2f01b5636b58',
    '850',
    '000102030405060708090a0b',
    'e60e05f2a5f05c1922e9eb9b6b98bcec5228ad2485e5ef2e841c063e942530dd',
    '6060b7d1179a44f4f449309280d6fa0438609c',
    '4Fso89vttCkKLngaxgnMEqFhPppGMbopxgeR5ZSaF5hi2nKp',
  ],
];

/**
 * Helper to decode hex string to Uint8Array
 */
export function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Helper to encode Uint8Array to hex string
 */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
