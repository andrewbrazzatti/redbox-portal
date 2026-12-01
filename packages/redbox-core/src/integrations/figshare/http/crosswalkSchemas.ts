import { objectField, stringField, booleanField, integerField } from '../../../api-routes/schemas/common.js';

export const crosswalkSchema = objectField(
  {
    id: stringField(),
    name: stringField(),
    status: stringField('draft, approved or archived'),
    workingRevision: integerField(),
    approvedRevision: integerField().nullable(),
    approvedAt: stringField(),
    approvedBy: stringField(),
    localVocabularyId: stringField(),
    localVocabularyName: stringField(),
    figshareSourceId: stringField(),
    figshareSourceName: stringField(),
    scope: stringField(),
    taxonomyId: stringField(),
    approvedMappingCount: integerField(),
    workingMappingCount: integerField(),
    historicalTargetCount: integerField(),
  },
  ['id', 'name', 'status', 'workingRevision', 'localVocabularyId', 'figshareSourceId']
);

export const mappingSchema = objectField(
  {
    id: stringField(),
    revision: integerField(),
    status: stringField(),
    matchType: stringField(),
    localEntryId: stringField(),
    localLabel: stringField(),
    localValue: stringField(),
    figshareCategoryId: stringField(),
    figshareSourceId: stringField(),
    figshareCategoryNumber: integerField().nullable(),
    historical: booleanField(),
    approvedAt: stringField().nullable(),
    approvedBy: stringField().nullable(),
  },
  ['id', 'revision', 'status', 'matchType', 'localEntryId', 'figshareCategoryId']
);

export const localEntrySchema = objectField(
  {
    id: stringField(),
    label: stringField(),
    value: stringField(),
    identifier: stringField(),
    historical: booleanField(),
    targetCount: integerField('Targets already mapped in the requested revision'),
  },
  ['id', 'label', 'value', 'targetCount']
);

export const usageSchema = objectField(
  {
    brandName: stringField(),
    configKey: stringField(),
    bindingPath: stringField(),
    outputs: stringField(),
    sourceVocabularyId: stringField(),
  },
  ['brandName', 'configKey', 'bindingPath']
);
