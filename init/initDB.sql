CREATE DATABASE IF NOT EXISTS `CS2-MARKET`;
USE `CS2-MARKET`;

CREATE TABLE `tblSkinportData`(
    `market_hash_name` VARCHAR(255) NOT NULL UNIQUE PRIMARY KEY,
    `suggested_price` FLOAT NOT NULL,
    `quantity` INT UNSIGNED NOT NULL,
    `min_price` FLOAT NOT NULL,
    `max_price` FLOAT NOT NULL,
    `mean_price` FLOAT NOT NULL,
    `median_price` FLOAT NOT NULL
);

CREATE TABLE `tblSkinport_90days`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

CREATE TABLE `tblSkinport_30days`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

CREATE TABLE `tblSkinport_7days`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

CREATE TABLE `tblSkinport_24hours`(
    `market_hash_name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `min` FLOAT,
    `max` FLOAT,
    `avg` FLOAT,
    `median` FLOAT,
    `volume` FLOAT NOT NULL,
    FOREIGN KEY (`market_hash_name`) REFERENCES tblSkinportData(`market_hash_name`)
);

CREATE TABLE `tblTest`(
    `name` VARCHAR(255) NOT NULL PRIMARY KEY,
    `value` INT NOT NULL,
    `test` FLOAT
);

-- Table for csfloat data
-- 
-- CREATE TABLE `tblCsfloatData`(
--     `id` INT UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
-- );
