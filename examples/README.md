# Integration Examples

Examples demonstrating integration with popular third-party libraries for cryptography, encoding, and data handling.

## Prerequisites

Install the required dependencies for the examples you want to run:

```bash
# For SS58 address handling
npm install @polkadot/util-crypto @polkadot/util

# For encryption examples
npm install @noble/ciphers

# For package usage
npm install @sensors-social/proto @sensors-social/crypto
```

## Examples

### Address Conversion
**File:** `ss58-addresses.ts`  
**Library:** `@polkadot/util-crypto`

Convert between SS58 addresses (human-readable) and binary format for Protocol Buffers.

```bash
npx ts-node examples/integration/ss58-addresses.ts
```

### Base64 Encoding
**File:** `base64-encoding.ts`  
**Library:** Node.js `Buffer` (built-in)

Encode and decode binary data using base64 (useful for JSON transport).

```bash
npx ts-node examples/integration/base64-encoding.ts
```

### Timestamp Conversion
**File:** `timestamps.ts`  
**Library:** JavaScript `Date` (built-in)

Convert between ISO 8601 strings and Unix timestamps for the SignedEnvelope.

```bash
npx ts-node examples/integration/timestamps.ts
```

### XChaCha20-Poly1305 Encryption
**File:** `xchacha20-encryption.ts`  
**Library:** `@noble/ciphers`

Encrypt and decrypt sensitive sensor data using authenticated encryption.

```bash
npx ts-node examples/integration/xchacha20-encryption.ts
```

## Package Philosophy

The `@sensors-social` packages provide:
- **@sensors-social/proto** - Protocol Buffer schemas and types
- **@sensors-social/crypto** - Encryption helpers and types

They are intentionally minimal and don't include heavy dependencies. Instead:
- Use **@polkadot/util-crypto** for Substrate/Polkadot address handling
- Use **@noble/ciphers** or **Node.js crypto** for encryption
- Use **built-in APIs** for base64 and timestamps

This keeps packages lightweight and lets you choose your own implementations.

## Alternative Libraries

### For Encryption
- **@noble/ciphers** - Modern, audited, zero-dependency crypto
- **Node.js crypto module** - Built-in AES-GCM support
- **libsodium-wrappers** - Full NaCl suite (heavier)
- **tweetnacl** - Minimal NaCl implementation

### For SS58 Addresses
- **@polkadot/util-crypto** - Full Substrate ecosystem support
- **@scure/base** - Lightweight base58 encoding

### For Base64
- **Node.js Buffer** - Built-in, fast
- **base64-js** - Browser-compatible pure JavaScript
- **@scure/base** - Multiple encoding formats

Choose based on your environment (Node.js, browser) and bundle size requirements.
