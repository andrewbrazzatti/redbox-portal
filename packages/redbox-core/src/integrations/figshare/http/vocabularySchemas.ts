import {
  arrayField,
  objectField,
  stringField,
  anyField,
  booleanField,
  integerField,
} from '../../../api-routes/schemas/common.js';

export const taxonomySummarySchema = objectField(
  {
    taxonomyId: stringField('Figshare taxonomy identifier'),
    title: stringField('Display title'),
    categoryCount: integerField('Number of categories in the taxonomy'),
    selectableCount: integerField('Number of selectable categories'),
    missingParentCount: integerField('Categories whose parent is absent from the catalogue'),
  },
  ['taxonomyId', 'title', 'categoryCount', 'selectableCount', 'missingParentCount']
);

export const syncPreviewSummarySchema = objectField({
  added: integerField(),
  changed: integerField(),
  removed: integerField(),
  reappeared: integerField(),
  unchanged: integerField(),
  proposed: integerField(),
  preselected: integerField(),
  unresolved: integerField(),
  historicalWarnings: integerField(),
});

export const syncPreviewSchema = objectField(
  {
    runId: stringField('Synchronisation run identifier'),
    state: stringField('Run state'),
    scope: stringField('Catalogue scope'),
    taxonomyId: stringField('Selected taxonomy'),
    sourceId: stringField('Figshare source identifier').nullable(),
    localVocabularyId: stringField('Local vocabulary identifier').nullable(),
    crosswalkId: stringField('Crosswalk identifier').nullable(),
    createLocalClone: booleanField('Whether an editable clone will be created'),
    baseHash: stringField('Mirror hash the preview was computed against'),
    remoteHash: stringField('Hash of the reviewed remote snapshot'),
    expiresAt: stringField('Preview expiry timestamp'),
    normalizerVersion: stringField('Normalizer version'),
    summary: syncPreviewSummarySchema,
    warnings: arrayField(anyField()),
  },
  ['runId', 'state', 'scope', 'taxonomyId', 'remoteHash', 'expiresAt', 'summary']
);

export const pagedSyncPreviewSchema = objectField(
  {
    runId: stringField(),
    state: stringField(),
    scope: stringField(),
    taxonomyId: stringField(),
    sourceId: stringField().nullable(),
    localVocabularyId: stringField().nullable(),
    crosswalkId: stringField().nullable(),
    createLocalClone: booleanField(),
    baseHash: stringField(),
    remoteHash: stringField(),
    expiresAt: stringField(),
    normalizerVersion: stringField(),
    summary: syncPreviewSummarySchema,
    warnings: arrayField(anyField()),
    page: objectField({
      view: stringField('proposals or diff'),
      records: arrayField(anyField()),
      total: integerField(),
      limit: integerField(),
      offset: integerField(),
    }),
    unresolved: arrayField(anyField()),
  },
  ['runId', 'state', 'page']
);

export const applyResultSchema = objectField(
  {
    runId: stringField(),
    state: stringField(),
    sourceId: stringField(),
    vocabularyId: stringField(),
    localVocabularyId: stringField().nullable(),
    crosswalkId: stringField().nullable(),
    crosswalkRevision: integerField().nullable(),
    categories: objectField({
      created: integerField(),
      updated: integerField(),
      historical: integerField(),
      reappeared: integerField(),
    }),
    mappings: objectField({ created: integerField(), removed: integerField() }),
    cloneCreated: booleanField(),
    appliedAt: stringField(),
  },
  ['runId', 'state', 'sourceId', 'vocabularyId', 'appliedAt']
);

export const figshareSourceSchema = objectField(
  {
    id: stringField(),
    displayName: stringField(),
    scope: stringField(),
    taxonomyId: stringField(),
    vocabularyId: stringField(),
    vocabularyName: stringField(),
    lastSyncedAt: stringField().nullable(),
    archived: booleanField(),
    mirroredCount: integerField(),
    historicalCount: integerField(),
    crosswalkCount: integerField(),
  },
  ['id', 'displayName', 'scope', 'taxonomyId', 'vocabularyId']
);

export const figshareCategorySchema = objectField(
  {
    id: stringField(),
    sourceId: stringField('Figshare category source identifier'),
    categoryId: integerField('Numeric Figshare category identifier'),
    title: stringField(),
    parentSourceId: stringField(),
    selectable: booleanField(),
    historical: booleanField(),
  },
  ['id', 'sourceId', 'categoryId', 'title']
);

export const previewBodySchema = objectField(
  {
    scope: stringField("Catalogue scope: 'public' or 'account'"),
    taxonomyId: stringField('Figshare taxonomy identifier'),
    sourceId: stringField('Existing Figshare source to resynchronise'),
    crosswalkId: stringField('Existing crosswalk to resynchronise'),
    localVocabularyId: stringField('Existing local vocabulary to crosswalk'),
    createLocalClone: booleanField('Create an editable local clone instead'),
    localCloneName: stringField('Clone vocabulary name'),
    localCloneSlug: stringField('Clone vocabulary slug'),
  },
  ['scope', 'taxonomyId']
);

export const applyBodySchema = objectField(
  {
    remoteHash: stringField('Hash of the reviewed remote snapshot'),
    expectedRevision: integerField('Expected crosswalk working revision'),
    approvedProposalIds: arrayField(stringField(), 'Proposal identifiers the administrator approved'),
    manualMappings: arrayField(
      objectField({
        localEntryId: stringField(),
        localEntryKey: stringField('Remote sourceId when the local entry is created by this run'),
        figshareSourceIds: arrayField(stringField()),
      }),
      'Manually added mapping targets'
    ),
  },
  ['remoteHash']
);
