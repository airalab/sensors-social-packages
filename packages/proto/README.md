# @sensors-social/proto

> Protocol Buffer message schemas for sensors.social telemetry

Binary-first encoding for IoT sensor data with built-in privacy controls. Designed for resource-constrained devices and efficient network transmission.

## Installation

```bash
npm install @sensors-social/proto
```

## Usage

```typescript
import { create, toBinary, fromBinary } from '@sensors-social/proto';
import {
  MessageSchema,
  UrbanSchema,
  UrbanPayloadSchema,
} from '@sensors-social/proto';

// Create a telemetry message
const msg = create(MessageSchema, {
  metadata: create(MetaSchema, {
    owner: new Uint8Array(32) // 32-byte public key
  }),
  payload: {
    case: 'urban',
    value: create(UrbanPayloadSchema, {
      public: [
        create(UrbanSchema, { sensor: { case: 'temperatureC', value: 21.4 } })
      ]
    })
  }
});

// Serialize to binary
const bytes = toBinary(MessageSchema, msg);

// Deserialize from binary
const decoded = fromBinary(MessageSchema, bytes);
```

## What's Included

### Device Types
- **Urban** — Outdoor environmental monitoring (air quality, weather, noise, radiation)
- **Insight** — Indoor climate monitoring (temperature, humidity, CO₂)

### Message Types
- **Message** — Core telemetry message with metadata and payload
- **SignedEnvelope** — HTTP transport wrapper with authentication
- **EncryptedData** — Encrypted sensor data sections

### Common Types
- **Meta** — Message metadata (owner address)
- **Location** — GPS coordinates

## Features

✅ **Compact** — Efficient Protocol Buffer binary encoding  
✅ **Typed** — Full TypeScript definitions  
✅ **Privacy** — Support for encrypted sections  
✅ **Standard** — Compatible with @bufbuild/protobuf

## License

Apache-2.0
