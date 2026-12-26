import type { Persistence, ReactNativeAsyncStorage } from "firebase/auth";

// Firebase v13 only exposes getReactNativePersistence in the react-native
// export condition at runtime; TS resolves the browser "types" entry, so we
// declare it here for typecheck. Metro picks the correct RN build at runtime.
declare module "firebase/auth" {
  export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
