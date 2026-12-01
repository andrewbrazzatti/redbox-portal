import { bindControllerFactory } from '../../../http/controllers.js';
import type { SiemWritesInput } from './writeActions.js';
import type { ApiSiemReadControllerInput } from './readController.js';
import { apiSiemAdministrationController, type ApiSiemAdministrationControllerInput } from './adminController.js';

export function bindSiemAdministrationController(administration: SiemWritesInput, reads: ApiSiemReadControllerInput) {
  const siem: ApiSiemAdministrationControllerInput = {
    log: administration.log,
    audit: administration.audit,
    get settings() {
      return administration.settings;
    },
    get forwarding() {
      return administration.forwarding;
    },
    get siem() {
      return reads.siem;
    },
    siemConfig: reads.siemConfig,
  };

  return bindControllerFactory(apiSiemAdministrationController, siem);
}
