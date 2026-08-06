/**
 * High-level wrappers for protobuf-generated types.
 * Wrappers extend protobuf types and accept both raw bytes and encoded strings (SS58, base64)
 * providing maximum flexibility while maintaining full protobuf compatibility.
 */

import * as proto from '../gen/message_pb';
import * as envelope_pb from '../gen/envelope_pb';
import * as common_pb from '../gen/common_pb';
import * as urban_pb from '../gen/urban_pb';
import * as insight_pb from '../gen/insight_pb';
import {
  MetaCodec,
  EnvelopeCodec,
  EncryptedDataCodec,
  bytesToBase64,
  base64ToBytes,
  timestampToIso,
  isoToTimestamp,
  ss58ToBytes,
  bytesToSs58
} from './codec';

/**
 * Wrapper for Meta (metadata) protobuf message
 * Extends the protobuf type for full compatibility
 * Accepts both Uint8Array and SS58 string for owner field
 */
export class MetaWrapper extends common_pb.Meta {
  constructor() {
    super();
  }

  /**
   * Set owner - accepts both Uint8Array and SS58 address string
   */
  setOwner(value: Uint8Array | string): MetaWrapper {
    if (typeof value === 'string') {
      // SS58 address string
      super.setOwner(new TextEncoder().encode(value));
    } else {
      super.setOwner(value);
    }
    return this;
  }

  /**
   * Get owner as SS58 address string
   */
  getOwnerAddress(): string {
    return MetaCodec.getOwnerAddress(this);
  }

  /**
   * Convenience property for owner as SS58 string
   */
  get owner(): string {
    return this.getOwnerAddress();
  }

  set owner(address: string) {
    this.setOwner(address);
  }

  toJSON(): { owner: string } {
    return {
      owner: this.owner
    };
  }

  static fromJSON(json: { owner: string }): MetaWrapper {
    const wrapper = new MetaWrapper();
    wrapper.owner = json.owner;
    return wrapper;
  }
}

/**
 * Wrapper for Location protobuf message
 * Extends the protobuf type for full compatibility
 */
export class LocationWrapper extends common_pb.Location {
  constructor() {
    super();
  }

  get lat(): number {
    return this.getLat();
  }

  set lat(value: number) {
    this.setLat(value);
  }

  get lon(): number {
    return this.getLon();
  }

  set lon(value: number) {
    this.setLon(value);
  }

  get heightM(): number {
    return this.getHeightM();
  }

  set heightM(value: number) {
    this.setHeightM(value);
  }

  toJSON(): { lat: number; lon: number; height_m: number } {
    return {
      lat: this.lat,
      lon: this.lon,
      height_m: this.heightM
    };
  }

  static fromJSON(json: { lat: number; lon: number; height_m: number }): LocationWrapper {
    const wrapper = new LocationWrapper();
    wrapper.lat = json.lat;
    wrapper.lon = json.lon;
    wrapper.heightM = json.height_m;
    return wrapper;
  }
}

/**
 * Wrapper for EncryptedData protobuf message
 * Extends the protobuf type for full compatibility
 * Accepts both Uint8Array and encoded strings (SS58 for from, base64 for nonce/ciphertext)
 */
export class EncryptedDataWrapper extends common_pb.EncryptedData {
  constructor() {
    super();
  }

  get version(): number {
    return this.getVersion();
  }

  set version(value: number) {
    this.setVersion(value);
  }

  get algorithm(): string {
    return this.getAlgorithm();
  }

  set algorithm(value: string) {
    this.setAlgorithm(value);
  }

  /**
   * Set from - accepts both Uint8Array and SS58 address string
   */
  setFrom(value: Uint8Array | string): EncryptedDataWrapper {
    if (typeof value === 'string') {
      // SS58 address string
      super.setFrom(new TextEncoder().encode(value));
    } else {
      super.setFrom(value);
    }
    return this;
  }

  /**
   * Get from as SS58 address string
   */
  getFromAddress(): string {
    return EncryptedDataCodec.getFromAddress(this);
  }

  /**
   * Convenience property for from as SS58 string
   */
  get from(): string {
    return this.getFromAddress();
  }

  set from(address: string) {
    this.setFrom(address);
  }

  /**
   * Set nonce - accepts both Uint8Array and base64 string
   */
  setNonce(value: Uint8Array | string): EncryptedDataWrapper {
    if (typeof value === 'string') {
      // Base64 string
      super.setNonce(base64ToBytes(value));
    } else {
      super.setNonce(value);
    }
    return this;
  }

  /**
   * Get nonce as base64 string
   */
  getNonceBase64(): string {
    return EncryptedDataCodec.getNonceBase64(this);
  }

  /**
   * Convenience property for nonce as base64 string
   */
  get nonce(): string {
    return this.getNonceBase64();
  }

  set nonce(base64: string) {
    this.setNonce(base64);
  }

  /**
   * Set ciphertext - accepts both Uint8Array and base64 string
   */
  setCiphertext(value: Uint8Array | string): EncryptedDataWrapper {
    if (typeof value === 'string') {
      // Base64 string
      super.setCiphertext(base64ToBytes(value));
    } else {
      super.setCiphertext(value);
    }
    return this;
  }

  /**
   * Get ciphertext as base64 string
   */
  getCiphertextBase64(): string {
    return EncryptedDataCodec.getCiphertextBase64(this);
  }

  /**
   * Convenience property for ciphertext as base64 string
   */
  get ciphertext(): string {
    return this.getCiphertextBase64();
  }

  set ciphertext(base64: string) {
    this.setCiphertext(base64);
  }

  toJSON(): {
    version: number;
    algorithm: string;
    from: string;
    nonce: string;
    ciphertext: string;
  } {
    return {
      version: this.version,
      algorithm: this.algorithm,
      from: this.from,
      nonce: this.nonce,
      ciphertext: this.ciphertext
    };
  }

  static fromJSON(json: {
    version: number;
    algorithm: string;
    from: string;
    nonce: string;
    ciphertext: string;
  }): EncryptedDataWrapper {
    const wrapper = new EncryptedDataWrapper();
    wrapper.version = json.version;
    wrapper.algorithm = json.algorithm;
    wrapper.from = json.from;
    wrapper.nonce = json.nonce;
    wrapper.ciphertext = json.ciphertext;
    return wrapper;
  }
}

/**
 * Wrapper for Message protobuf message
 * Extends the protobuf type for full compatibility
 */
export class MessageWrapper extends proto.Message {
  constructor() {
    super();
  }

  get metadata(): MetaWrapper | undefined {
    const meta = this.getMetadata();
    if (!meta) return undefined;
    
    // If already a wrapper, return as is
    if (meta instanceof MetaWrapper) {
      return meta;
    }
    
    // Convert to wrapper
    const wrapper = new MetaWrapper();
    wrapper.setOwner(meta.getOwner_asU8());
    return wrapper;
  }

  set metadata(wrapper: MetaWrapper | common_pb.Meta | undefined) {
    if (!wrapper) return;
    
    if (wrapper instanceof MetaWrapper || wrapper instanceof common_pb.Meta) {
      this.setMetadata(wrapper);
    }
  }

  static deserializeBinary(bytes: Uint8Array): MessageWrapper {
    const base = proto.Message.deserializeBinary(bytes);
    const wrapper = new MessageWrapper();
    
    // Copy all fields from base
    if (base.hasMetadata()) {
      wrapper.setMetadata(base.getMetadata()!);
    }
    if (base.hasUrban()) {
      wrapper.setUrban(base.getUrban()!);
    }
    if (base.hasInsight()) {
      wrapper.setInsight(base.getInsight()!);
    }
    
    return wrapper;
  }

  static fromJSON(json: any): MessageWrapper {
    const wrapper = new MessageWrapper();
    
    if (json.metadata) {
      wrapper.metadata = MetaWrapper.fromJSON(json.metadata);
    }

    // Note: Urban and Insight payloads would need their own wrappers for full JSON support
    // This is a simplified version
    
    return wrapper;
  }
}

/**
 * Wrapper for SignedEnvelope protobuf message
 * Extends the protobuf type for full compatibility
 * Accepts both Uint8Array and encoded strings for all byte fields
 */
export class SignedEnvelopeWrapper extends envelope_pb.SignedEnvelope {
  constructor() {
    super();
  }

  /**
   * Set sensor_id - accepts both Uint8Array and SS58 address string
   */
  setSensorId(value: Uint8Array | string): SignedEnvelopeWrapper {
    if (typeof value === 'string') {
      // SS58 address string
      super.setSensorId(new TextEncoder().encode(value));
    } else {
      super.setSensorId(value);
    }
    return this;
  }

  /**
   * Get sensor_id as SS58 address string
   */
  getSensorIdAddress(): string {
    return EnvelopeCodec.getSensorIdAddress(this);
  }

  /**
   * Convenience property for sensor_id as SS58 string
   */
  get sensorId(): string {
    return this.getSensorIdAddress();
  }

  set sensorId(address: string) {
    this.setSensorId(address);
  }

  /**
   * Set timestamp - accepts both number (ms) and ISO string
   */
  setTimestamp(value: number | string): SignedEnvelopeWrapper {
    if (typeof value === 'string') {
      // ISO timestamp string
      super.setTimestamp(isoToTimestamp(value));
    } else {
      super.setTimestamp(value);
    }
    return this;
  }

  /**
   * Get timestamp as ISO string
   */
  getTimestampIso(): string {
    return EnvelopeCodec.getTimestampIso(this);
  }

  /**
   * Convenience property for timestamp as ISO string
   */
  get timestamp(): string {
    return this.getTimestampIso();
  }

  set timestamp(iso: string) {
    this.setTimestamp(iso);
  }

  get timestampMs(): number {
    return this.getTimestamp();
  }

  set timestampMs(ms: number) {
    super.setTimestamp(ms);
  }

  /**
   * Set nonce - accepts both Uint8Array and base64 string
   */
  setNonce(value: Uint8Array | string): SignedEnvelopeWrapper {
    if (typeof value === 'string') {
      // Base64 string
      super.setNonce(base64ToBytes(value));
    } else {
      super.setNonce(value);
    }
    return this;
  }

  /**
   * Get nonce as base64 string
   */
  getNonceBase64(): string {
    return EnvelopeCodec.getNonceBase64(this);
  }

  /**
   * Convenience property for nonce as base64 string
   */
  get nonce(): string {
    return this.getNonceBase64();
  }

  set nonce(base64: string) {
    this.setNonce(base64);
  }

  /**
   * Set signature - accepts both Uint8Array and base64 string
   */
  setSignature(value: Uint8Array | string): SignedEnvelopeWrapper {
    if (typeof value === 'string') {
      // Base64 string
      super.setSignature(base64ToBytes(value));
    } else {
      super.setSignature(value);
    }
    return this;
  }

  /**
   * Get signature as base64 string
   */
  getSignatureBase64(): string {
    return EnvelopeCodec.getSignatureBase64(this);
  }

  /**
   * Convenience property for signature as base64 string
   */
  get signature(): string {
    return this.getSignatureBase64();
  }

  set signature(base64: string) {
    this.setSignature(base64);
  }

  /**
   * Set message - accepts both Uint8Array and base64 string
   */
  setMessage(value: Uint8Array | string): SignedEnvelopeWrapper {
    if (typeof value === 'string') {
      // Base64 string
      super.setMessage(base64ToBytes(value));
    } else {
      super.setMessage(value);
    }
    return this;
  }

  /**
   * Get message as base64 string
   */
  getMessageBase64(): string {
    return EnvelopeCodec.getMessageBase64(this);
  }

  /**
   * Convenience property for message as base64 string
   */
  get message(): string {
    return this.getMessageBase64();
  }

  set message(base64: string) {
    this.setMessage(base64);
  }

  getMessageBytes(): Uint8Array {
    return this.getMessage_asU8();
  }

  setMessageBytes(bytes: Uint8Array): void {
    super.setMessage(bytes);
  }

  getDecodedMessage(): MessageWrapper {
    const msg = proto.Message.deserializeBinary(this.getMessageBytes());
    const wrapper = new MessageWrapper();
    
    // Copy all fields from deserialized message
    if (msg.hasMetadata()) {
      wrapper.setMetadata(msg.getMetadata()!);
    }
    if (msg.hasUrban()) {
      wrapper.setUrban(msg.getUrban()!);
    }
    if (msg.hasInsight()) {
      wrapper.setInsight(msg.getInsight()!);
    }
    
    return wrapper;
  }

  setEncodedMessage(message: proto.Message | MessageWrapper): void {
    this.setMessageBytes(message.serializeBinary());
  }

  toJSON(): {
    sensor_id: string;
    timestamp: string;
    nonce: string;
    signature: string;
    message: string;
  } {
    return {
      sensor_id: this.sensorId,
      timestamp: this.timestamp,
      nonce: this.nonce,
      signature: this.signature,
      message: this.message
    };
  }

  static deserializeBinary(bytes: Uint8Array): SignedEnvelopeWrapper {
    const base = envelope_pb.SignedEnvelope.deserializeBinary(bytes);
    const wrapper = new SignedEnvelopeWrapper();
    
    // Copy all fields from base - use parent class method for message
    wrapper.setSensorId(base.getSensorId_asU8());
    wrapper.setTimestamp(base.getTimestamp());
    wrapper.setNonce(base.getNonce_asU8());
    wrapper.setSignature(base.getSignature_asU8());
    wrapper.setMessageBytes(base.getMessage_asU8());
    
    return wrapper;
  }

  static fromJSON(json: {
    sensor_id: string;
    timestamp: string;
    nonce: string;
    signature: string;
    message: string;
  }): SignedEnvelopeWrapper {
    const wrapper = new SignedEnvelopeWrapper();
    wrapper.sensorId = json.sensor_id;
    wrapper.timestamp = json.timestamp;
    wrapper.nonce = json.nonce;
    wrapper.signature = json.signature;
    wrapper.message = json.message;
    return wrapper;
  }
}
