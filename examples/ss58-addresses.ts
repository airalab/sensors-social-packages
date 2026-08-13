/**
 * Example: Using @polkadot/util-crypto for SS58 address conversion
 *
 * Install: npm install @polkadot/util-crypto @polkadot/util
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */

import { encodeAddress, decodeAddress } from '@polkadot/util-crypto';
import { create, toBinary } from '@bufbuild/protobuf';
import {
  MessageSchema,
  MetaSchema,
} from '@buf/airalab_sensors-social-proto.bufbuild_es/core/v1/message_pb';
import { UrbanSchema } from '@buf/airalab_sensors-social-proto.bufbuild_es/device/v1/urban_pb';

// Robonomics Network uses SS58 format 32
const SS58_FORMAT = 32;

// Convert SS58 address to bytes for protobuf
function ss58ToBytes(address: string): Uint8Array {
  return decodeAddress(address);
}

// Convert bytes back to SS58 address
function bytesToSs58(bytes: Uint8Array): string {
  return encodeAddress(bytes, SS58_FORMAT);
}

// Example: Create message with SS58 address
const ownerAddress = '4CvP46mxFm54eBbTMFayHK7n38MaXo7gCbq7KCHSd28xrWSJ';

const msg = create(MessageSchema, {
  metadata: create(MetaSchema, {
    owner: ss58ToBytes(ownerAddress),
  }),
  payload: {
    case: 'urban',
    value: create(UrbanPayloadSchema, {
      public: [],
    }),
  },
});

const bytes = toBinary(MessageSchema, msg);
console.log(`Encoded message: ${bytes.length} bytes`);

// Read the address back
const decodedAddress = bytesToSs58(msg.metadata!.owner);
console.log(`Owner address: ${decodedAddress}`);
console.log(`Addresses match: ${decodedAddress === ownerAddress}`);
