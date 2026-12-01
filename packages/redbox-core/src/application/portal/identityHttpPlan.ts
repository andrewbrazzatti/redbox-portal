import type { BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { PortalApplicationContext } from './application.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { apiAdminOperationsController } from '../../configuration/http/adminController.js';
import { bindIdentityAdministrationControllers } from '../../identity/http/bindings.js';
import { bindSiemAdministrationController } from '../../integrations/siem/http/bindings.js';
import { portalReadHttpInputs } from './readHttpPlan.js';
import type { BrandingDeliveryCache } from '../../branding/http/brandingDeliveryCache.js';

export function portalIdentityHttpInputs(portal: PortalApplicationContext, invalidateAssets: () => void) {
  const { data, config, log, providers } = portal;
  const users = {
    get users() {
      return data.users.get();
    },
    get roles() {
      return data.reference.roles.get();
    },
    hiddenRoles: config.auth.hiddenRoles,
    hiddenUsers: config.auth.hiddenUsers,
    log,
  };
  const administration = {
    get settings() {
      return data.reference.appConfigs.get();
    },
    get forwarding() {
      return providers.siem.get();
    },
    reloadTranslations: () => data.reference.translation.get().bootstrap(),
    invalidateAssets,
    audit: (
      actor: { id: string; username: string },
      action: string,
      context: { brandId: string; configKey?: string }
    ) => data.users.get().addUserAuditEvent({ ...actor }, action, context),
    log,
  };
  return { users, administration };
}
export function portalIdentityControllers(
  portal: PortalApplicationContext,
  selected: ReadonlySet<string>,
  cache: BrandingDeliveryCache,
  browser?: BrowserPageBinding
) {
  const inputs = portalIdentityHttpInputs(portal, () => cache.invalidate());
  const reads = portalReadHttpInputs(portal).queries;

  const bindings = [
    ...bindIdentityAdministrationControllers(inputs.users, browser),
    bindControllerFactory(apiAdminOperationsController, inputs.administration),
    bindSiemAdministrationController(inputs.administration, reads),
  ].filter(binding => selected.has(binding.factory.name));
  return { controllers: bindings.map(binding => binding.factory), bindings };
}
