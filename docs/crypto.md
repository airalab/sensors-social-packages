# Cryptography Support 

This document provides complete examples of encryption and decryption using the `@sensors-social/crypto` package, following the Robonomics CPS standard.

## Table of Contents

- [Overview](#overview)
- [Key Concepts](#key-concepts)
- [XChaCha20-Poly1305 Examples](#xchacha20-poly1305-examples)
- [AES-256-GCM Examples](#aes-256-gcm-examples)
- [Working with Protobuf Messages](#working-with-protobuf-messages)
- [Key Derivation Deep Dive](#key-derivation-deep-dive)
- [Security Best Practices](#security-best-practices)

## Overview

The `@sensors-social/crypto` package implements the Robonomics CPS encryption standard, providing:

- **ECDH Key Agreement**: Using SR25519 (Ristretto255) or ED25519 (X25519)
- **HKDF Key Derivation**: SHA-512 based with proper salt and context
- **AEAD Encryption**: XChaCha20-Poly1305 or AES-256-GCM

## Key Concepts

### Cryptographic Flow

```
┌──────────────┐         ┌──────────────┐
│   Sender     │         │   Receiver   │
│ (Secret Key) │         │ (Public Key) │
└──────┬───────┘         └──────┬───────┘
       │                        │
       └────────────┬───────────┘
                    │
              ┌─────▼─────┐
              │   ECDH    │  Derive shared secret
              │  SR25519  │  using curve operations
              │  ED25519  │
              └─────┬─────┘
                    │
              ┌─────▼─────┐
              │   HKDF    │  Derive encryption key
              │ (SHA-512) │  with salt + info
              └─────┬─────┘
                    │
         ┌──────────┴──────────┐
         │                     │
    ┌────▼─────┐         ┌─────▼─────┐
    │ XChaCha20│         │ AES-256   │
    │ Poly1305 │         │    GCM    │
    └──────────┘         └───────────┘
```

### Key Sizes

- **Secret Keys**: 32 bytes (256 bits)
- **Public Keys**: 32 bytes (256 bits)
- **Shared Secret**: 32 bytes (256 bits)
- **Encryption Key**: 32 bytes (256 bits)
- **XChaCha20 Nonce**: 24 bytes (192 bits)
- **AES-GCM Nonce**: 12 bytes (96 bits)
- **Auth Tag**: 16 bytes (128 bits)

## XChaCha20-Poly1305 Examples

XChaCha20-Poly1305 is recommended for most use cases due to:
- Larger nonce size (192 bits) - safe for random nonce generation
- Constant-time operations (side-channel resistant)
- Excellent software performance
- No patent concerns

### Basic Encryption and Decryption

```typescript
import { encryptXChaCha20, decryptXChaCha20 } from '@sensors-social/crypto';

// Generate or load keys (32 bytes each)
const senderSecret = new Uint8Array(32).fill(1);   // In practice, use secure random
const senderPublic = new Uint8Array(32).fill(2);   // Derived from secret
const receiverSecret = new Uint8Array(32).fill(3); // In practice, use secure random
const receiverPublic = new Uint8Array(32).fill(4); // Derived from secret

// Message to encrypt
const plaintext = new TextEncoder().encode('Secret sensor data');

// Sender encrypts for receiver
const { nonce, ciphertext } = encryptXChaCha20(
  plaintext,
  receiverPublic,  // Receiver's public key
  senderSecret,    // Sender's secret key
  'ed25519'        // Cryptographic scheme
);

console.log('Nonce:', nonce.length, 'bytes');           // 24 bytes
console.log('Ciphertext:', ciphertext.length, 'bytes'); // plaintext.length + 16 (tag)

// Receiver decrypts
const decrypted = decryptXChaCha20(
  ciphertext,
  nonce,
  senderPublic,    // Sender's public key
  receiverSecret,  // Receiver's secret key
  'ed25519'
);

console.log('Decrypted:', new TextDecoder().decode(decrypted));
```

### Encrypting Binary Sensor Data

```typescript
import { encryptXChaCha20 } from '@sensors-social/crypto';
import { create, MessageSchema, toBinary } from '@sensors-social/proto';

// Create a sensor message
const message = create(MessageSchema, {
  metadata: { owner: new Uint8Array(32) },
  payload: {
    case: 'urban',
    value: {
      public: [{
        sensor: { case: 'temperatureC', value: 25.5 }
      }]
    }
  }
});

// Serialize to binary
const plaintext = toBinary(MessageSchema, message);

// Encrypt
const { nonce, ciphertext } = encryptXChaCha20(
  plaintext,
  receiverPublicKey,
  senderSecretKey,
  'ed25519'
);

// Now nonce and ciphertext can be sent over the network
```

## AES-256-GCM Examples

AES-256-GCM is recommended when:
- Hardware acceleration (AES-NI) is available
- Smaller nonce size (96 bits) is acceptable
- Performance is critical on modern CPUs

### Basic Encryption and Decryption

```typescript
import { encryptAesGcm256, decryptAesGcm256 } from '@sensors-social/crypto';

const plaintext = new TextEncoder().encode('Sensor measurements');

// Encrypt
const { nonce, ciphertext } = encryptAesGcm256(
  plaintext,
  receiverPublic,
  senderSecret,
  'ed25519'
);

console.log('Nonce:', nonce.length, 'bytes');           // 12 bytes
console.log('Ciphertext:', ciphertext.length, 'bytes'); // plaintext.length + 16 (tag)

// Decrypt
const decrypted = decryptAesGcm256(
  ciphertext,
  nonce,
  senderPublic,
  receiverSecret,
  'ed25519'
);

console.log('Decrypted:', new TextDecoder().decode(decrypted));
```

### Performance Comparison

```typescript
import { encryptXChaCha20, encryptAesGcm256 } from '@sensors-social/crypto';

const data = new Uint8Array(1024 * 1024); // 1 MB

// Benchmark XChaCha20
console.time('XChaCha20');
for (let i = 0; i < 100; i++) {
  encryptXChaCha20(data, receiverPublic, senderSecret);
}
console.timeEnd('XChaCha20');

// Benchmark AES-GCM
console.time('AES-GCM');
for (let i = 0; i < 100; i++) {
  encryptAesGcm256(data, receiverPublic, senderSecret);
}
console.timeEnd('AES-GCM');

// On modern CPUs with AES-NI, AES-GCM is typically 2-3x faster
// On CPUs without AES-NI, XChaCha20 is faster
```

## Working with Protobuf Messages

### Creating EncryptedData Messages

```typescript
import {
  encryptXChaCha20,
  createEncryptedData,
  type CryptoScheme
} from '@sensors-social/crypto';
import { toBinary } from '@sensors-social/proto';

function encryptMessage(
  plaintext: Uint8Array,
  receiverPublic: Uint8Array,
  senderSecret: Uint8Array,
  senderPublic: Uint8Array,
  scheme: CryptoScheme = 'ed25519'
) {
  // Encrypt the message
  const { nonce, ciphertext } = encryptXChaCha20(
    plaintext,
    receiverPublic,
    senderSecret,
    scheme
  );

  // Create protobuf structure
  const encryptedData = createEncryptedData({
    version: 1,
    algorithm: 'xchacha20',
    from: senderPublic,
    nonce,
    ciphertext
  });

  return encryptedData;
}
```

## Additional Resources

- [Robonomics CPS Documentation](https://github.com/airalab/robonomics/blob/master/frame/cps/README.md)
- [libcps Reference Implementation](https://github.com/airalab/robonomics/tree/master/tools/libcps)

## License

Apache-2.0
