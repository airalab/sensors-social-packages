# Overview — message v1

## Goals

- One shared structure for Altruist firmware, sensors.social map, and CPS-oriented `meta` / `payload`.
- **Protobuf** on the wire (MCU-friendly; no JSON canonicalization).
- Split **Urban** vs **Insight** via `oneof payload` (different measurement sets).

## Versioning

Breaking schema changes go in a new folder/package (`proto/v2/`, `examples/v2/`, …).  
There is no `schema_version` field inside `Message` — the path / `package sensors.social.codec.v1` is the version.

## What is *not* in this repo (yet)

- Full connectivity HTTP envelope (`sensor_id`, `timestamp`, `nonce`, `signature`) — see the [sensors-connectivity integration guide](https://github.com/akagi-dev/sensors-connectivity/blob/main/docs/architecture/integration-guide.md).
- Code generation / nanopb project files — add when firmware starts integrating.

## Shape reminder

- **`meta`** — `owner`, optional `donated_by` (not readings).
- **`payload`** — exactly one of `urban` or `insight`.
- **`location`** — inside the Urban / Insight payload (with measurements), not in `meta`.

## Units

| Field | Unit |
| ----- | ---- |
| `temperature_c` | °C |
| `humidity_pct` | % RH |
| `pressure_pa` | Pa (raw; map/UI may show mmHg) |
| `pm10_ug_m3` / `pm25_ug_m3` | µg/m³ |
| `noise_max_db` / `noise_avg_db` | dB |
| `co2_ppm` | ppm |
| `co` | ppm |
| `o3` / `no2` | ppb |
| `fast_aqi` / `epa_aqi` | dimensionless AQI index |
| `radiation_ur_h` | µR/h |
| `location.lat` / `location.lon` | WGS84 degrees |

Optional metrics may be omitted (proto3 default / unset).

## Encryption

Per-metric CPS ciphertext uses `MetricValue.encrypted` (string starting with `e.`).  
Plain readings use `MetricValue.plain`.

Which metrics are encrypted is a device config concern; the schema only carries the value form.
