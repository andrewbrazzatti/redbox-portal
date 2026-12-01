import { combineHttpInputs } from '../../http/bindingInputs.js';
import { bindControllerFactory } from '../../http/controllers.js';
import {
  apiBrandingController,
  apiBrandingUploadController,
  brandingAppController,
  brandingAppUploadController,
  brandingAssetController,
  brandingController,
} from './controllers.js';
import type { BrandingDelivery } from './brandingDelivery.js';
import type { BrandingOperationsInput } from './brandingOperations.js';
import type { BrandingUploadInput } from './brandingUploads.js';

export function bindBrandingControllers(
  input: BrandingOperationsInput,
  delivery?: { readonly delivery: BrandingDelivery },
  uploads?: BrandingUploadInput
) {
  return [
    uploads
      ? bindControllerFactory(apiBrandingUploadController, combineHttpInputs(input, { uploads }))
      : bindControllerFactory(apiBrandingController, input),
    uploads
      ? bindControllerFactory(brandingAppUploadController, combineHttpInputs(input, { uploads }))
      : bindControllerFactory(brandingAppController, input),
    delivery
      ? bindControllerFactory(brandingAssetController, combineHttpInputs(input, delivery))
      : bindControllerFactory(brandingController, input),
  ];
}
