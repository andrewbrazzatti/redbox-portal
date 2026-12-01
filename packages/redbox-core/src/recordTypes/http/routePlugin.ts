import type { FastifyReply, FastifyRequest } from 'fastify';
import { defineRoutePlugin } from '../../http/fastify/routePlugins.js';
import { referenceRead } from '../../http/fastify/referenceReads.js';
import { getRecordTypeRoute, listRecordTypesRoute } from '../../http/routes.js';
import { getRecordType, listRecordTypes, type RecordTypeReadInput } from './recordTypeReads.js';

export function handleGetRecordType(input: RecordTypeReadInput, request: FastifyRequest, reply: FastifyReply) {
  return referenceRead(request, reply, (facts, valid) => getRecordType(input, facts, valid));
}

export function handleListRecordTypes(input: RecordTypeReadInput, request: FastifyRequest, reply: FastifyReply) {
  return referenceRead(request, reply, facts => listRecordTypes(input, facts));
}

/** The same Zod declarations validate the request and describe the public API. */
export const recordTypeRoutePlugin = defineRoutePlugin<RecordTypeReadInput>({
  preHandler: ({ nocache, brandingandportal, iswebserviceauthenticated, brandactor, checkauth }) => [
    nocache,
    brandingandportal,
    iswebserviceauthenticated,
    brandactor,
    checkauth,
  ],
  routes: [
    {
      api: getRecordTypeRoute,
      handler: input => (request, reply) => handleGetRecordType(input, request, reply),
    },
    {
      api: listRecordTypesRoute,
      handler: input => (request, reply) => handleListRecordTypes(input, request, reply),
    },
  ],
});
