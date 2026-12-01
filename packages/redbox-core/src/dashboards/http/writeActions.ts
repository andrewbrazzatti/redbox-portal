import { type ReferenceRequest } from '../../http/actions/reference.js';
import { type ConfigurationWriteInput, type Contract, write } from '../../http/actions/configurationWriteRequest.js';

function saveTarget(
  input: Pick<ConfigurationWriteInput, 'dashboardConfig'>,
  req: ReferenceRequest,
  contract: Contract,
  workflow: boolean
) {
  return write(
    req,
    contract,
    workflow ? 'saveWorkflowTarget' : 'saveViewTarget',
    false,
    true,
    ({ brand, scalar, body, options }) =>
      input.dashboardConfig.saveTargetSettings(
        brand,
        workflow
          ? { kind: 'workflow', recordType: scalar('recordType'), stage: scalar('stage') }
          : { kind: 'view', view: scalar('view'), step: scalar('step') },
        {
          expectedRevision: body.expectedRevision as number,
          settings: body.settings,
          validationFingerprint: body.validationFingerprint as string | undefined,
          acknowledgedWarningIds: body.acknowledgedWarningIds as string[] | undefined,
        },
        options
      )
  );
}
export function saveWorkflowTarget(
  input: Pick<ConfigurationWriteInput, 'dashboardConfig'>,
  req: ReferenceRequest,
  contract: Contract
) {
  return saveTarget(input, req, contract, true);
}
export function saveViewTarget(
  input: Pick<ConfigurationWriteInput, 'dashboardConfig'>,
  req: ReferenceRequest,
  contract: Contract
) {
  return saveTarget(input, req, contract, false);
}
export function validateSettings(
  input: Pick<ConfigurationWriteInput, 'dashboardConfig'>,
  req: ReferenceRequest,
  contract: Contract
) {
  return write(req, contract, 'validateSettings', false, true, ({ brand, body, options }) =>
    input.dashboardConfig.validateTargetSettings(brand, body.target, body.expectedRevision, body.settings, options)
  );
}
export function previewCopy(
  input: Pick<ConfigurationWriteInput, 'dashboardConfig'>,
  req: ReferenceRequest,
  contract: Contract
) {
  return write(req, contract, 'previewCopy', false, true, ({ brand, body, options }) =>
    input.dashboardConfig.previewCopy(
      brand,
      { source: body.source, destinations: body.destinations, groups: body.groups },
      options
    )
  );
}
export function applyCopy(
  input: Pick<ConfigurationWriteInput, 'dashboardConfig'>,
  req: ReferenceRequest,
  contract: Contract
) {
  return write(req, contract, 'applyCopy', false, true, ({ brand, body, options }) =>
    input.dashboardConfig.applyCopy(
      brand,
      {
        source: body.source,
        destinations: body.destinations,
        groups: body.groups,
        expectedRevision: body.expectedRevision as number,
        previewFingerprint: body.previewFingerprint as string,
        acknowledgedWarningIds: body.acknowledgedWarningIds as string[] | undefined,
      },
      options
    )
  );
}
