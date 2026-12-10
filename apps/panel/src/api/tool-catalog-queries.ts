import { gql } from "@apollo/client/core";

/**
 * What the Panel shows of the tools (labels, categories, the surfaces they belong to): on the web
 * host nothing reads a tool's parameters, which are most of `ToolSpecsSync`'s size. Read on demand
 * by `entityStore.ensureToolCatalog`; Desktop keeps the full sync, which its gateway runs on.
 */
export const TOOL_CATALOG_QUERY = gql`
  query ToolCatalog {
    toolSpecs {
      id
      name
      category
      displayName
      description
      surfaces
    }
  }
`;
