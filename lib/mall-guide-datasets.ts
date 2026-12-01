type Organization = { "@type": "Organization"; name: string; url?: string };
type DatasetMetadata = {
  name: string;
  description: string;
  temporalCoverage: string;
  spatialCoverage: { "@type": "Place"; name: string };
  variableMeasured: string[];
  citation: string[];
  creator: Organization | Organization[];
  license?: string;
};

const county = { "@type": "Place", name: "Gwinnett County, Georgia" } as const;
const mall = { "@type": "Place", name: "Gwinnett Place Mall, Gwinnett County, Georgia" } as const;
const census: Organization = { "@type": "Organization", name: "U.S. Census Bureau", url: "https://www.census.gov/" };
const federalDataTerms = "https://resources.data.gov/open-licenses/#us-government-works";
const countyReleases = "https://www.gwinnettcounty.com/-/news-events/news-releases/news-details/";

export const mallGuideDatasets: Record<string, DatasetMetadata | undefined> = {
  "chart-census": {
    name: "Decennial population of Gwinnett County",
    description: "Counts of Gwinnett County residents in the 1990, 2000, 2010 and 2020 U.S. censuses. Each bar represents the entire county.",
    temporalCoverage: "1990/2020",
    spatialCoverage: county,
    variableMeasured: ["Resident population"],
    creator: census,
    license: federalDataTerms,
    citation: [
      "https://www.gwinnettcounty.com/static/departments/boc/pdf/2022-Budget/gwinnett-county-2022-budget-complete.pdf",
      "https://www.census.gov/quickfacts/fact/table/gwinnettcountygeorgia/PST040224",
    ],
  },
  "chart-land": {
    name: "Gwinnett Place Mall property acquisitions",
    description: "Purchase prices in millions of dollars for the mall core, the Macy’s properties and the former Sears property, compiled from Gwinnett County acquisition announcements spanning 2021 to 2025.",
    temporalCoverage: "2021/2025",
    spatialCoverage: mall,
    variableMeasured: ["Property purchase price in millions of dollars"],
    creator: { "@type": "Organization", name: "All Things Gwinnett", url: "https://allthingsgwinnett.com/" },
    citation: [
      "https://www.gwinnettcounty.com/government/departments/county-administrator/assessor/property-ownership-database",
      countyReleases + "gwinnett-county-completes-purchase-of-39-acre-parcel-at-gwinnett-place-mall",
      countyReleases + "gwinnett-county-completes-purchase-of-macy-s-properties-at-gwinnett-place-mall-1",
      countyReleases + "urban-redevelopment-agency-of-gwinnett-county-to-purchase-former-sears-property-at-gwinnett-place-mall-2",
    ],
  },
  "chart-demand": {
    name: "Gwinnett annual housing demand by dwelling type",
    description: "Average annual demand for detached homes, townhomes and multifamily units across Gwinnett County from 2020 to 2040, as projected in the county’s 2022 Comprehensive Housing Study.",
    temporalCoverage: "2020/2040",
    spatialCoverage: county,
    variableMeasured: ["Projected annual housing demand in units"],
    creator: [
      { "@type": "Organization", name: "KB Advisory Group", url: "https://kbagroup.com/" },
      { "@type": "Organization", name: "Pond" },
    ],
    citation: ["https://www.gwinnettcounty.com/documents/d/gwinnett-county/gwinnett_county_comprehensive_housing_study-pdf#page=136"],
  },
  "chart-parking": {
    name: "Modeled public investment for the Global Villages",
    description: "Estimates of public investment in the Global Villages plan, in millions of dollars. The scenarios compare the original estimate with one in which the public also pays for parking at the seven villages.",
    temporalCoverage: "2022/2023",
    spatialCoverage: mall,
    variableMeasured: ["Modeled public investment in millions of dollars"],
    creator: [
      { "@type": "Organization", name: "WTL + Associates" },
      { "@type": "Organization", name: "Retail & Development Strategies LLC" },
    ],
    citation: ["https://www.gwinnettcounty.com/documents/d/gwinnett-county/gwinnett-place-mall-site-revitalization-strategy-pdf#page=47"],
  },
  "moves-local": {
    name: "Previous residence of people living in ZCTA 30096",
    description: "Shares of residents age one or older in ZIP Code Tabulation Area 30096 by where they lived one year earlier, from the 2020–2024 American Community Survey five-year estimates.",
    temporalCoverage: "2020/2024",
    spatialCoverage: { "@type": "Place", name: "ZIP Code Tabulation Area 30096, Georgia" },
    variableMeasured: ["Percentage of residents age one or older by previous residence"],
    creator: census,
    license: federalDataTerms,
    citation: [
      "https://api.census.gov/data/2024/acs/acs5/groups/B07003.html",
      "https://censusreporter.org/profiles/86000US30096-30096/#geographical-mobility",
    ],
  },
  "moves-county-table": {
    name: "Annual net migration in Gwinnett County",
    description: "Net domestic and international migration in Gwinnett County for the years ending July 1 of 2023, 2024 and 2025. The Census Bureau’s Vintage 2025 estimates report arrivals minus departures.",
    temporalCoverage: "2022-07-01/2025-07-01",
    spatialCoverage: county,
    variableMeasured: ["Net domestic migrants", "Net international migrants"],
    creator: census,
    license: federalDataTerms,
    citation: ["https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/counties/totals/co-est2025-alldata.csv"],
  },
};
