import type { AppConfigs } from '../AppConfigs.js';
import type { I18nEntries } from '../../translations/I18nEntries.js';
import type { Forms } from '../../forms/Forms.js';

export interface ConfigurationReadInput {
  readonly appConfigs: Pick<AppConfigs, 'getAppConfigByBrandAndKey' | 'hasConfigOverride' | 'getAppConfigForm'>;
  readonly translations: Pick<I18nEntries, 'listEntries' | 'getEntry' | 'getBundle'>;
  readonly forms: Pick<Forms, 'listForms' | 'getFormByName' | 'toPublicForm' | 'discoverValidationOperations'>;
  readonly loadRecord: import('../../forms/RecordValidation.js').RecordValidationServiceDependencies['loadRecord'];
}
