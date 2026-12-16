export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<{
    results: T[];
    success: boolean;
    meta?: { changes?: number };
  }>;
  all<T = Record<string, unknown>>(): Promise<{
    results: T[];
    success: boolean;
    meta?: { changes?: number };
  }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  batch<T = Record<string, unknown>>(
    statements: D1PreparedStatementLike[],
  ): Promise<
    Array<{
      results: T[];
      success: boolean;
      meta?: { changes?: number };
    }>
  >;
}

declare global {
  interface CloudflareEnv {
    ANALYTICS_DB?: D1DatabaseLike;
    SITE_INDEXABLE?: string;
    SANITY_STUDIO_PROJECT_ID?: string;
    SANITY_STUDIO_DATASET?: string;
    SANITY_ANALYTICS_ALLOWED_ROLES?: string;
    ANALYTICS_ALLOWED_ORIGINS?: string;
  }
}

export {};
