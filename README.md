# @sensors-social/codec

> Protocol Buffers message schemas for sensors.social telemetry

Binary-first encoding for IoT sensor data with built-in privacy controls. Designed for resource-constrained devices and efficient network transmission.

## Quick Start

```bash
npm install @sensors-social/codec
```

```typescript
import { create } from '@bufbuild/protobuf';
import { Message, Meta, UrbanSchema, UrbanPayloadSchema } from '@sensors-social/codec';

// Create a telemetry message
const msg = new Message();
const meta = new Meta();
meta.owner = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ'; // SS58 address
msg.metadata = meta;

// Add sensor readings using modern @bufbuild API
const payload = create(UrbanPayloadSchema, {
  public: [
    create(UrbanSchema, { sensor: { case: 'temperatureC', value: 21.4 } }),
    create(UrbanSchema, { sensor: { case: 'pm25UgM3', value: 12.5 } })
  ]
});
msg.setUrban(payload);

// Serialize to binary
const bytes = msg.serializeBinary();
```

See [examples/](./examples/v1/) for JSON views and [tests/](./tests/) for working code.

## What's Inside

### Device Types

**Urban** — Outdoor environmental monitoring
- Air quality: PM10, PM2.5, CO, O₃, NO₂, AQI
- Weather: Temperature, humidity, pressure
- Noise: Max/average sound levels
- Radiation: Ionizing radiation dose rate
- Location: GPS coordinates

**Insight** — Indoor climate monitoring
- Climate: Temperature, humidity, pressure
- Air quality: CO₂ concentration
- Location: GPS coordinates

### Privacy Models

**Fully Public** — Share all data openly
```
Public: [Temp, PM2.5, Location]
Protected: []
```

**Fully Private** — Encrypt everything
```
Public: []
Protected: [🔒 All sensors → Owner]
```

**Mixed** — Most common approach
```
Public: [Temp, PM2.5, Approximate location]
Protected: [
  🔒 Precise GPS + Noise → City Authority
  🔒 All sensors → Device Owner
]
```

### Data Flow

```
IoT Device  →  Connectivity Layer  →  Backend/Map
(creates)       (validates)            (processes)
```

- **Device**: Measures, serializes, signs
- **Connectivity**: Validates signature, forwards raw bytes
- **Backend**: Deserializes, stores, visualizes

## Features

✅ **Compact** — Protobuf binary encoding (20-50% smaller than JSON)  
✅ **Privacy** — Selective encryption (public + multiple encrypted sections)  
✅ **Fast** — Zero-copy pass-through at connectivity layer  
✅ **Typed** — Full TypeScript definitions  
✅ **Standard** — Robonomics CPS encryption format

## Documentation

- **[Overview](./docs/overview.md)** — Architecture, encryption, examples
- **[Examples](./examples/v1/)** — JSON views of messages
- **[Proto files](./proto/v1/)** — Schema definitions

## Development

```bash
npm install          # Install dependencies
npm run build        # Generate code from proto files
npm test             # Run tests
```

## Schema Structure

```
Message
├── metadata (owner address)
└── payload (one of)
    ├── UrbanPayload (outdoor)
    │   ├── public: [Urban, Urban, ...]
    │   └── protected: [EncryptedData, ...]
    └── InsightPayload (indoor)
        ├── public: [Insight, Insight, ...]
        └── protected: [EncryptedData, ...]
```

Each `Urban`/`Insight` message contains one sensor reading. Send multiple messages for multiple readings.

## License

Apache-2.0
