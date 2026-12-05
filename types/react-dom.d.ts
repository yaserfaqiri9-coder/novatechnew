// The installed project has React types but no react-dom declarations.
// Keep declarations scoped to the public APIs used by the site.
declare module "react-dom" {
  export function flushSync<T>(callback: () => T): T;
  export function preload(href: string, options: {
    as: "font";
    type?: string;
    crossOrigin?: "anonymous" | "use-credentials" | "";
  }): void;
}
