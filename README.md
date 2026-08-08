# @sensors-social
[![Lint](https://github.com/airalab/sensors-social-packages/actions/workflows/lint.yml/badge.svg)](https://github.com/airalab/sensors-social-packages/actions/workflows/lint.yml)
[![Tests](https://github.com/airalab/sensors-social-packages/actions/workflows/test.yml/badge.svg)](https://github.com/airalab/sensors-social-packages/actions/workflows/test.yml)

> Monorepo for sensors.social telemetry packages

Binary-first encoding for IoT sensor data with built-in privacy controls. Designed for resource-constrained devices and efficient network transmission.

## Packages

### [@sensors-social/proto](./packages/proto)
Protocol Buffer message schemas for sensors.social telemetry. Provides TypeScript types and schemas for encoding/decoding sensor data.

```bash
npm install @sensors-social/proto
```

### [@sensors-social/crypto](./packages/crypto)
Encryption utilities and helpers for working with encrypted sensor data. Provides types and interfaces for encryption workflows.

```bash
npm install @sensors-social/crypto
```

## Quick Start

```typescript
import { create, toBinary } from '@sensors-social/proto';
import {
  MessageSchema,
  UrbanSchema,
  UrbanPayloadSchema,
  MetaSchema,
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
        create(UrbanSchema, { sensor: { case: 'temperatureC', value: 21.4 } }),
        create(UrbanSchema, { sensor: { case: 'pm25UgM3', value: 8.1 } })
      ]
    })
  }
});

// Serialize to binary
const bytes = toBinary(MessageSchema, msg);
```

## Device Types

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

## Privacy Models

Messages support selective encryption with public and protected sections. See [protocol](https://github.com/airalab/sensors-social-proto) for details.

## Examples

- **[Integration Examples](./examples)** — Using third-party libraries (SS58 addresses, encryption, timestamps)

## Documentation

- **[Proto Package](./packages/proto/README.md)** — Protocol Buffer schemas
- **[Crypto Package](./packages/crypto/README.md)** — Encryption utilities

## Development

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm run build

# Run tests
pnpm test

# Lint code
pnpm run lint
```

## Features

✅ **Compact** — Protobuf binary encoding (efficient for IoT)  
✅ **Privacy** — Selective encryption (public + multiple encrypted sections)  
✅ **Fast** — Zero-copy pass-through at connectivity layer  
✅ **Typed** — Full TypeScript definitions  
✅ **Standard** — Robonomics CPS encryption format  
✅ **Modular** — Separate packages for different concerns

## License

Apache-2.0
