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
import { Message, Meta, UrbanPayload, Urban, Location } from '@sensors-social/codec';

// Create a message
const msg = new Message();
const meta = new Meta();
meta.setOwner(ownerPublicKeyBytes); // 32 bytes Ed25519 public key
msg.setMetadata(meta);

// Create urban measurements - each sensor reading is a separate Urban message with oneof
const temp = new Urban();
temp.setTemperatureC(22.5);

const humidity = new Urban();
humidity.setHumidityPct(65);

const pm25 = new Urban();
pm25.setPm25UgM3(12.5);

const location = new Urban();
const loc = new Location();
loc.setLat(51.5074);
loc.setLon(-0.1278);
loc.setHeightM(11);
location.setLocation(loc);

// Add all measurements as public (visible to all)
const urbanPayload = new UrbanPayload();
urbanPayload.addPublic(temp);
urbanPayload.addPublic(humidity);
urbanPayload.addPublic(pm25);
urbanPayload.addPublic(location);
msg.setUrban(urbanPayload);

// Serialize to binary
const bytes = msg.serializeBinary();

// Deserialize from binary
const decoded = Message.deserializeBinary(bytes);
```

### With Protected Sections

```typescript
import { Message, UrbanPayload, Urban, UrbanProtected, EncryptedData } from '@sensors-social/codec';

const urbanPayload = new UrbanPayload();

// Public measurements (visible to everyone) - each sensor is a separate Urban message
const temp = new Urban();
temp.setTemperatureC(22.5);
urbanPayload.addPublic(temp);

const pm25 = new Urban();
pm25.setPm25UgM3(12.5);
urbanPayload.addPublic(pm25);

// Protected section for recipient 1
// Create UrbanProtected message with measurements to encrypt
const protected1 = new UrbanProtected();
const privTemp1 = new Urban();
privTemp1.setTemperatureC(23.1);
protected1.addProtected(privTemp1);

const encrypted1 = new EncryptedData();
encrypted1.setVersion(1);
encrypted1.setAlgorithm('xchacha20');
encrypted1.setFrom(sensorPublicKeyBytes);
encrypted1.setNonce(nonce1);
encrypted1.setCiphertext(encrypt(protected1.serializeBinary())); // Serialize UrbanProtected
urbanPayload.addProtected(encrypted1);

// Protected section for recipient 2
const protected2 = new UrbanProtected();
const privPm25 = new Urban();
privPm25.setPm25UgM3(15.8);
protected2.addProtected(privPm25);

const encrypted2 = new EncryptedData();
encrypted2.setVersion(1);
encrypted2.setAlgorithm('xchacha20');
encrypted2.setFrom(sensorPublicKeyBytes);
encrypted2.setNonce(nonce2);
encrypted2.setCiphertext(encrypt(protected2.serializeBinary())); // Serialize UrbanProtected
urbanPayload.addProtected(encrypted2);

const msg = new Message();
msg.setUrban(urbanPayload);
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
const urbanPayload = message.getUrban();

// Public measurements (always accessible) - each is a separate Urban message
const publicList = urbanPayload?.getPublicList() || [];
for (const measurement of publicList) {
  if (measurement.hasTemperatureC()) {
    const temp = measurement.getTemperatureC();
    // ... process temperature
  }
  if (measurement.hasPm25UgM3()) {
    const pm25 = measurement.getPm25UgM3();
    // ... process PM2.5
  }
  if (measurement.hasLocation()) {
    const location = measurement.getLocation();
    // ... process location
  }
}

// Protected sections (requires decryption)
const protectedSections = urbanPayload?.getProtectedList() || [];
for (const encrypted of protectedSections) {
  // Try to decrypt with recipient's private key
  const decryptedBytes = tryDecrypt(encrypted, recipientPrivateKey);
  if (decryptedBytes) {
    // Ciphertext contains serialized UrbanProtected message
    const urbanProtected = UrbanProtected.deserializeBinary(decryptedBytes);
    const measurements = urbanProtected.getProtectedList();
    // ... process decrypted measurements
  }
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
| `payload` | `oneof`: `urban` **or** `insight` (measurement sets differ; includes `location`) |

```protobuf
message Message {
  Meta metadata = 1;
  oneof payload {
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
| `Urban`             | PM, noise, climate, gases/AQI, radiation, location (supports public + protected sections) |
| `Insight`           | Indoor climate, CO₂, location (supports public + protected sections) |
