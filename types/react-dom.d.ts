// The installed project has React types but no react-dom declarations.
// Keep the declaration scoped to the public API used by FooterMenu.
declare module "react-dom" {
  export function flushSync<T>(callback: () => T): T;
}
