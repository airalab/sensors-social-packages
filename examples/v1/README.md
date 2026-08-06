# Message Examples (v1)

This directory contains example messages in different formats to help understand the data structure.

## File Types

### JSON Files (`.json`)
Human-readable view of the message structure. These show the logical structure but are NOT the wire format.

- `urban.json` - Simple urban sensor message with public data
- `insight.json` - Simple indoor sensor message with public data
- `urban-encrypted-full.json` - Fully encrypted urban message
- `insight-encrypted-full.json` - Fully encrypted insight message
- `envelope-urban.json` - HTTP transport envelope
- `envelope-insight.json` - HTTP transport envelope for insight
- `envelope-urban-encrypted.json` - HTTP envelope with encrypted data

### Binary Files (`.bin`)
**Actual wire format** - Protocol Buffers binary encoding. This is what gets sent over the network.

- `urban.bin` - Serialized urban message (71 bytes)
- `insight.bin` - Serialized insight message (71 bytes)
- `urban-encrypted.bin` - Message with protected section (138 bytes)
- `envelope-urban.bin` - Complete HTTP transport envelope (184 bytes)

## Size Comparison

Binary encoding is significantly more compact:

| Format | Example | Size |
|--------|---------|------|
| Binary | `urban.bin` | 71 bytes |
| JSON | `urban.json` | 877 bytes |

**Binary is ~12x smaller than JSON** ✅

## Using the Examples

### In Tests
All examples are validated in the test suite (`tests/` directory):
- `tests/examples.test.ts` - Validates JSON structure
- `tests/binary-examples.test.ts` - Validates binary serialization

### Reading Binary Files
```typescript
import { MessageSchema, fromBinary } from '@sensors-social/codec';
import * as fs from 'fs';

const binData = fs.readFileSync('examples/v1/urban.bin');
const msg = fromBinary(MessageSchema, binData);

// Access data
if (msg.payload.case === 'urban') {
  const publicList = msg.payload.value.public;
  publicList.forEach(sensor => {
    if (sensor.sensor.case === 'temperatureC') {
      console.log('Temperature:', sensor.sensor.value, '°C');
    }
  });
}
```

### Creating Binary Messages
See the test files for complete working examples of:
- Creating messages with public data
- Adding encrypted sections
- Wrapping in SignedEnvelope
- Serializing to binary

## Message Structure

```
Message
├── metadata
│   └── owner (device owner address)
└── payload (one of)
    ├── UrbanPayload
    │   ├── public: [Urban, Urban, ...]   ← Array of sensor readings
    │   └── protected: [EncryptedData, ...] ← Encrypted sections
    └── InsightPayload
        ├── public: [Insight, Insight, ...]
        └── protected: [EncryptedData, ...]
```

Each `Urban`/`Insight` contains **one sensor reading** (oneof field).
To send multiple readings, add multiple messages to the `public` array.

## Note on Encryption

In the encrypted examples (`urban-encrypted.bin`, `urban-encrypted-full.json`):
- The `ciphertext` field contains serialized `UrbanProtected` or `InsightProtected` messages
- In real usage, this data would be encrypted with XChaCha20-Poly1305 or AES-GCM
- The examples show the structure but use unencrypted data for demonstration

See [docs/overview.md](../../docs/overview.md) for detailed encryption documentation.
