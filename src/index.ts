// Main entry point for @sensors-social/codec package
// Re-exports generated protobuf types

// Export all generated proto types
export * from '../gen/common_pb';
export * from '../gen/urban_pb';
export * from '../gen/insight_pb';
export * from '../gen/message_pb';
export * from '../gen/envelope_pb';

// Convenience re-exports for common types
import * as common from '../gen/common_pb';
import * as urban from '../gen/urban_pb';
import * as insight from '../gen/insight_pb';
import * as message from '../gen/message_pb';
import * as envelope from '../gen/envelope_pb';

// Common types
export const Location = common.Location;
export const Meta = common.Meta;
export const EncryptedData = common.EncryptedData;

// Individual sensor messages (contains one sensor reading via oneof)
export const Urban = urban.Urban;
export const Insight = insight.Insight;

// Payload containers (public/protected sections)
export const UrbanPayload = urban.UrbanPayload;
export const InsightPayload = insight.InsightPayload;

// Protected message containers (for encryption)
export const UrbanProtected = urban.UrbanProtected;
export const InsightProtected = insight.InsightProtected;

// Root message
export const Message = message.Message;

// HTTP transport envelope
export const SignedEnvelope = envelope.SignedEnvelope;
