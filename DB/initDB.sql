-- Create database if not exists
CREATE DATABASE IF NOT EXISTS `CS2-MARKET`;
USE `CS2-MARKET`;

-- Create table
CREATE TABLE `tblSkinportData` (
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `suggested_price` FLOAT NOT NULL,
    `quantity` INT UNSIGNED NOT NULL,
    `min_price` FLOAT NOT NULL,
    `max_price` FLOAT NOT NULL,
    `mean_price` FLOAT NOT NULL,
    `median_price` FLOAT NOT NULL
);

CREATE TABLE `tblSkinport_last_90_days`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL
);

CREATE TABLE `tblSkinport_last_30_days`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL
);

CREATE TABLE `tblSkinport_last_7_days`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL
);

CREATE TABLE `tblSkinport_last_24_hours`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL
);

-- Table for csfloat data
-- 
-- CREATE TABLE `tblCsfloatData`(
--     `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
-- );
