/** Bind input ports offline without invoking getters that borrow initialized modules. */
export const combineHttpInputs = <A extends object, B extends object>(a: A, b: B): A & B =>
  Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(a), ...Object.getOwnPropertyDescriptors(b) }) as A &
    B;
