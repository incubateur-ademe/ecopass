-- DropIndex
DROP INDEX "idx_export_user_brand_created_at";

-- DropIndex
DROP INDEX "idx_product_brand";

-- DropIndex
DROP INDEX "idx_upload_created_by_type";

-- CreateIndex
CREATE INDEX "idx_api_keys_user_id" ON "api_keys"("user_id");

-- CreateIndex
CREATE INDEX "idx_authorized_organizations_from_active" ON "authorized_organizations"("from_id", "active");

-- CreateIndex
CREATE INDEX "idx_authorized_organizations_to_active" ON "authorized_organizations"("to_id", "active");

-- CreateIndex
CREATE INDEX "idx_export_user_created_at" ON "exports"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_export_status_created_at" ON "exports"("status", "created_at");

-- CreateIndex
CREATE INDEX "idx_product_information_product_id" ON "product_informations"("product_id");

-- CreateIndex
CREATE INDEX "idx_product_upload_id" ON "products"("upload_id");

-- CreateIndex
CREATE INDEX "idx_product_status_created_at" ON "products"("status", "created_at");

-- CreateIndex
CREATE INDEX "idx_product_brand_status_created_at" ON "products"("brand_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "idx_upload_products_upload_product" ON "upload_products"("upload_id", "product_id");

-- CreateIndex
CREATE INDEX "idx_upload_products_product_id" ON "upload_products"("product_id");

-- CreateIndex
CREATE INDEX "idx_upload_created_by_type_created_at" ON "uploads"("created_by_id", "type", "created_at");

-- CreateIndex
CREATE INDEX "idx_user_organization_type_role" ON "users"("organization_id", "type", "organization_role");
