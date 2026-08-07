# Integration Examples

Examples demonstrating integration with popular third-party libraries for cryptography, encoding, and data handling.

## Prerequisites

Install the required dependencies for the examples you want to run:

```bash
# For encryption examples
npm install @noble/ciphers @noble/curves

# For SS58 address handling
npm install @polkadot/util-crypto @polkadot/util

# For package usage
npm install @sensors-social/proto @sensors-social/crypto
```

## Examples

### Cryptography Examples

#### AES-256-GCM Encryption
**File:** `crypto-aesgcm.ts`  
**Library:** `@sensors-social/crypto`

Encrypt and decrypt sensor data using AES-256-GCM with ED25519 ECDH key derivation.

```bash
npx ts-node examples/crypto-aesgcm.ts
```

#### XChaCha20Poly1305 Encryption
**File:** `crypto-xchacha20.ts`  
**Library:** `@sensors-social/crypto`

Encrypt telemetry data using XChaCha20Poly1305 with extended nonce size for simpler nonce management.

```bash
npx ts-node examples/crypto-xchacha20.ts
```

#### Key Derivation
**File:** `crypto-key-derivation.ts`  
**Library:** `@sensors-social/crypto`

Demonstrates ED25519 ECDH key exchange and HKDF-SHA256 key derivation following Robonomics CPS standard.

```bash
npx ts-node examples/crypto-key-derivation.ts
```

#### Complete Encryption Workflow
**File:** `crypto-full-workflow.ts`  
**Library:** `@sensors-social/crypto`, `@sensors-social/proto`

End-to-end example: create message, encrypt with XChaCha20Poly1305, sign with ED25519, serialize to protobuf.

```bash
npx ts-node examples/crypto-full-workflow.ts
```

#### Algorithm Comparison
**File:** `crypto-algorithm-comparison.ts`  
**Library:** `@sensors-social/crypto`

Compare AES-256-GCM vs XChaCha20Poly1305 performance and characteristics with different payload sizes.

```bash
npx ts-node examples/crypto-algorithm-comparison.ts
```

### Data Encoding Examples

#### Address Conversion
**File:** `ss58-addresses.ts`  
**Library:** `@polkadot/util-crypto`

Convert between SS58 addresses (human-readable) and binary format for Protocol Buffers.

```bash
npx ts-node examples/ss58-addresses.ts
```

#### Base64 Encoding
**File:** `base64-encoding.ts`  
**Library:** Node.js `Buffer` (built-in)

Encode and decode binary data using base64 (useful for JSON transport).

```bash
npx ts-node examples/base64-encoding.ts
```

#### Timestamp Conversion
**File:** `timestamps.ts`  
**Library:** JavaScript `Date` (built-in)

Convert between ISO 8601 strings and Unix timestamps for the SignedEnvelope.

```bash
npx ts-node examples/timestamps.ts
```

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
