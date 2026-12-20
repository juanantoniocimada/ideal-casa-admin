export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
}

export interface ApiList<T> {
  data: T[];
  pagination: Pagination;
}

export interface ApiItem<T> {
  data: T;
}

export interface PropertyImage {
  id: number;
  path: string;
  originalPath: string | null;
  storageKey: string | null;
  position: number;
  isCover: boolean;
  url: string;
}

export interface PropertyFeature {
  id?: number;
  key: string | null;
  value: unknown;
  originalName: string;
  originalValue: string;
  unit?: string | null;
  valueNumber?: number | null;
  valueBoolean?: boolean | null;
}

export interface Category {
  id: number;
  parentId: number | null;
  name: string;
  slug: string;
  propertyCount: number;
}

export interface Property {
  id: number;
  reference: string;
  title: string;
  slug: string | null;
  propertyType: string | null;
  operation: string | null;
  locality: string | null;
  price: number | null;
  active: boolean;
  builtAreaM2: number | null;
  plotAreaM2: number | null;
  shortDescriptionOriginal: string | null;
  descriptionOriginal: string | null;
  isFeatured?: boolean;
  featuredPosition?: number | null;
  coverImage?: PropertyImage | null;
  categories?: Array<{ id: number; name: string; slug: string }>;
  features?: PropertyFeature[];
  images?: PropertyImage[];
}

export interface FeaturedProperty {
  id: number;
  reference: string | null;
  title: string;
  isFeatured: boolean | number;
  featuredPosition: number | null;
}

export interface HomeFeaturedText {
  key: string;
  value: string;
}

export interface PropertyFeatureInput {
  nameOriginal: string;
  valueOriginal: string;
  normalizedKey?: string | null;
  valueNumber?: number | null;
  valueBoolean?: boolean | null;
  valueUnit?: string | null;
}

export interface PropertyWrite {
  title: string;
  sourceReference?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  slug?: string | null;
  propertyType?: string | null;
  operation?: string | null;
  locality?: string | null;
  price?: number | null;
  active?: boolean;
  builtAreaM2?: number | null;
  plotAreaM2?: number | null;
  categories?: number[];
  features?: PropertyFeatureInput[];
}

export interface FilterDefinition {
  key: string;
  label: string;
  valueType: 'boolean' | 'number' | 'text' | 'select';
  options: string[] | null;
  operators: string[];
  isFilterable: boolean;
  isPublic: boolean;
  sortOrder: number;
}

export interface FilterWrite {
  key?: string;
  label: string;
  valueType: FilterDefinition['valueType'];
  options?: string[] | null;
  operators?: string[];
  isFilterable?: boolean;
  isPublic?: boolean;
  sortOrder?: number;
}

export interface HomeSection {
  id: number;
  title: string;
  criteriaJson?: string;
  criteria: Record<string, unknown>;
  sortOrder: number;
  isPublished: boolean;
}

export interface HomeSectionWrite {
  title: string;
  criteria: Record<string, unknown>;
  sortOrder: number;
  isPublished: boolean;
}

export interface AgencyProfile {
  id: number;
  name: string;
  streetAddress: string;
  postalCode: string;
  locality: string;
  province: string;
  phone: string;
  email: string;
  openingHours: string;
  updatedAt?: string | null;
}

export interface AgencyWrite {
  name: string;
  streetAddress: string;
  postalCode: string;
  locality: string;
  province: string;
  phone: string;
  email: string;
  openingHours: string;
}

export interface PropertyQuery {
  page?: number;
  pageSize?: number;
  q?: string;
  reference?: string;
  propertyType?: string;
  operation?: string;
  locality?: string;
  active?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'reference' | 'title' | 'price';
  direction?: 'asc' | 'desc';
}
