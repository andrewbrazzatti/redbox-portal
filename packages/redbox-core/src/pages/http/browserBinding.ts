import { type PageControllerInput } from './pageController.js';
import type { NativeAuthenticationActions } from '../../authentication/http/authentication.js';

export interface BrowserPageBinding {
  readonly pages: PageControllerInput;
  readonly authentication: NativeAuthenticationActions;
}

/** Preserve lazy domain getters when binding a browser controller. */
export function combineBrowserInput<T extends object>(
  input: T,
  browser: BrowserPageBinding
): T & { readonly browser: BrowserPageBinding } {
  return Object.defineProperties({ browser }, Object.getOwnPropertyDescriptors(input)) as T & {
    readonly browser: BrowserPageBinding;
  };
}
