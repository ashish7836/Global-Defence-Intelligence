-- CreateEnum
CREATE TYPE "DataQuality" AS ENUM ('CONFIRMED', 'HISTORICAL', 'ESTIMATE', 'ILLUSTRATIVE');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('VERIFIED', 'PENDING', 'DISPUTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ProgrammeStatus" AS ENUM ('IN_SERVICE', 'IN_DEVELOPMENT', 'UNDER_CONTRACT', 'PLANNED', 'RETIRED', 'CANCELLED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "BranchKind" AS ENUM ('ARMY', 'NAVY', 'AIR_FORCE', 'JOINT', 'SPACE');

-- CreateEnum
CREATE TYPE "Domain" AS ENUM ('LAND', 'NAVAL', 'AIR', 'SPACE', 'CYBER', 'JOINT');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'ANALYST', 'VIEWER');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('GOVERNMENT', 'IGO', 'THINK_TANK', 'COMPANY', 'ACADEMIC', 'MEDIA', 'DATABASE');

-- CreateEnum
CREATE TYPE "FinancialMetric" AS ENUM ('MILITARY_EXPENDITURE', 'PCT_GDP', 'PCT_GOVERNMENT_SPENDING', 'PROCUREMENT_SPEND', 'RND_SPEND', 'AEROSPACE_INDUSTRY_VALUE', 'NAVAL_SHIPBUILDING_VALUE');

-- CreateEnum
CREATE TYPE "PartnershipType" AS ENUM ('ALLIANCE', 'INDUSTRIAL', 'JOINT_PROGRAMME', 'EXPORT_RELATIONSHIP');

-- CreateTable
CREATE TABLE "Region" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Country" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "officialName" TEXT,
    "iso2" TEXT NOT NULL,
    "iso3" TEXT NOT NULL,
    "flagEmoji" TEXT NOT NULL,
    "capital" TEXT NOT NULL,
    "governmentType" TEXT,
    "regionId" TEXT NOT NULL,
    "defenceBudgetUsd" DOUBLE PRECISION,
    "budgetFiscalYear" INTEGER,
    "budgetCurrency" TEXT,
    "budgetLocalAmount" DOUBLE PRECISION,
    "gdpSharePct" DOUBLE PRECISION,
    "activePersonnel" INTEGER,
    "reservePersonnel" INTEGER,
    "nuclearStatus" TEXT,
    "summary" TEXT NOT NULL,
    "armyOverview" TEXT NOT NULL,
    "navyOverview" TEXT NOT NULL,
    "airForceOverview" TEXT NOT NULL,
    "aerospaceIndustry" TEXT NOT NULL,
    "navalIndustry" TEXT NOT NULL,
    "spaceProgramme" TEXT,
    "partnershipsNote" TEXT,
    "lat" DOUBLE PRECISION NOT NULL,
    "lon" DOUBLE PRECISION NOT NULL,
    "hqNote" TEXT,
    "coverageScore" INTEGER NOT NULL DEFAULT 0,
    "dataQuality" "DataQuality" NOT NULL DEFAULT 'CONFIRMED',
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Country_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MilitaryBranch" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "kind" "BranchKind" NOT NULL,
    "name" TEXT NOT NULL,
    "foundedYear" INTEGER,
    "activePersonnel" INTEGER,
    "role" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MilitaryBranch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquipmentCategory" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "domain" "Domain" NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquipmentCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Manufacturer" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "hqCity" TEXT,
    "foundedYear" INTEGER,
    "industryCategory" TEXT NOT NULL,
    "website" TEXT,
    "summary" TEXT NOT NULL,
    "ownership" TEXT,
    "employees" INTEGER,
    "revenueUsd" DOUBLE PRECISION,
    "revenueYear" INTEGER,
    "partnerships" TEXT[],
    "lat" DOUBLE PRECISION,
    "lon" DOUBLE PRECISION,
    "dataQuality" "DataQuality" NOT NULL DEFAULT 'CONFIRMED',
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Manufacturer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquipmentProgramme" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "branch" "BranchKind" NOT NULL,
    "categoryId" TEXT NOT NULL,
    "manufacturerId" TEXT,
    "manufacturerCountry" TEXT,
    "developmentYear" INTEGER,
    "introductionYear" INTEGER,
    "status" "ProgrammeStatus" NOT NULL DEFAULT 'UNKNOWN',
    "description" TEXT NOT NULL,
    "procurementHistory" TEXT,
    "contractInfo" TEXT,
    "historicalNotes" TEXT,
    "unitsBuilt" TEXT,
    "dataQuality" "DataQuality" NOT NULL DEFAULT 'CONFIRMED',
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquipmentProgramme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcurementProgramme" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "leadAgency" TEXT,
    "branch" "BranchKind" NOT NULL,
    "description" TEXT NOT NULL,
    "contractValueUsd" DOUBLE PRECISION,
    "contractYear" INTEGER,
    "status" "ProgrammeStatus" NOT NULL DEFAULT 'UNKNOWN',
    "notes" TEXT,
    "dataQuality" "DataQuality" NOT NULL DEFAULT 'CONFIRMED',
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcurementProgramme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancialStatistic" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "metric" "FinancialMetric" NOT NULL,
    "year" INTEGER NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "reportingYear" INTEGER,
    "methodology" TEXT,
    "sourceId" TEXT,
    "dataQuality" "DataQuality" NOT NULL DEFAULT 'ESTIMATE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinancialStatistic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistoricalEvent" (
    "id" TEXT NOT NULL,
    "countryId" TEXT,
    "title" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sourceId" TEXT,
    "dataQuality" "DataQuality" NOT NULL DEFAULT 'CONFIRMED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HistoricalEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Partnership" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "PartnershipType" NOT NULL,
    "foundedYear" INTEGER,
    "description" TEXT NOT NULL,
    "website" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Partnership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CountryPartnership" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "partnershipId" TEXT NOT NULL,
    "role" TEXT,
    "since" INTEGER,

    CONSTRAINT "CountryPartnership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataSource" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "accessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sourceType" "SourceType" NOT NULL,
    "reliability" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DataSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgrammeSource" (
    "id" TEXT NOT NULL,
    "programmeId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,

    CONSTRAINT "ProgrammeSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationRecord" (
    "id" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "status" "VerificationStatus" NOT NULL,
    "confidence" INTEGER NOT NULL DEFAULT 70,
    "notes" TEXT,
    "reviewerId" TEXT,
    "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'VIEWER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userAgent" TEXT,
    "ip" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedResearch" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "countryId" TEXT,
    "label" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedResearch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SearchQuery" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "query" TEXT NOT NULL,
    "filters" JSONB,
    "resultCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchQuery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "diff" JSONB,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImportJob" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "rowCount" INTEGER NOT NULL DEFAULT 0,
    "inserted" INTEGER NOT NULL DEFAULT 0,
    "failed" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "errorLog" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "ImportJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Region_code_key" ON "Region"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Country_slug_key" ON "Country"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Country_iso2_key" ON "Country"("iso2");

-- CreateIndex
CREATE UNIQUE INDEX "Country_iso3_key" ON "Country"("iso3");

-- CreateIndex
CREATE INDEX "Country_regionId_idx" ON "Country"("regionId");

-- CreateIndex
CREATE INDEX "Country_name_idx" ON "Country"("name");

-- CreateIndex
CREATE INDEX "MilitaryBranch_kind_idx" ON "MilitaryBranch"("kind");

-- CreateIndex
CREATE UNIQUE INDEX "MilitaryBranch_countryId_kind_key" ON "MilitaryBranch"("countryId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "EquipmentCategory_slug_key" ON "EquipmentCategory"("slug");

-- CreateIndex
CREATE INDEX "EquipmentCategory_domain_idx" ON "EquipmentCategory"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "Manufacturer_slug_key" ON "Manufacturer"("slug");

-- CreateIndex
CREATE INDEX "Manufacturer_countryId_idx" ON "Manufacturer"("countryId");

-- CreateIndex
CREATE INDEX "Manufacturer_name_idx" ON "Manufacturer"("name");

-- CreateIndex
CREATE UNIQUE INDEX "EquipmentProgramme_slug_key" ON "EquipmentProgramme"("slug");

-- CreateIndex
CREATE INDEX "EquipmentProgramme_countryId_idx" ON "EquipmentProgramme"("countryId");

-- CreateIndex
CREATE INDEX "EquipmentProgramme_branch_idx" ON "EquipmentProgramme"("branch");

-- CreateIndex
CREATE INDEX "EquipmentProgramme_categoryId_idx" ON "EquipmentProgramme"("categoryId");

-- CreateIndex
CREATE INDEX "EquipmentProgramme_manufacturerId_idx" ON "EquipmentProgramme"("manufacturerId");

-- CreateIndex
CREATE INDEX "EquipmentProgramme_status_idx" ON "EquipmentProgramme"("status");

-- CreateIndex
CREATE INDEX "EquipmentProgramme_name_idx" ON "EquipmentProgramme"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ProcurementProgramme_slug_key" ON "ProcurementProgramme"("slug");

-- CreateIndex
CREATE INDEX "ProcurementProgramme_countryId_idx" ON "ProcurementProgramme"("countryId");

-- CreateIndex
CREATE INDEX "ProcurementProgramme_status_idx" ON "ProcurementProgramme"("status");

-- CreateIndex
CREATE INDEX "FinancialStatistic_metric_year_idx" ON "FinancialStatistic"("metric", "year");

-- CreateIndex
CREATE UNIQUE INDEX "FinancialStatistic_countryId_metric_year_key" ON "FinancialStatistic"("countryId", "metric", "year");

-- CreateIndex
CREATE INDEX "HistoricalEvent_countryId_year_idx" ON "HistoricalEvent"("countryId", "year");

-- CreateIndex
CREATE UNIQUE INDEX "Partnership_slug_key" ON "Partnership"("slug");

-- CreateIndex
CREATE INDEX "CountryPartnership_partnershipId_idx" ON "CountryPartnership"("partnershipId");

-- CreateIndex
CREATE UNIQUE INDEX "CountryPartnership_countryId_partnershipId_key" ON "CountryPartnership"("countryId", "partnershipId");

-- CreateIndex
CREATE UNIQUE INDEX "DataSource_slug_key" ON "DataSource"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ProgrammeSource_programmeId_sourceId_key" ON "ProgrammeSource"("programmeId", "sourceId");

-- CreateIndex
CREATE INDEX "VerificationRecord_entityType_entityId_idx" ON "VerificationRecord"("entityType", "entityId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "SavedResearch_userId_idx" ON "SavedResearch"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SavedResearch_userId_entityType_entityId_key" ON "SavedResearch"("userId", "entityType", "entityId");

-- CreateIndex
CREATE INDEX "SearchQuery_createdAt_idx" ON "SearchQuery"("createdAt");

-- CreateIndex
CREATE INDEX "SearchQuery_userId_idx" ON "SearchQuery"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Country" ADD CONSTRAINT "Country_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MilitaryBranch" ADD CONSTRAINT "MilitaryBranch_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manufacturer" ADD CONSTRAINT "Manufacturer_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentProgramme" ADD CONSTRAINT "EquipmentProgramme_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentProgramme" ADD CONSTRAINT "EquipmentProgramme_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "EquipmentCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentProgramme" ADD CONSTRAINT "EquipmentProgramme_manufacturerId_fkey" FOREIGN KEY ("manufacturerId") REFERENCES "Manufacturer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcurementProgramme" ADD CONSTRAINT "ProcurementProgramme_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinancialStatistic" ADD CONSTRAINT "FinancialStatistic_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinancialStatistic" ADD CONSTRAINT "FinancialStatistic_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricalEvent" ADD CONSTRAINT "HistoricalEvent_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricalEvent" ADD CONSTRAINT "HistoricalEvent_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CountryPartnership" ADD CONSTRAINT "CountryPartnership_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CountryPartnership" ADD CONSTRAINT "CountryPartnership_partnershipId_fkey" FOREIGN KEY ("partnershipId") REFERENCES "Partnership"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgrammeSource" ADD CONSTRAINT "ProgrammeSource_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgrammeSource" ADD CONSTRAINT "ProgrammeSource_programmeId_fkey" FOREIGN KEY ("programmeId") REFERENCES "EquipmentProgramme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationRecord" ADD CONSTRAINT "VerificationRecord_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedResearch" ADD CONSTRAINT "SavedResearch_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedResearch" ADD CONSTRAINT "SavedResearch_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SearchQuery" ADD CONSTRAINT "SearchQuery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImportJob" ADD CONSTRAINT "ImportJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
