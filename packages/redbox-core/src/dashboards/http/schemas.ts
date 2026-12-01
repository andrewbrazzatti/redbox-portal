import {
  arrayField,
  objectField,
  responseField,
  stringField,
  anyField,
  booleanField,
  integerField,
} from '../../api-routes/schemas/common.js';

export const controller = 'webservice/DashboardConfigController';
export const tags = ['DashboardConfig'];

export const targetField = objectField(
  {
    kind: stringField('"workflow" or "view"'),
    recordType: stringField('Record type name (workflow targets)'),
    stage: stringField('Workflow stage name (workflow targets)'),
    view: stringField('Dashboard view name (view targets)'),
    step: stringField('Dashboard view step name (view targets)'),
  },
  ['kind'],
  'Dashboard target: { kind: "workflow", recordType, stage } or { kind: "view", view, step }'
);

export const settingsField = objectField(
  {
    searchable: booleanField('Show the search box (workflow stage dashboards)'),
    showStageTitle: booleanField('Show the stage title heading'),
    tableConfig: objectField(
      {
        rowConfig: arrayField(anyField('Column'), 'Columns, including templates and column sorting'),
        rowRulesConfig: arrayField(anyField('Rule set'), 'Named row action rule sets'),
        groupRowConfig: arrayField(anyField('Group row column'), 'Group row columns'),
        groupRowRulesConfig: arrayField(anyField('Rule set'), 'Named group row rule sets'),
        formatRules: objectField(
          {
            filterBy: anyField('Editable record filter'),
            queryFilters: anyField('Search filter fields keyed by record type'),
            sortBy: stringField(
              'Overall sort used when no column declares a sort, e.g. "metaMetadata.lastSaveDate:-1"'
            ),
            groupBy: stringField('"", "groupedByRelationships" or "groupedByRecordType"'),
            sortGroupBy: arrayField(anyField('Group level'), 'Group levels'),
          },
          [],
          'Filtering, sorting and grouping',
          true
        ),
      },
      ['rowConfig', 'rowRulesConfig', 'groupRowConfig', 'groupRowRulesConfig', 'formatRules'],
      'Table settings',
      true
    ),
  },
  ['searchable', 'showStageTitle', 'tableConfig'],
  'Complete, independent dashboard settings for one target',
  true
);

export const copyGroupsField = arrayField(
  stringField('columnsAndActions | filtersAndSearch | grouping | all'),
  'Settings groups to copy. Selected groups replace the destination values completely.'
);

export const dataResponse = (description: string) =>
  responseField(objectField({ data: anyField(description) }, ['data'], description, true), description);

export const errorsDescription =
  '400 invalid request or settings; 404 target not available in this brand; 409 stale revision/preview or warnings that must be acknowledged (findings in meta); 503 configuration not initialised or migration incomplete.';

export const workflowParams = objectField(
  { recordType: stringField('Record type name'), stage: stringField('Workflow stage name') },
  ['recordType', 'stage']
);
export const viewParams = objectField(
  { view: stringField('Dashboard view name'), step: stringField('Dashboard view step name') },
  ['view', 'step']
);

export const saveBody = objectField(
  {
    expectedRevision: integerField('Brand configuration revision the settings were based on'),
    settings: settingsField,
    validationFingerprint: stringField('Fingerprint from a validation response; required when acknowledging warnings'),
    acknowledgedWarningIds: arrayField(stringField('Warning id'), 'Warnings the administrator reviewed'),
  },
  ['expectedRevision', 'settings'],
  "Replace one target's complete settings"
);

export const copyBody = objectField(
  { source: targetField, destinations: arrayField(targetField, 'Destination targets'), groups: copyGroupsField },
  ['source', 'destinations', 'groups'],
  'Bulk copy request'
);

export const applyBody = objectField(
  {
    source: targetField,
    destinations: arrayField(targetField, 'Destination targets'),
    groups: copyGroupsField,
    expectedRevision: integerField('Revision returned by the preview'),
    previewFingerprint: stringField('Fingerprint returned by the preview'),
    acknowledgedWarningIds: arrayField(stringField('Warning id'), 'Reviewed warnings'),
  },
  ['source', 'destinations', 'groups', 'expectedRevision', 'previewFingerprint'],
  'Apply a reviewed copy preview atomically'
);

export const jsonBody = (schema: ReturnType<typeof objectField>) => ({
  required: true,
  content: { 'application/json': { schema } },
});

export const retiredDescription =
  'Retired: dashboard profiles, defaults and overrides were replaced by independent per-target settings. Returns 410 with code "legacy-operation-retired".';
