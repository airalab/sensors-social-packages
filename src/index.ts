// Main entry point for @sensors-social/codec package

// Export codec helpers
export * from './codec';

// Export wrappers at top level (without Wrapper suffix)
export {
  MetaWrapper as Meta,
  LocationWrapper as Location,
  EncryptedDataWrapper as EncryptedData,
  MessageWrapper as Message,
  SignedEnvelopeWrapper as SignedEnvelope
} from './wrappers';

// Re-export raw protobuf types in pb namespace
import * as common_pb from '../gen/common_pb';
import * as urban_pb from '../gen/urban_pb';
import * as insight_pb from '../gen/insight_pb';
import * as message_pb from '../gen/message_pb';
import * as envelope_pb from '../gen/envelope_pb';

export const pb = {
  // Common types
  Meta: common_pb.Meta,
  Location: common_pb.Location,
  EncryptedData: common_pb.EncryptedData,
  
  // Individual sensor messages
  Urban: urban_pb.Urban,
  Insight: insight_pb.Insight,
  
  // Payload containers
  UrbanPayload: urban_pb.UrbanPayload,
  InsightPayload: insight_pb.InsightPayload,
  
  // Protected message containers
  UrbanProtected: urban_pb.UrbanProtected,
  InsightProtected: insight_pb.InsightProtected,
  
  // Root message
  Message: message_pb.Message,
  
  // HTTP transport envelope
  SignedEnvelope: envelope_pb.SignedEnvelope
};

// Re-export frequently used protobuf types for convenience (for adding sensor data)
export { Urban, UrbanPayload, UrbanProtected } from '../gen/urban_pb';
export { Insight, InsightPayload, InsightProtected } from '../gen/insight_pb';
