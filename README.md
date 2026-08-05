# sensors-social-codec

Shared **message** schemas and encodings for sensors.social telemetry  
(firmware ↔ connectivity ↔ map ↔ CPS-aligned `meta` / `payload`).

Wire format: **Protocol Buffers** (binary), MCU-friendly.

## Layout

```text
proto/v1/          Protobuf definitions (source of truth for structure)
docs/              Human-readable notes (units, CPS mapping)
examples/v1/       Example payloads (JSON views + protobuf text format)
```

Schema **version** is the path / package (`v1`), not a field inside `Message`. Breaking changes → `v2/`.

## Message shape (v1)

Aligned with [CPS Data Privacy Model](https://github.com/airalab/robonomics/tree/master/frame/cps#data-privacy-model):

| Field     | Role                                                                             |
| --------- | -------------------------------------------------------------------------------- |
| `meta`    | Non-measurement info (`owner`, optional `donated_by`, …)                         |
| `payload` | `oneof`: `urban` **or** `insight` (measurement sets differ; includes `location`) |

```protobuf
message Message {
  Meta meta = 1;
  oneof payload {
    Urban urban = 2;
    Insight insight = 3;
  }
}
```

`device_model` is implied by which `oneof` branch is set — no separate board/chip schema.

## Encodings

| Encoding                  | Use                                              |
| ------------------------- | ------------------------------------------------ |
| **protobuf binary**       | Connectivity ingest / transport                  |
| JSON / textproto examples | Docs / debugging only (not the binary wire form) |

How the blob is signed and wrapped in HTTP is defined by the [sensors-connectivity integration guide](https://github.com/akagi-dev/sensors-connectivity/blob/main/docs/architecture/integration-guide.md), not here.

## Products

| Payload branch | Typical metrics                                    |
| -------------- | -------------------------------------------------- |
| `Urban`        | PM, noise, climate, gases/AQI, radiation, location |
| `Insight`      | Indoor climate, CO₂, location                      |
