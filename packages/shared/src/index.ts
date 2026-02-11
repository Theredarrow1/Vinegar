export { OfferSchema, ProductSchema, ResolveRequestSchema, ResolveResponseSchema } from "./types";
export type {
  Offer,
  Product,
  ResolveRequest,
  ResolveResponse,
  RetailerMapping,
  ParentCompanyMapping,
  CuratedMappings,
} from "./types";
export { calculateTotal, isLocalAddress, extractDomain } from "./utils";
