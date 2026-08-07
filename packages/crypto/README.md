# @sensors-social/crypto

> Encryption utilities for sensors.social telemetry

Provides types and helpers for working with encrypted sensor data. This package defines the interface; actual encryption implementations use third-party libraries.

## Installation

```bash
npm install @sensors-social/crypto
```

## Usage

This package provides types and helpers. For actual encryption, use libraries like:

- **[@noble/ciphers](https://www.npmjs.com/package/@noble/ciphers)** - XChaCha20-Poly1305
- **[Node.js crypto](https://nodejs.org/api/crypto.html)** - AES-GCM-256
- **[@polkadot/util-crypto](https://www.npmjs.com/package/@polkadot/util-crypto)** - SS58 addresses
- **[libsodium-wrappers](https://www.npmjs.com/package/libsodium-wrappers)** - Full NaCl suite

### Basic Example

```typescript
import { createEncryptedData } from '@sensors-social/crypto';
import type { EncryptFn } from '@sensors-social/crypto';

// Your encryption implementation using a third-party library
const encrypt: EncryptFn = async (plaintext, recipientPubKey, senderPrivKey) => {
  // Use @noble/ciphers, Node.js crypto, or libsodium here
  const nonce = crypto.getRandomValues(new Uint8Array(24));
  const ciphertext = /* ... your encryption ... */;
  return { nonce, ciphertext };
};

// Create encrypted data structure
const encryptedData = createEncryptedData({
  algorithm: 'xchacha20',
  from: senderPublicKey,
  nonce: result.nonce,
  ciphertext: result.ciphertext,
});
```

## Features

✅ **Type-safe** — Full TypeScript definitions  
✅ **Flexible** — Bring your own encryption library  
✅ **Standard** — Compatible with Robonomics CPS format  

## See Also

- **[@sensors-social/proto](../proto)** - Protocol Buffer schemas
- **[Examples](../../examples/)** - Integration examples with popular libraries

## License

Apache-2.0
