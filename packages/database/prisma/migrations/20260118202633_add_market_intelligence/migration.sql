-- CreateTable
CREATE TABLE "PendingUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT,
    "token" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'FOUNDER',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PendingUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompetitorIntelligence" (
    "id" TEXT NOT NULL,
    "competitorId" TEXT NOT NULL,
    "githubStats" JSONB,
    "phData" JSONB,
    "hnMentions" JSONB,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompetitorIntelligence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeatureMatrix" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "features" JSONB NOT NULL,
    "explanation" TEXT,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FeatureMatrix_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PendingUser_email_key" ON "PendingUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PendingUser_token_key" ON "PendingUser"("token");

-- CreateIndex
CREATE UNIQUE INDEX "CompetitorIntelligence_competitorId_key" ON "CompetitorIntelligence"("competitorId");

-- CreateIndex
CREATE UNIQUE INDEX "FeatureMatrix_projectId_key" ON "FeatureMatrix"("projectId");

-- AddForeignKey
ALTER TABLE "CompetitorIntelligence" ADD CONSTRAINT "CompetitorIntelligence_competitorId_fkey" FOREIGN KEY ("competitorId") REFERENCES "Competitor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeatureMatrix" ADD CONSTRAINT "FeatureMatrix_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
