import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { referenceRead } from '../../http/fastify/referenceReads.js';
import { dashboardReadError } from '../../http/actions/reference.js';
import type { MetadataReadInput } from '../../records/http/referenceInput.js';
import { getLanguages, getNamespace, listEntriesApp, getBundleApp } from './browserReads.js';
import type { ConfigurationReadInput } from '../../configuration/http/readInput.js';
import { listEntries, getEntry, getBundle } from './readActions.js';

export interface TranslationControllerInput extends Pick<ConfigurationReadInput, 'translations'> {}
export class TranslationController {
  constructor(protected readonly input: TranslationControllerInput) {}
  async listEntries(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, valid) => listEntries(this.input, facts, valid));
  }
  async getEntry(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, valid) => getEntry(this.input, facts, valid));
  }
  async getBundle(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, valid) => getBundle(this.input, facts, valid));
  }
}
export const translationController = defineController({
  name: 'webservice/TranslationController',
  actions: ['listEntries', 'getEntry', 'getBundle'],
  create: (input: TranslationControllerInput) => new TranslationController(input),
});

export interface BrowserTranslationControllerInput extends Pick<MetadataReadInput, 'translations'> {}
export class BrowserTranslationController {
  constructor(protected readonly input: BrowserTranslationControllerInput) {}
  async getLanguages(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getLanguages(this.input, facts), dashboardReadError);
  }
  async getNamespace(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getNamespace(this.input, facts), dashboardReadError);
  }
  async listEntriesApp(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => listEntriesApp(this.input, facts), dashboardReadError);
  }
  async getBundleApp(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getBundleApp(this.input, facts), dashboardReadError);
  }
}
export const browserTranslationController = defineController({
  name: 'TranslationController',
  actions: ['getLanguages', 'getNamespace', 'listEntriesApp', 'getBundleApp'],
  create: (input: BrowserTranslationControllerInput) => new BrowserTranslationController(input),
});
