// Next ships image-size compiled but untyped; the blog reads image dimensions
// with it at build time so every <img> gets width and height (no layout shift).
declare module "next/dist/compiled/image-size" {
  export function imageSize(input: Uint8Array): { width?: number; height?: number };
}
