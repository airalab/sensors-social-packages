// Main entry point for @sensors-social/codec package

// Export codec helpers
export * from './codec';

// Export new helper functions
export * from './helpers';

// Re-export protobuf types
export type { Meta, EncryptedData } from './gen/common_pb';
export type { Location } from './gen/common_pb';
export { MetaSchema, EncryptedDataSchema } from './gen/common_pb';
export { LocationSchema } from './gen/common_pb';

export type { Urban, UrbanPayload, UrbanProtected } from './gen/urban_pb';
export {
  UrbanSchema,
  UrbanPayloadSchema,
  UrbanProtectedSchema,
} from './gen/urban_pb';

export type {
  Insight,
  InsightPayload,
  InsightProtected,
} from './gen/insight_pb';
export {
  InsightSchema,
  InsightPayloadSchema,
  InsightProtectedSchema,
} from './gen/insight_pb';

export type { Message } from './gen/message_pb';
export { MessageSchema } from './gen/message_pb';

export type { SignedEnvelope } from './gen/envelope_pb';
export { SignedEnvelopeSchema } from './gen/envelope_pb';

// Re-export @bufbuild/protobuf functions for convenience
export { create, toBinary, fromBinary } from '@bufbuild/protobuf';
