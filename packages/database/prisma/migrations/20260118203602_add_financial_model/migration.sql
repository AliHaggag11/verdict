-- CreateTable
CREATE TABLE "FinancialModel" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "monthlyPrice" DOUBLE PRECISION,
    "conversionRate" DOUBLE PRECISION,
    "churnRate" DOUBLE PRECISION,
    "cac" DOUBLE PRECISION,
    "ltv" DOUBLE PRECISION,
    "monthlyBurn" DOUBLE PRECISION,
    "initialInvestment" DOUBLE PRECISION DEFAULT 0,
    "targetMarketSize" DOUBLE PRECISION,
    "projections" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinancialModel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FinancialModel_projectId_key" ON "FinancialModel"("projectId");

-- AddForeignKey
ALTER TABLE "FinancialModel" ADD CONSTRAINT "FinancialModel_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
