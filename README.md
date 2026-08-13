# @sensors-social
[![Lint](https://github.com/airalab/sensors-social-packages/actions/workflows/lint.yml/badge.svg)](https://github.com/airalab/sensors-social-packages/actions/workflows/lint.yml)
[![Tests](https://github.com/airalab/sensors-social-packages/actions/workflows/test.yml/badge.svg)](https://github.com/airalab/sensors-social-packages/actions/workflows/test.yml)

> Monorepo for sensors.social telemetry packages

Binary-first encoding for IoT sensor data with built-in privacy controls. Designed for resource-constrained devices and efficient network transmission.

## Packages

### [@sensors-social/crypto](./packages/crypto)
Encryption utilities and helpers for working with encrypted sensor data. Provides types and interfaces for encryption workflows.

```bash
npm install @sensors-social/crypto
```

## Examples

- **[Integration Examples](./examples)** — Using third-party libraries (SS58 addresses, encryption, timestamps)

## Documentation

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

## License

Apache-2.0
