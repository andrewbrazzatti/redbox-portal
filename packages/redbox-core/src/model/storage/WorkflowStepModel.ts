import {RecordTypeModel} from './RecordTypeModel.js';
import {FormAttributes} from '../../persistence/rows/index.js';
export interface WorkflowStepModel {
    name: string;
    form: FormAttributes;
    config: unknown;
    starting: boolean;
    recordType: RecordTypeModel;
    hidden: boolean;
  }