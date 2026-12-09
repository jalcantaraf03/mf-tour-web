-- CreateEnum
CREATE TYPE "QuoteStatus" AS ENUM ('nuevo', 'contactado', 'confirmado', 'perdido');

-- CreateEnum
CREATE TYPE "QuoteChannel" AS ENUM ('whatsapp', 'llamada');

-- CreateTable
CREATE TABLE "Setting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Setting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Service" (
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sub" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Experience" (
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "short" TEXT NOT NULL,
    "sub" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "dest" TEXT NOT NULL,
    "pt" TEXT NOT NULL,
    "dur" TEXT NOT NULL,
    "durShort" TEXT NOT NULL,
    "who" TEXT NOT NULL,
    "lead" TEXT NOT NULL,
    "eyebrow" TEXT NOT NULL,
    "incl" TEXT[],
    "moments" JSONB NOT NULL,
    "stops" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Experience_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "Route" (
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "fromPoint" TEXT NOT NULL,
    "toPoint" TEXT NOT NULL,
    "km" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "shield" TEXT NOT NULL,
    "road" TEXT NOT NULL,
    "stops" JSONB NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Route_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "PriceRule" (
    "key" TEXT NOT NULL,
    "basePrice" INTEGER,
    "stopSurcharge" INTEGER,
    "extraPaxThreshold" INTEGER,
    "extraPaxSurcharge" INTEGER,
    "nightSurcharge" INTEGER,
    "nightStartHour" INTEGER NOT NULL DEFAULT 22,
    "nightEndHour" INTEGER NOT NULL DEFAULT 6,

    CONSTRAINT "PriceRule_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Quote" (
    "id" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "serviceLabel" TEXT NOT NULL,
    "experienceSlug" TEXT,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "stop" TEXT,
    "travelDate" DATE,
    "travelTime" TEXT,
    "passengers" INTEGER NOT NULL,
    "bags" INTEGER NOT NULL,
    "hours" INTEGER,
    "flight" TEXT,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "channel" "QuoteChannel" NOT NULL,
    "referencePrice" TEXT,
    "referenceAmount" INTEGER,
    "lang" TEXT NOT NULL DEFAULT 'es',
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "sourcePage" TEXT,
    "status" "QuoteStatus" NOT NULL DEFAULT 'nuevo',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Quote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Faq" (
    "id" SERIAL NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Faq_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" SERIAL NOT NULL,
    "source" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "rating" INTEGER,
    "date" TIMESTAMP(3),
    "url" TEXT,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Quote_status_createdAt_idx" ON "Quote"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");
