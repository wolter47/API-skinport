CREATE DATABASE IF NOT EXISTS `CS2-MARKET`;
USE `CS2-MARKET`;

CREATE TABLE `tblSkinportData`(
    `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
    `market_hash_name` VARCHAR(255) NOT NULL UNIQUE,
    `suggested_price` FLOAT NOT NULL,
    `quantity` INT UNSIGNED NOT NULL,
    `min_price` FLOAT NOT NULL,
    `max_price` FLOAT NOT NULL,
    `mean_price` FLOAT NOT NULL,
    `median_price` FLOAT NOT NULL
);

CREATE TABLE `tblSkinport_90days`(
    `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
    `market_hash_name` VARCHAR(255) NOT NULL,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

CREATE TABLE `tblSkinport_30days`(
    `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
    `market_hash_name` VARCHAR(255) NOT NULL,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

CREATE TABLE `tblSkinport_7days`(
    `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
    `market_hash_name` VARCHAR(255) NOT NULL,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

CREATE TABLE `tblSkinport_24hours`(
    `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
    `market_hash_name` VARCHAR(255) NOT NULL,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

-- Table for csfloat data
-- 
-- CREATE TABLE `tblCsfloatData`(
--     `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
-- );
