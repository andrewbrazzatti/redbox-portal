import { bindControllerFactory } from '../../../http/controllers.js';
import {
  apiFigshareCrosswalkController,
  apiFigshareVocabularyController,
  type ApiFigshareCrosswalkControllerInput,
} from './controllers.js';

export function bindFigshareControllers(input: ApiFigshareCrosswalkControllerInput) {
  return [
    bindControllerFactory(apiFigshareCrosswalkController, input),
    bindControllerFactory(apiFigshareVocabularyController, input),
  ];
}
