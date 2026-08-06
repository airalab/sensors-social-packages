// Main entry point for @sensors-social/codec package
// Re-exports generated protobuf types

// Export all generated proto types
export * from '../gen/common_pb';
export * from '../gen/urban_pb';
export * from '../gen/insight_pb';
export * from '../gen/message_pb';

// Convenience re-exports for common types
import * as common from '../gen/common_pb';
import * as urban from '../gen/urban_pb';
import * as insight from '../gen/insight_pb';
import * as message from '../gen/message_pb';

// Common types
export const Location = common.Location;
export const Meta = common.Meta;
export const EncryptedData = common.EncryptedData;

// Device types
export const Urban = urban.Urban;
export const UrbanV1 = urban.UrbanV1;
export const Insight = insight.Insight;
export const InsightV1 = insight.InsightV1;

// Root message
export const Message = message.Message;
