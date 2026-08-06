# sensors-social-codec

Shared **message** schemas and encodings for sensors.social telemetry  
(firmware ↔ connectivity ↔ map ↔ CPS-aligned `meta` / `payload`).

Wire format: **Protocol Buffers** (binary), MCU-friendly.

## Installation

```bash
npm install @sensors-social/codec
```

## Usage

```typescript
import { Message, Meta, Urban, UrbanV1, Location } from '@sensors-social/codec';

// Create a message
const msg = new Message();
const meta = new Meta();
meta.setOwner(ownerPublicKeyBytes); // 32 bytes Ed25519 public key
msg.setMetadata(meta);

// Create urban measurements
const urbanV1 = new UrbanV1();
urbanV1.setTemperatureC(22.5);
urbanV1.setHumidityPct(65);
urbanV1.setPm25UgM3(12.5);

const location = new Location();
location.setLat(51.5074);
location.setLon(-0.1278);
location.setHeightM(11);
urbanV1.setLocation(location);

// Wrap in Urban with plain (unencrypted) format
const urban = new Urban();
urban.setPlain(urbanV1);
msg.setUrban(urban);

// Serialize to binary
const bytes = msg.serializeBinary();

// Deserialize from binary
const decoded = Message.deserializeBinary(bytes);
```

### HTTP Transport with SignedEnvelope

```typescript
import { SignedEnvelope, Message } from '@sensors-social/codec';

// Create the telemetry message
const message = new Message();
// ... set metadata and measurements

// Serialize message to bytes first
const messageBytes = message.serializeBinary();

// Wrap in signed envelope
const envelope = new SignedEnvelope();
// sensor_id is Ed25519 public key bytes (32 bytes)
envelope.setSensorId(sensorPublicKeyBytes);
// timestamp is Unix timestamp in milliseconds
envelope.setTimestamp(Date.now());
// nonce is random bytes (16-32 bytes recommended)
envelope.setNonce(crypto.getRandomValues(new Uint8Array(16)));
// message is raw bytes, not Message object
envelope.setMessage(messageBytes);

// Compute Ed25519 signature (64 bytes)
const signature = computeEd25519Signature(envelope);
envelope.setSignature(signature);

// Send to connectivity endpoint
const response = await fetch('https://sensors.social/api/v1/telemetry', {
  method: 'POST',
  headers: { 'Content-Type': 'application/protobuf' },
  body: envelope.serializeBinary()
});
```

### Connectivity Layer (No Decoding)

The connectivity layer validates and forwards without deserializing the message:

```typescript
// Connectivity endpoint receives binary protobuf
const envelope = SignedEnvelope.deserializeBinary(requestBody);

// Verify signature
verifyEd25519Signature(envelope);

// Get message bytes without decoding
const messageBytes = envelope.getMessage(); // Raw bytes

// Forward to backend without any parsing
await forwardToBackend(messageBytes);
```

### Backend (Full Decoding)

Only the backend deserializes and processes the message:

```typescript
// Backend receives message bytes
const message = Message.deserializeBinary(messageBytes);

// Now decode metadata and measurements
const metadata = message.getMetadata();
const owner = metadata?.getOwner();

// Access measurements
const urban = message.getUrban();
if (urban?.getPlain()) {
  const temp = urban.getPlain()?.getTemperatureC();
  // ... process measurements
}
```

## Development

```bash
# Install dependencies
npm install

# Generate TypeScript from proto files
npm run proto:generate

# Build the package
npm run build

# Clean generated files
npm run clean
```

## Layout

```text
proto/v1/          Protobuf definitions (source of truth for structure)
src/               TypeScript source files
gen/               Generated protobuf code (from proto files)
dist/              Compiled JavaScript and type definitions
docs/              Human-readable notes (units, CPS mapping)
examples/v1/       Example payloads (JSON views + protobuf text format)
```

Schema **version** is the path / package (`v1`), not a field inside `Message`. Breaking changes → `v2/`.

## Message shape (v1)

Aligned with [CPS Data Privacy Model](https://github.com/airalab/robonomics/tree/master/frame/cps#data-privacy-model):

| Field          | Role                                                                             |
| -------------- | -------------------------------------------------------------------------------- |
| `metadata`     | Non-measurement info (`owner`)                                                   |
| `measurements` | `oneof`: `urban` **or** `insight` (measurement sets differ; includes `location`) |

```protobuf
message Message {
  Meta metadata = 1;
  oneof measurements {
    Urban urban = 2;
    Insight insight = 3;
  }
}
```

`device_model` is implied by which `oneof measurements` branch is set — no separate board/chip schema.

## Encodings

| Encoding                  | Use                                              |
| ------------------------- | ------------------------------------------------ |
| **protobuf binary**       | Connectivity ingest / transport                  |
| JSON / textproto examples | Docs / debugging only (not the binary wire form) |

How the blob is signed and wrapped in HTTP is defined by the [sensors-connectivity integration guide](https://github.com/akagi-dev/sensors-connectivity/blob/main/docs/architecture/integration-guide.md), not here.

## Products

| Measurements branch | Typical metrics                                    |
| ------------------- | -------------------------------------------------- |
| `Urban`             | PM, noise, climate, gases/AQI, radiation, location |
| `Insight`           | Indoor climate, CO₂, location                      |
