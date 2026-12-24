/** Wrangler's Text rule bundles .yaml files as their raw string contents. */
declare module "*.yaml" {
  const content: string;
  export default content;
}
