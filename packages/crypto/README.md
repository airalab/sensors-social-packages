# @sensors-social/crypto

> Encryption utilities for sensors.social telemetry

Provides cryptographic functions following the Robonomics CPS standard for encrypted telemetry data. Supports both AES-256-GCM and XChaCha20Poly1305 encryption algorithms with ED25519 ECDH key derivation.

## Installation

```bash
npm install @sensors-social/crypto
```

## Features

✅ **ED25519 ECDH** — Elliptic Curve Diffie-Hellman key exchange  
✅ **HKDF-SHA256** — Key derivation following Robonomics standard  
✅ **AES-256-GCM** — Using [@noble/ciphers](https://www.npmjs.com/package/@noble/ciphers)  
✅ **XChaCha20Poly1305** — Using [@noble/ciphers](https://www.npmjs.com/package/@noble/ciphers)  
✅ **Type-safe** — Full TypeScript definitions  
✅ **Test vectors** — Verified against libcps compatibility  

## Usage

### AES-256-GCM Encryption

```typescript
import { encryptAesGcm256, decryptAesGcm256 } from '@sensors-social/crypto';

// Sender encrypts data
const plaintext = new TextEncoder().encode('sensor data');
const { nonce, ciphertext } = encryptAesGcm256(
  plaintext,
  receiverPublicKey, // 32 bytes ED25519 public key
  senderSecretKey    // 32 bytes ED25519 secret key
);

// Receiver decrypts data
const decrypted = decryptAesGcm256(
  ciphertext,
  nonce,
  senderPublicKey,   // 32 bytes ED25519 public key
  receiverSecretKey  // 32 bytes ED25519 secret key
);
```

### XChaCha20Poly1305 Encryption

```typescript
import { encryptXChaCha20Poly1305, decryptXChaCha20Poly1305 } from '@sensors-social/crypto';

// Sender encrypts data
const plaintext = new TextEncoder().encode('sensor data');
const { nonce, ciphertext } = encryptXChaCha20Poly1305(
  plaintext,
  receiverPublicKey, // 32 bytes ED25519 public key
  senderSecretKey    // 32 bytes ED25519 secret key
);

// Receiver decrypts data
const decrypted = decryptXChaCha20Poly1305(
  ciphertext,
  nonce,              // 24 bytes nonce
  senderPublicKey,    // 32 bytes ED25519 public key
  receiverSecretKey   // 32 bytes ED25519 secret key
);
```

### Key Derivation

```typescript
import { 
  deriveSharedSecretEd25519, 
  deriveEncryptionKey,
  AESGCM256_ALGORITHM,
  XCHACHA20POLY1305_ALGORITHM 
} from '@sensors-social/crypto';

// Step 1: Derive shared secret using ECDH
const sharedSecret = deriveSharedSecretEd25519(
  localSecretKey,  // 32 bytes
  remotePublicKey  // 32 bytes
);

// Step 2: Derive encryption key using HKDF
const aesKey = deriveEncryptionKey(
  sharedSecret,
  AESGCM256_ALGORITHM,  // 'aesgcm256'
  32
);

const xchachaKey = deriveEncryptionKey(
  sharedSecret,
  XCHACHA20POLY1305_ALGORITHM,  // 'xchacha20poly1305'
  32
);
```

### Create EncryptedData Structure

```typescript
import { createEncryptedData } from '@sensors-social/crypto';

const encryptedData = createEncryptedData({
  version: 1,
  algorithm: 'xchacha20poly1305', // or 'aesgcm256'
  from: senderPublicKey,
  nonce: nonce,
  ciphertext: ciphertext,
});
```

## Algorithm Details

### AES-256-GCM
- **Key size:** 32 bytes (256 bits)
- **Nonce size:** 12 bytes (96 bits)
- **Tag size:** 16 bytes (128 bits)
- **Implementation:** @noble/ciphers

### XChaCha20Poly1305
- **Key size:** 32 bytes (256 bits)
- **Nonce size:** 24 bytes (192 bits)
- **Tag size:** 16 bytes (128 bits)
- **Implementation:** @noble/ciphers
- **Test vectors:** IETF draft-irtf-cfrg-xchacha-01

## Standards Compliance

This package implements the Robonomics CPS (Cyber-Physical System) encryption standard:
- ECDH using ED25519 → X25519 conversion
- HKDF-SHA256 with salt `"robonomics-network"`
- Algorithm-specific info strings for key derivation
- Compatible with [libcps](https://github.com/airalab/robonomics/tree/master/tools/libcps)

## See Also

- **[@sensors-social/proto](../proto)** - Protocol Buffer schemas
- **[Examples](../../examples/)** - Integration examples

## License

Apache-2.0

