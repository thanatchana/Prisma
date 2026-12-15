ALTER TABLE `equipment` ADD COLUMN `assetCode` VARCHAR(20) NULL;
UPDATE `equipment` SET `assetCode` = CONCAT('EQ-', LPAD(`id`, 4, '0'));
CREATE UNIQUE INDEX `equipment_assetCode_key` ON `equipment`(`assetCode`);

ALTER TABLE `menus` ADD COLUMN `sku` VARCHAR(20) NULL;
UPDATE `menus` SET `sku` = CONCAT('MN-', LPAD(`id`, 4, '0'));
CREATE UNIQUE INDEX `menus_sku_key` ON `menus`(`sku`);

ALTER TABLE `bookings` ADD COLUMN `bookingCode` VARCHAR(20) NULL;
UPDATE `bookings` SET `bookingCode` = CONCAT('BK-', LPAD(`id`, 4, '0'));
CREATE UNIQUE INDEX `bookings_bookingCode_key` ON `bookings`(`bookingCode`);
