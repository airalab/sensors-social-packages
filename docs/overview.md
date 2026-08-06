# Overview — message v1

## Goals

- One shared structure for Altruist firmware, sensors.social map, and CPS-oriented `metadata` / `measurements`.
- **Protobuf** on the wire (MCU-friendly; no JSON canonicalization).
- Split **Urban** vs **Insight** via `oneof measurements` (different measurement sets).

## Versioning

Breaking schema changes go in a new folder/package (`proto/v2/`, `examples/v2/`, …).  
There is no `schema_version` field inside `Message` — the path / `package sensors.social.codec.v1` is the version.

## What is *not* in this repo (yet)

- Code generation / nanopb project files — add when firmware starts integrating.

## HTTP Transport Envelope

For sensors-connectivity integration, telemetry messages are wrapped in a `SignedEnvelope` that provides:
- **`sensor_id`** — Unique device identifier (persistent across restarts)
- **`timestamp`** — UTC timestamp when measurement was taken (ISO 8601 format)
- **`nonce`** — Random value to prevent replay attacks (e.g., UUID v4)
- **`signature`** — Ed25519 signature over the canonical representation (base64-encoded)
- **`message`** — The actual telemetry message (Message protobuf)

See [sensors-connectivity integration guide](https://github.com/akagi-dev/sensors-connectivity/blob/main/docs/architecture/integration-guide.md) for complete details on HTTP transport, signature computation, and API endpoints.

## Message Structure

### Meta (Metadata)

Contains non-measurement information:
- **`owner`** — Robonomics SS58 address (identifies sensor owner, used for map grouping and as encryption recipient)

### Payload (Measurements)

Exactly one of:
- **`urban`** — Outdoor sensor measurements (air quality, noise, weather, radiation)
- **`insight`** — Indoor sensor measurements (climate comfort, CO₂)

Each payload supports two formats via `oneof kind`:
- **`plain`** — Direct measurements (UrbanV1 or InsightV1)
- **`encrypted`** — Encrypted using Robonomics CPS format (EncryptedData)

### Location

Present inside both Urban and Insight payloads:
- **`lat`** / **`lon`** — WGS84 coordinates (decimal degrees)
- **`height_m`** — Height above mean sea level in meters (optional, 0 if unavailable)

## Units

### Urban Sensors

| Field | Unit | Typical Range | Notes |
| ----- | ---- | ------------- | ----- |
| `pm10_ug_m3` | µg/m³ | 0-500 | Particulate Matter ≤10µm; >150 unhealthy |
| `pm25_ug_m3` | µg/m³ | 0-300 | Particulate Matter ≤2.5µm; >35 unhealthy |
| `noise_max_db` | dB | 30-120 | Peak sound level (A-weighted) |
| `noise_avg_db` | dB | 30-100 | Average sound level (A-weighted) |
| `temperature_c` | °C | -40 to +60 | Ambient air temperature |
| `humidity_pct` | % RH | 10-100 | Relative humidity |
| `pressure_pa` | Pa | 95000-105000 | Raw Pascals; UI converts to mmHg if needed |
| `radiation_ur_h` | µR/h | 10-50 | Ionizing radiation; >50 needs attention |
| `co` | ppm | 0-50 | Carbon monoxide; >9 hazardous |
| `o3` | ppb | 0-200 | Ozone; >70 poor quality |
| `no2` | ppb | 0-200 | Nitrogen dioxide; >100 poor quality |
| `fast_aqi` | — | varies | Device-specific AQI algorithm |
| `epa_aqi` | 0-500 | 0-500 | US EPA standard; 0-50=Good, >300=Hazardous |

### Insight Sensors

| Field | Unit | Typical Range | Notes |
| ----- | ---- | ------------- | ----- |
| `temperature_c` | °C | 18-24 | Indoor comfort range |
| `humidity_pct` | % RH | 30-60 | Indoor comfort range |
| `pressure_pa` | Pa | 95000-105000 | Raw Pascals; UI converts to mmHg if needed |
| `co2_ppm` | ppm | 400-2000 | <400=outdoor, 400-1000=good, >2000=poor ventilation |

### Location

| Field | Unit | Range | Notes |
| ----- | ---- | ----- | ----- |
| `lat` | degrees | -90 to +90 | WGS84 latitude |
| `lon` | degrees | -180 to +180 | WGS84 longitude |
| `height_m` | meters | any | Height above mean sea level |

Optional metrics may be omitted (proto3 default: 0 = not measured/unavailable).

## Encryption

Full payload encryption is supported using the Robonomics CPS encryption format.

Each payload type (`Urban`, `Insight`) can be sent as:
- **Plain**: `UrbanV1` or `InsightV1` with raw measurement values
- **Encrypted**: `EncryptedData` containing the encrypted payload using AEAD encryption

### EncryptedData Structure

The `EncryptedData` message follows the Robonomics CPS encryption format ([specification](https://github.com/airalab/robonomics/blob/master/frame/cps/README.md#-encryption-format)):

| Field | Type | Description |
| ----- | ---- | ----------- |
| `version` | uint32 | Protocol version (currently 1) |
| `algorithm` | string | `"xchacha20"`, `"aesgcm256"`, or `"chacha20"` |
| `from` | string | Sender's public key (base58 format) |
| `nonce` | bytes | Random nonce (24 bytes for XChaCha20, 12 bytes for others) |
| `ciphertext` | bytes | AEAD ciphertext + 16-byte authentication tag |

### Encryption Process

1. **Key Agreement**: ECDH between sender's private key and recipient's public key (from `meta.owner`)
2. **Key Derivation**: HKDF-SHA256 to derive encryption key from shared secret
3. **AEAD Encryption**: Encrypt serialized protobuf (UrbanV1 or InsightV1) with chosen algorithm
4. **Authentication**: 16-byte Poly1305 or GCM tag appended to ciphertext

### Supported Algorithms

| Algorithm | Nonce Size | Performance | Notes |
| --------- | ---------- | ----------- | ----- |
| `xchacha20` | 24 bytes | ~600 MB/s | XChaCha20-Poly1305; software-friendly |
| `aesgcm256` | 12 bytes | ~2-3 GB/s | AES-256-GCM; hardware accelerated (AES-NI) |
| `chacha20` | 12 bytes | ~600 MB/s | ChaCha20-Poly1305; software-friendly |

### Example (Plain)

```json
{
  "metadata": {
    "owner": "4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ"
  },
  "urban": {
    "plain": {
      "pm25_ug_m3": 12.5,
      "temperature_c": 21.4,
      "location": { "lat": 51.5074, "lon": -0.1278, "height_m": 11 }
    }
  }
}
```

### Example (Encrypted)

```json
{
  "metadata": {
    "owner": "4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ"
  },
  "urban": {
    "encrypted": {
      "version": 1,
      "algorithm": "xchacha20",
      "from": "4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ",
      "nonce": "c29tZXJhbmRvbW5vbmNl...",
      "ciphertext": "ZW5jcnlwdGVk..."
    }
  }
}
```

## Device Types

The choice of measurements branch implicitly identifies the device model:

| Measurements branch | Device Type | Typical Metrics |
| ------------------- | ----------- | --------------- |
| `Urban` | Outdoor environmental monitor | PM, noise, climate, gases/AQI, radiation, location |
| `Insight` | Indoor climate monitor | Temperature, humidity, pressure, CO₂, location |

No separate `device_model` field is needed — the `oneof measurements` discriminator serves this purpose.

## Partial Decoding

Protobuf supports **zero-copy pass-through** at the connectivity layer:

### Architecture
- **Firmware** → Serializes `Message` to bytes, wraps in `SignedEnvelope`
- **Connectivity Layer** → Validates signature, forwards raw `message` bytes without decoding
- **Backend/Map** → Deserializes `Message`, decodes metadata and measurements

### Benefits
- **No CPU overhead** at connectivity layer (no protobuf parsing)
- **No schema dependency** — connectivity layer doesn't need Message proto definitions
- **Fast routing** — signature validation only, no message inspection
- **Future-proof** — new measurement types work without connectivity layer updates

### Implementation

The `message` field in `SignedEnvelope` is raw bytes, not a nested Message type. This allows complete pass-through:

```typescript
// Firmware: Create and wrap message
const message = new Message();
// ... set metadata and measurements
const messageBytes = message.serializeBinary();

const envelope = new SignedEnvelope();
envelope.setSensorId(sensorPublicKeyBytes);
envelope.setTimestamp(Date.now());
envelope.setNonce(crypto.getRandomValues(new Uint8Array(16)));
envelope.setMessage(messageBytes); // Raw bytes, not Message object
envelope.setSignature(computeEd25519Signature(envelope));

// Connectivity: Forward without decoding
const envelope = SignedEnvelope.deserializeBinary(requestBody);
verifyEd25519Signature(envelope);
const messageBytes = envelope.getMessage(); // Still raw bytes
forwardToBackend(messageBytes);

// Backend: Decode when needed
const message = Message.deserializeBinary(messageBytes);
const owner = message.getMetadata()?.getOwner();
const measurements = message.getUrban() || message.getInsight();
```
