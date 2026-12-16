export type DatePreset =
  | "today"
  | "yesterday"
  | "7d"
  | "30d"
  | "90d"
  | "custom";

export type AnalyticsSection =
  | "overview"
  | "traffic"
  | "products"
  | "categories"
  | "behavior"
  | "whatsapp"
  | "seo";

export interface ResolvedDateRange {
  preset: DatePreset;
  startDate: string;
  endDate: string;
  previousStartDate: string;
  previousEndDate: string;
  days: number;
  timezone: string;
}

export interface MetricComparison {
  current: number;
  previous: number;
  /** Null when previous is 0 and current > 0 (new baseline), or 0 when both are 0. */
  changePercent: number | null;
  direction: "up" | "down" | "flat" | "new";
}

export interface D1Status {
  bound: boolean;
  schemaReady: boolean;
  databaseName: string;
  bindingName: string;
  timezone: string;
  retentionDays: number;
  notes: string[];
}

export interface OverviewReportData {
  kpis: {
    estimatedVisitors: MetricComparison;
    sessions: MetricComparison;
    pageViews: MetricComparison;
    productViews: MetricComparison;
    productClicks: MetricComparison;
    addToCart: MetricComparison;
    beginCheckout: MetricComparison;
    whatsappClicks: MetricComparison;
    whatsappClickRate: MetricComparison;
  };
  trend: Array<{
    date: string;
    visitors: number;
    sessions: number;
    pageViews: number;
  }>;
  topProducts: Array<{
    productId: string;
    categoryId: string;
    productViews: number;
    productClicks: number;
    addToCart: number;
    checkoutIntent: number;
  }>;
  topCategories: Array<{
    categoryId: string;
    directViews: number;
    productViews: number;
    addToCart: number;
  }>;
  sources: Array<{
    source: string;
    sessions: number;
    visitors: number;
  }>;
  metricDefinitions: Record<string, string>;
}

export interface TrafficReportData {
  summary: {
    estimatedVisitors: MetricComparison;
    sessions: MetricComparison;
    pageViews: MetricComparison;
    avgPagesPerSession: number;
  };
  trend: Array<{
    date: string;
    visitors: number;
    sessions: number;
    pageViews: number;
  }>;
  topPages: Array<{
    pagePath: string;
    pageViews: number;
    sessions: number;
    visitors: number;
  }>;
  referrers: Array<{
    referrerDomain: string;
    sessions: number;
    visitors: number;
  }>;
  sources: Array<{
    source: string;
    sessions: number;
    visitors: number;
  }>;
  campaigns: Array<{
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    sessions: number;
    visitors: number;
  }>;
  devices: Array<{
    deviceCategory: string;
    sessions: number;
    visitors: number;
  }>;
}

export interface ProductsReportData {
  products: Array<{
    productId: string;
    categoryId: string;
    productViews: number;
    productClicks: number;
    addToCart: number;
    checkoutIntent: number;
  }>;
  trend: Array<{
    date: string;
    productViews: number;
    productClicks: number;
    addToCart: number;
    checkoutIntent: number;
  }>;
  bundles: {
    totalBundleClicks: number;
    rows: Array<{
      bundleId: string;
      action: string;
      clicks: number;
      sessions: number;
    }>;
  };
}

export interface CategoriesReportData {
  directCategoryViews: Array<{
    categoryId: string;
    categoryName: string;
    categoryType: string;
    views: number;
    sessions: number;
  }>;
  productCategories: Array<{
    categoryId: string;
    productViews: number;
    productClicks: number;
    addToCart: number;
    checkoutIntent: number;
  }>;
  trend: Array<{
    date: string;
    categoryViews: number;
    productViews: number;
    addToCart: number;
  }>;
}

export interface BehaviorReportData {
  stages: Array<{
    key: string;
    label: string;
    events: number;
    sessions: number;
    estimatedVisitors: number;
    previousEvents: number;
    previousSessions: number;
  }>;
  isSequentialFunnel: false;
  methodologyNote: string;
  languages: Array<{
    language: string;
    events: number;
  }>;
  trend: Array<{
    date: string;
    productViews: number;
    addToCart: number;
    beginCheckout: number;
    whatsappClicks: number;
  }>;
}

export interface WhatsAppReportData {
  summary: {
    totalClicks: MetricComparison;
    checkoutClicks: MetricComparison;
    sessionsWithWhatsApp: MetricComparison;
    clickToSessionRate: MetricComparison;
    checkoutToWhatsAppCount: number;
  };
  placements: Array<{
    placement: string;
    clicks: number;
    sessions: number;
  }>;
  pages: Array<{
    pagePath: string;
    clicks: number;
    sessions: number;
  }>;
  associatedProducts: Array<{
    productId: string;
    categoryId: string;
    checkoutOrWhatsAppCount: number;
  }>;
  associatedCategories: Array<{
    categoryId: string;
    checkoutOrWhatsAppCount: number;
  }>;
  trend: Array<{
    date: string;
    whatsappClicks: number;
    beginCheckout: number;
    addToCart: number;
  }>;
  disclaimer: string;
}

export interface AnalyticsApiResponse {
  status: "ok" | "disconnected" | "error";
  section: AnalyticsSection;
  range: ResolvedDateRange;
  fetchedAt: string;
  cached: boolean;
  d1: D1Status;
  data?:
    | OverviewReportData
    | TrafficReportData
    | ProductsReportData
    | CategoriesReportData
    | BehaviorReportData
    | WhatsAppReportData;
  error?: {
    code: string;
    message: string;
  };
}
