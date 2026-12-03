/*
 Navicat Premium Dump SQL

 Source Server         : localhost
 Source Server Type    : PostgreSQL
 Source Server Version : 160003 (160003)
 Source Host           : localhost:5432
 Source Catalog        : uat-doit-apps
 Source Schema         : public

 Target Server Type    : PostgreSQL
 Target Server Version : 160003 (160003)
 File Encoding         : 65001

 Date: 03/12/2026 14:53:53
*/


-- ----------------------------
-- Sequence structure for manual_book_content_content_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."manual_book_content_content_id_seq";
CREATE SEQUENCE "public"."manual_book_content_content_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for manual_book_manual_book_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."manual_book_manual_book_id_seq";
CREATE SEQUENCE "public"."manual_book_manual_book_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for manual_book_revision_revision_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."manual_book_revision_revision_id_seq";
CREATE SEQUENCE "public"."manual_book_revision_revision_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_customer_customer_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_customer_customer_id_seq";
CREATE SEQUENCE "public"."mst_customer_customer_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_employee_employee_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_employee_employee_id_seq";
CREATE SEQUENCE "public"."mst_employee_employee_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_feature_feature_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_feature_feature_id_seq";
CREATE SEQUENCE "public"."mst_feature_feature_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_menu_menu_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_menu_menu_id_seq";
CREATE SEQUENCE "public"."mst_menu_menu_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_module_module_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_module_module_id_seq";
CREATE SEQUENCE "public"."mst_module_module_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_project_project_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_project_project_id_seq";
CREATE SEQUENCE "public"."mst_project_project_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_role_role_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_role_role_id_seq";
CREATE SEQUENCE "public"."mst_role_role_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_test_scenario_scenario_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_test_scenario_scenario_id_seq";
CREATE SEQUENCE "public"."mst_test_scenario_scenario_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_test_steps_step_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_test_steps_step_id_seq";
CREATE SEQUENCE "public"."mst_test_steps_step_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for mst_user_user_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."mst_user_user_id_seq";
CREATE SEQUENCE "public"."mst_user_user_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for uat_approval_approval_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."uat_approval_approval_id_seq";
CREATE SEQUENCE "public"."uat_approval_approval_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for uat_detail_detail_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."uat_detail_detail_id_seq";
CREATE SEQUENCE "public"."uat_detail_detail_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for uat_header_uat_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."uat_header_uat_id_seq";
CREATE SEQUENCE "public"."uat_header_uat_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for uat_issue_link_issue_link_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."uat_issue_link_issue_link_id_seq";
CREATE SEQUENCE "public"."uat_issue_link_issue_link_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for uat_signatory_signatory_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."uat_signatory_signatory_id_seq";
CREATE SEQUENCE "public"."uat_signatory_signatory_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for uat_test_evidence_evidence_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."uat_test_evidence_evidence_id_seq";
CREATE SEQUENCE "public"."uat_test_evidence_evidence_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Sequence structure for uat_test_execution_execution_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."uat_test_execution_execution_id_seq";
CREATE SEQUENCE "public"."uat_test_execution_execution_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;

-- ----------------------------
-- Table structure for manual_book
-- ----------------------------
DROP TABLE IF EXISTS "public"."manual_book";
CREATE TABLE "public"."manual_book" (
  "manual_book_id" int8 NOT NULL GENERATED BY DEFAULT AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "customer_id" int8 NOT NULL,
  "project_id" int8 NOT NULL,
  "title" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "status" varchar(20) COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'draft'::character varying,
  "created_by" int8 NOT NULL,
  "updated_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of manual_book
-- ----------------------------
INSERT INTO "public"."manual_book" VALUES (1, 1, 1, 'MAnual Book Accounting', '', 'published', 13, 13, '2026-11-23 22:39:48.641748-08', '2026-11-23 22:40:02.090756-08');

-- ----------------------------
-- Table structure for manual_book_content
-- ----------------------------
DROP TABLE IF EXISTS "public"."manual_book_content";
CREATE TABLE "public"."manual_book_content" (
  "content_id" int8 NOT NULL GENERATED BY DEFAULT AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "manual_book_id" int8 NOT NULL,
  "content_json" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "content_html" text COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of manual_book_content
-- ----------------------------
INSERT INTO "public"."manual_book_content" VALUES (1, 1, '{"type": "doc", "content": [{"type": "paragraph", "attrs": {"textAlign": null}}]}', '<p></p>', '2026-11-23 22:39:48.641748-08', '2026-11-23 22:39:48.641748-08');

-- ----------------------------
-- Table structure for manual_book_revision
-- ----------------------------
DROP TABLE IF EXISTS "public"."manual_book_revision";
CREATE TABLE "public"."manual_book_revision" (
  "revision_id" int8 NOT NULL GENERATED BY DEFAULT AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "manual_book_id" int8 NOT NULL,
  "revision_no" int4 NOT NULL,
  "content_json" jsonb NOT NULL,
  "content_html" text COLLATE "pg_catalog"."default",
  "revision_note" text COLLATE "pg_catalog"."default",
  "saved_by" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of manual_book_revision
-- ----------------------------
INSERT INTO "public"."manual_book_revision" VALUES (1, 1, 1, '{"type": "doc", "content": [{"type": "paragraph", "attrs": {"textAlign": null}}]}', '<p></p>', 'Dokumen dibuat', 13, '2026-11-23 22:39:48.641748-08');

-- ----------------------------
-- Table structure for mst_customer
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_customer";
CREATE TABLE "public"."mst_customer" (
  "customer_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "customer_code" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "customer_name" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "address" text COLLATE "pg_catalog"."default",
  "pic_name" varchar(150) COLLATE "pg_catalog"."default",
  "email" varchar(200) COLLATE "pg_catalog"."default",
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "pic_phone" varchar(30) COLLATE "pg_catalog"."default",
  "created_by" int8,
  "updated_by" int8
)
;

-- ----------------------------
-- Records of mst_customer
-- ----------------------------
INSERT INTO "public"."mst_customer" OVERRIDING SYSTEM VALUE VALUES (1, 'DOIT', 'PT Digital Optima Integra', 'Taman Cibodas Lippo Cikarang, Jl. Citarum Raya No.12, Cibatu, Cikarang Sel., Kabupaten Bekasi, Jawa Barat 17530', 'Pak Rangga', 'digitaloptimaintegra19@gmail.com', 't', '2026-10-28 21:25:19.669379-07', '2026-10-28 21:25:30.400039-07', '08222111029', 8, 8);

-- ----------------------------
-- Table structure for mst_employee
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_employee";
CREATE TABLE "public"."mst_employee" (
  "employee_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "employee_code" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "employee_name" varchar(150) COLLATE "pg_catalog"."default" NOT NULL,
  "email" varchar(200) COLLATE "pg_catalog"."default",
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "created_by" int8,
  "updated_by" int8
)
;

-- ----------------------------
-- Records of mst_employee
-- ----------------------------
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (1, 'repi', 'Dzaki Repi Nugroho', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (2, 'rangga', 'Rangga Adam', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (3, 'zidan', 'Dariaz Zidane', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (4, 'reza', 'Muh Reza Fahlevi', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (5, 'ricky', 'Yusuf Ricky Carel', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (6, 'irsyad', 'Irsyad Djamaludin', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (7, 'gingin', 'Ginulur Rahayu', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (8, 'ressa', 'Ressa Septian', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (9, 'erlang', 'Erlangga Juni', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (10, 'athar', 'Athar Fauzan', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (11, 'kamal', 'Mustofa Kamal', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (12, 'zaenal', 'Zaenal Arifin', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (13, 'akbar', 'Aulia Akbar', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (14, 'adi', 'Adi Panarimo', NULL, 't', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (15, 'andin', 'Andini', NULL, 't', '2026-10-25 20:28:06.658033-07', '2026-10-25 20:28:06.658033-07', NULL, NULL);
INSERT INTO "public"."mst_employee" OVERRIDING SYSTEM VALUE VALUES (16, 'nesa', 'Nessa', NULL, 't', '2026-10-25 20:28:16.920006-07', '2026-10-25 20:28:16.920006-07', NULL, NULL);

-- ----------------------------
-- Table structure for mst_feature
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_feature";
CREATE TABLE "public"."mst_feature" (
  "feature_id" int8 NOT NULL DEFAULT nextval('mst_feature_feature_id_seq'::regclass),
  "feature_name" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "is_active" bool NOT NULL DEFAULT true,
  "created_by" int8,
  "updated_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of mst_feature
-- ----------------------------
INSERT INTO "public"."mst_feature" VALUES (1, 'Bulk Update', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (2, 'Currency / Rate', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (3, 'Data Integration', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (4, 'Data List', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (5, 'Date Filter', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (6, 'Document Detail', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (7, 'Document Number', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (8, 'Document Preview', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (9, 'Document Status', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (10, 'Export Data', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (11, 'Field Password', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (12, 'Field Username', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (13, 'Form Input', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (14, 'Generate Document', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (15, 'Journal Balance', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (16, 'Journal Data', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (17, 'Load Data', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (18, 'Numeric Input', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (19, 'Price / Discount', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (20, 'Quantity', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (21, 'Save / Edit Data', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (22, 'Stock Quantity', NULL, 't', 8, 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08');
INSERT INTO "public"."mst_feature" VALUES (23, 'Login', NULL, 't', 8, NULL, '2026-11-25 01:23:19.789823-08', '2026-11-25 01:23:19.789823-08');

-- ----------------------------
-- Table structure for mst_menu
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_menu";
CREATE TABLE "public"."mst_menu" (
  "menu_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "parent_id" int8,
  "menu_code" varchar(80) COLLATE "pg_catalog"."default" NOT NULL,
  "menu_name" varchar(120) COLLATE "pg_catalog"."default" NOT NULL,
  "menu_path" varchar(200) COLLATE "pg_catalog"."default",
  "icon" varchar(100) COLLATE "pg_catalog"."default",
  "sort_order" int4 NOT NULL DEFAULT 0,
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of mst_menu
-- ----------------------------
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (17, 25, 'MASTER_USER', 'Master User', '/user-management/users', 'UserRound', 1, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (15, 25, 'USER_PRIVILEGE', 'User Privilege', '/user-management/privilege', 'Menu', 3, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (16, 25, 'ROLE', 'Master Role', '/user/roles', 'Shield', 2, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (19, 6, 'STEP', 'Master Test Steps', '/master/step', 'ListOrdered', 5, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (27, 6, 'FITUR', 'Master Fitur', '/master/fitur', 'ListChecks', 7, 'f', '2026-11-01 20:26:13.92817-08');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (28, NULL, 'MANUAL_BOOKS', 'Manual Book System', '/manual-books', 'ListChecks', 4, 't', '2026-11-16 18:27:15.910191-08');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (24, NULL, 'UAT_REPORT_MAIN', 'UAT Report', '/reports/uat', 'FileText', 5, 't', '2026-10-27 00:35:43.438675-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (25, NULL, 'USER_MANAGEMENT', 'User Management', NULL, 'Users', 6, 't', '2026-10-27 00:35:43.438675-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (26, NULL, 'LOG_TRAIL', 'Log Trail', '/log-trail', 'History', 7, 't', '2026-10-27 00:35:43.438675-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (6, NULL, 'MASTER_DATA', 'Master Data', NULL, 'Database', 3, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (7, NULL, 'UAT_APPROVAL', 'UAT Approval', '/uat/approval', 'CheckCircle', 2, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (23, 6, 'CUSTOMER', 'Master Customer', '/master/customer', 'Building', 1, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (22, 6, 'PROJECT', 'Master Project', '/master/project', 'Folder', 2, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (21, 6, 'MODULE', 'Master Module', '/master/module', 'Boxes', 3, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (14, 5, 'UAT_REPORT', 'UAT Report', '/reports/uat', 'FileText', 1, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (2, NULL, 'UAT_MANAGEMENT', 'UAT Management', NULL, 'ClipboardCheck', 2, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (3, NULL, 'TEST_MANAGEMENT', 'Test Management', NULL, 'ListChecks', 3, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (4, NULL, 'ISSUE_MANAGEMENT', 'Issue Management', NULL, 'Bug', 4, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (5, NULL, 'REPORTS', 'Reports', NULL, 'FileText', 5, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (8, 2, 'EXTERNAL_UAT', 'External UAT', '/uat/external', 'ClipboardCheck', 3, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (9, 2, 'INTERNAL_UAT', 'Internal UAT', '/uat/internal', 'ClipboardCheck', 2, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (10, 2, 'UAT_LIST', 'UAT List', '/uat/list', 'List', 1, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (11, 3, 'TEST_RESULT', 'Test Result', '/test/result', 'ClipboardList', 2, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (12, 3, 'TEST_CASE', 'Test Case', '/test/case', 'ListChecks', 1, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (13, 4, 'ISSUE_INTEGRATION', 'Issue Integration', '/issue/integration', 'Bug', 1, 'f', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (1, NULL, 'DASHBOARD', 'Dashboard', '/dashboard', 'LayoutDashboard', 1, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (20, 6, 'SCENARIO', 'Master Test Scenario', '/master/scenario', 'ListChecks', 4, 't', '2026-10-25 20:22:45.29106-07');
INSERT INTO "public"."mst_menu" OVERRIDING SYSTEM VALUE VALUES (18, 6, 'EMPLOYEE', 'Master Employee', '/master/employee', 'Users', 6, 't', '2026-10-25 20:22:45.29106-07');

-- ----------------------------
-- Table structure for mst_module
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_module";
CREATE TABLE "public"."mst_module" (
  "module_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "module_code" varchar(60) COLLATE "pg_catalog"."default" NOT NULL,
  "module_name" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "project_id" int8 NOT NULL,
  "sort_order" int4 NOT NULL DEFAULT 0,
  "created_by" int8,
  "updated_by" int8
)
;

-- ----------------------------
-- Records of mst_module
-- ----------------------------
INSERT INTO "public"."mst_module" OVERRIDING SYSTEM VALUE VALUES (9, 'MOD0002', 'Overview', '-', 't', '2026-10-28 21:26:56.025312-07', '2026-10-28 21:26:56.025312-07', 1, 2, 8, 8);
INSERT INTO "public"."mst_module" OVERRIDING SYSTEM VALUE VALUES (8, 'MOD0001', 'Login', '-', 't', '2026-10-28 21:26:32.863885-07', '2026-10-28 21:27:03.786892-07', 1, 1, 8, 8);
INSERT INTO "public"."mst_module" OVERRIDING SYSTEM VALUE VALUES (10, 'MOD0003', 'Client Grup', '-', 't', '2026-10-28 21:28:00.882248-07', '2026-10-28 21:28:00.882248-07', 1, 3, 8, 8);
INSERT INTO "public"."mst_module" OVERRIDING SYSTEM VALUE VALUES (11, 'MOD0004', 'Tikets', '-', 't', '2026-10-28 21:28:27.318004-07', '2026-10-28 21:28:27.318004-07', 1, 4, 8, 8);
INSERT INTO "public"."mst_module" OVERRIDING SYSTEM VALUE VALUES (12, 'MOD0005', 'Performance', '-', 't', '2026-10-28 21:28:54.570867-07', '2026-10-28 21:28:54.570867-07', 1, 5, 8, 8);
INSERT INTO "public"."mst_module" OVERRIDING SYSTEM VALUE VALUES (13, 'MOD0006', 'Internal Chat', '-', 't', '2026-10-28 21:29:12.61378-07', '2026-10-28 21:29:12.61378-07', 1, 6, 8, 8);

-- ----------------------------
-- Table structure for mst_project
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_project";
CREATE TABLE "public"."mst_project" (
  "project_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "customer_id" int8 NOT NULL,
  "project_code" varchar(60) COLLATE "pg_catalog"."default" NOT NULL,
  "project_name" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "created_by" int8,
  "updated_by" int8
)
;

-- ----------------------------
-- Records of mst_project
-- ----------------------------
INSERT INTO "public"."mst_project" OVERRIDING SYSTEM VALUE VALUES (1, 1, 'SCS', 'DOIT Smart Customer Service', 'Overview BOT Project In Customer', 't', '2026-10-28 21:25:52.825552-07', '2026-10-28 21:25:52.825552-07', 8, 8);

-- ----------------------------
-- Table structure for mst_role
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_role";
CREATE TABLE "public"."mst_role" (
  "role_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "role_code" varchar(30) COLLATE "pg_catalog"."default" NOT NULL,
  "role_name" varchar(100) COLLATE "pg_catalog"."default" NOT NULL,
  "allow_self_approval" bool NOT NULL DEFAULT false,
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6)
)
;

-- ----------------------------
-- Records of mst_role
-- ----------------------------
INSERT INTO "public"."mst_role" OVERRIDING SYSTEM VALUE VALUES (1, 'TESTER', 'Tester', 'f', 't', '2026-10-25 20:22:45.29106-07', NULL);
INSERT INTO "public"."mst_role" OVERRIDING SYSTEM VALUE VALUES (2, 'APPROVER', 'Approver', 't', 't', '2026-10-25 20:22:45.29106-07', NULL);
INSERT INTO "public"."mst_role" OVERRIDING SYSTEM VALUE VALUES (3, 'ADMIN', 'Administrator', 'f', 't', '2026-10-28 19:33:22.680043-07', NULL);

-- ----------------------------
-- Table structure for mst_role_menu
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_role_menu";
CREATE TABLE "public"."mst_role_menu" (
  "role_id" int8 NOT NULL,
  "menu_id" int8 NOT NULL,
  "can_view" bool NOT NULL DEFAULT false,
  "can_create" bool NOT NULL DEFAULT false,
  "can_update" bool NOT NULL DEFAULT false,
  "can_delete" bool NOT NULL DEFAULT false,
  "can_approve" bool NOT NULL DEFAULT false,
  "can_reject" bool NOT NULL DEFAULT false,
  "can_request_revision" bool NOT NULL DEFAULT false
)
;

-- ----------------------------
-- Records of mst_role_menu
-- ----------------------------
INSERT INTO "public"."mst_role_menu" VALUES (1, 2, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 3, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 4, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 5, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 8, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 9, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 10, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 11, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 12, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 13, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 14, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 2, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 3, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 4, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 5, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 8, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 9, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 10, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 11, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 12, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 13, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 14, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 23, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (3, 17, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 15, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 23, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 22, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 21, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 1, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 6, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 24, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 20, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 19, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 18, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 26, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 25, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 27, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (1, 27, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 27, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 28, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 28, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (2, 1, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (2, 6, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 22, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 21, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 1, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 6, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 24, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 20, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 19, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 19, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 18, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 23, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 22, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 21, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 20, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 18, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 28, 't', 't', 't', 't', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (2, 24, 't', 't', 't', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 25, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 17, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 15, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 26, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 25, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 17, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 16, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 15, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 16, 't', 't', 't', 't', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 26, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (2, 7, 't', 'f', 'f', 'f', 't', 't', 't');
INSERT INTO "public"."mst_role_menu" VALUES (3, 7, 't', 'f', 'f', 'f', 'f', 'f', 'f');
INSERT INTO "public"."mst_role_menu" VALUES (1, 7, 't', 'f', 'f', 'f', 'f', 'f', 'f');

-- ----------------------------
-- Table structure for mst_test_scenario
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_test_scenario";
CREATE TABLE "public"."mst_test_scenario" (
  "scenario_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "scenario_name" varchar(250) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "is_active" bool NOT NULL DEFAULT true,
  "created_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_by" int8
)
;

-- ----------------------------
-- Records of mst_test_scenario
-- ----------------------------
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (1, 'Isi selain email/username/nik', NULL, 't', 8, '2026-11-01 23:23:47.109788-08', '2026-11-01 23:23:47.109788-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (2, 'Validasi @ atau domain', NULL, 't', 8, '2026-11-01 23:24:08.073719-08', '2026-11-01 23:24:08.073719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (3, 'Validasi karakter', NULL, 't', 8, '2026-11-01 23:24:32.92902-08', '2026-11-01 23:24:32.92902-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (4, 'Pastikan angka desimal dan format quantity terbaca dengan benar', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (5, 'Pastikan data berhasil disimpan dan di tampilkan sesuai input', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (6, 'Pastikan data hasil export sesuai data dan filter pada sistem', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (7, 'Pastikan data jurnal tersimpan dan tampil sesuai input', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (8, 'Pastikan data tampil sesuai data yang di simpan', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (9, 'Pastikan data transaksi muncul pada proses atau menu terkait', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (10, 'Pastikan detail transaksi tampil dan dapat disimpan', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (11, 'Pastikan dokumen tidak tergenerate lebih dari satu kali', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (12, 'Pastikan filter tanggal menampilkan data sesuai periode transaksi', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (13, 'Pastikan jumlah stok dan saldo transaksi dihitung dengan benar', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (14, 'Pastikan nilai dan tampilan dokumen sesuai data transaksi', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (15, 'Pastikan nilai debit dan kredit seimbang', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (16, 'Pastikan nilai transaksi sesuai mata uang dan rate yang berlaku', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (17, 'Pastikan nomor dokumen tidak duplikat', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (18, 'Pastikan perhitungan harga dan diskon sesuai', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (19, 'Pastikan perubahan data tersimpan dengan benar', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (20, 'Pastikan proses update seluruh data berhasil sesuai pilihan', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (21, 'Pastikan quantity konsisten antara input, penyimpanan, dan preview', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (22, 'Pastikan status dokumen berubah sesuai proses transaksi', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (23, 'Periksa force close aplikasi', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);
INSERT INTO "public"."mst_test_scenario" OVERRIDING SYSTEM VALUE VALUES (24, 'Periksa loading lama', NULL, 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 8);

-- ----------------------------
-- Table structure for mst_test_steps
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_test_steps";
CREATE TABLE "public"."mst_test_steps" (
  "step_id" int8 NOT NULL DEFAULT nextval('mst_test_steps_step_id_seq'::regclass),
  "scenario_id" int8 NOT NULL,
  "steps_text" text COLLATE "pg_catalog"."default" NOT NULL,
  "is_active" bool NOT NULL DEFAULT true,
  "created_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "step_no" int4 NOT NULL DEFAULT 1,
  "expected_result" text COLLATE "pg_catalog"."default",
  "updated_by" int8
)
;

-- ----------------------------
-- Records of mst_test_steps
-- ----------------------------
INSERT INTO "public"."mst_test_steps" VALUES (1, 1, 'Tambahin Field', 't', 8, '2026-11-01 23:25:50.091156-08', '2026-11-01 23:25:50.091156-08', 1, 'Bisa menambahkan Data Dengan aman tampa error', 8);
INSERT INTO "public"."mst_test_steps" VALUES (2, 20, 'Pilih beberapa data dan periksa apakah seluruh data berhasil diperbarui.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (3, 11, 'Generate dokumen satu kali dan periksa apakah dokumen tersimpan satu kali saja.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (4, 17, 'Periksa apakah nomor dokumen baru berbeda dari nomor yang sudah digunakan.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (5, 12, 'Atur rentang tanggal dan periksa apakah data yang tampil sesuai periode yang dipilih.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (6, 10, 'Buka detail transaksi dan periksa apakah data tampil serta dapat disimpan.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (7, 18, 'Periksa kesesuaian perhitungan harga dan diskon pada transaksi.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (8, 2, 'Uji validasi simbol @ dan domain pada input email.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (9, 15, 'Periksa apakah total debit dan kredit pada jurnal seimbang.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (10, 13, 'Periksa kesesuaian saldo stok sebelum dan sesudah transaksi.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (11, 21, 'Bandingkan quantity saat input, setelah disimpan, dan pada preview dokumen.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (12, 5, 'Tambahkan data baru dan periksa apakah data berhasil tersimpan sesuai input.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (13, 19, 'Tambahkan dan edit data, lalu periksa apakah perubahan berhasil tersimpan.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (14, 24, 'Periksa waktu loading hingga data dashboard berhasil ditampilkan.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (15, 8, 'Periksa apakah data yang sudah tersimpan muncul pada daftar data.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (16, 6, 'Export data dengan filter tertentu dan bandingkan hasil Excel dengan data pada sistem.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (17, 16, 'Periksa kesesuaian harga berdasarkan mata uang dan rate transaksi.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (18, 4, 'Uji input angka bulat dan desimal, termasuk penggunaan koma, lalu periksa nilai setelah disimpan.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (19, 23, 'Periksa apakah aplikasi mengalami force close saat dashboard dibuka.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (20, 22, 'Periksa perubahan status dokumen setelah setiap proses transaksi.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (21, 3, 'Uji input password menggunakan kombinasi huruf, angka, dan simbol.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (22, 14, 'Bandingkan nilai dan tampilan pada preview PDF dengan data transaksi.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (23, 9, 'Periksa apakah data transaksi muncul pada menu terkait setelah proses selesai.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);
INSERT INTO "public"."mst_test_steps" VALUES (24, 7, 'Tambahkan dan edit jurnal, lalu periksa kesesuaian data setelah disimpan.', 't', 8, '2026-11-01 23:31:23.254719-08', '2026-11-01 23:31:23.254719-08', 1, NULL, 8);

-- ----------------------------
-- Table structure for mst_user
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_user";
CREATE TABLE "public"."mst_user" (
  "user_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "employee_id" int8 NOT NULL,
  "role_id" int8 NOT NULL,
  "username" varchar(100) COLLATE "pg_catalog"."default" NOT NULL,
  "password_hash" text COLLATE "pg_catalog"."default" NOT NULL,
  "is_active" bool NOT NULL DEFAULT true,
  "last_login_at" timestamptz(6),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "must_change_password" bool NOT NULL DEFAULT false,
  "created_by" int8,
  "updated_by" int8
)
;

-- ----------------------------
-- Records of mst_user
-- ----------------------------
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (1, 13, 1, 'akbar', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (2, 12, 1, 'zaenal', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (3, 11, 1, 'kamal', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (5, 9, 1, 'erlang', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (6, 8, 1, 'ressa', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (7, 3, 1, 'zidan', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (9, 14, 2, 'adi', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (10, 7, 2, 'gingin', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (11, 6, 2, 'irsyad', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (18, 16, 1, 'nesa', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', NULL, '2026-10-25 20:29:14.852914-07', '2026-10-25 20:29:14.852914-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (8, 1, 3, 'repi', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', '2026-12-02 23:17:58.523133-08', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (14, 2, 2, 'rangga', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', '2026-12-02 23:52:40.467729-08', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (17, 15, 1, 'andini', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', '2026-10-28 00:02:26.88441-07', '2026-10-25 20:29:05.917378-07', '2026-10-28 19:58:05.878993-07', 'f', NULL, 8);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (13, 4, 2, 'reza', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', '2026-11-25 01:35:09.381351-08', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (12, 5, 2, 'ricky', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', '2026-11-27 00:14:13.227783-08', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);
INSERT INTO "public"."mst_user" OVERRIDING SYSTEM VALUE VALUES (4, 10, 1, 'athar', '$2a$10$V2KT7wC4.e4GJC3qxmW8qeZga8Ku/48UoILgKUOuA0WH1VMjYZt7K', 't', '2026-12-02 19:58:30.002866-08', '2026-10-25 20:26:55.609308-07', '2026-10-25 20:26:55.609308-07', 'f', NULL, NULL);

-- ----------------------------
-- Table structure for sys_document_counter
-- ----------------------------
DROP TABLE IF EXISTS "public"."sys_document_counter";
CREATE TABLE "public"."sys_document_counter" (
  "document_type" varchar(10) COLLATE "pg_catalog"."default" NOT NULL,
  "document_year" int4 NOT NULL,
  "last_number" int8 NOT NULL DEFAULT 0
)
;

-- ----------------------------
-- Records of sys_document_counter
-- ----------------------------

-- ----------------------------
-- Table structure for uat_approval
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_approval";
CREATE TABLE "public"."uat_approval" (
  "approval_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "uat_id" int8 NOT NULL,
  "decision" varchar(25) COLLATE "pg_catalog"."default" NOT NULL,
  "approval_by" int8 NOT NULL,
  "approval_notes" text COLLATE "pg_catalog"."default",
  "decided_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of uat_approval
-- ----------------------------
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (1, 2, 'SUBMITTED', 14, NULL, '2026-11-25 01:33:18.203821-08');
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (2, 2, 'APPROVED', 13, '-', '2026-11-25 01:49:51.875691-08');
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (3, 3, 'SUBMITTED', 14, 'aku sayang athar', '2026-11-27 00:13:40.733895-08');
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (4, 3, 'APPROVED', 12, 'aku sayang athar', '2026-11-27 00:14:37.741988-08');
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (5, 4, 'SUBMITTED', 4, NULL, '2026-12-02 23:17:27.581616-08');
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (6, 4, 'APPROVED', 8, NULL, '2026-12-02 23:18:13.467278-08');
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (7, 5, 'SUBMITTED', 8, NULL, '2026-12-02 23:52:28.844184-08');
INSERT INTO "public"."uat_approval" OVERRIDING SYSTEM VALUE VALUES (8, 5, 'APPROVED', 14, NULL, '2026-12-02 23:52:50.878591-08');

-- ----------------------------
-- Table structure for uat_detail
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_detail";
CREATE TABLE "public"."uat_detail" (
  "detail_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "uat_id" int8 NOT NULL,
  "line_no" int4 NOT NULL,
  "module_id" int8,
  "module_name_manual" varchar(200) COLLATE "pg_catalog"."default",
  "scenario_id" int8,
  "scenario_name_snapshot" text COLLATE "pg_catalog"."default" NOT NULL,
  "test_steps_snapshot" text COLLATE "pg_catalog"."default" NOT NULL,
  "expected_result" text COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "feature_id" int8,
  "feature_name_manual" varchar(200) COLLATE "pg_catalog"."default",
  "status" varchar(20) COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'OPEN'::character varying,
  "testing_by" int8,
  "testing_date" date,
  "remark" text COLLATE "pg_catalog"."default",
  "step_id" int8
)
;

-- ----------------------------
-- Records of uat_detail
-- ----------------------------
INSERT INTO "public"."uat_detail" OVERRIDING SYSTEM VALUE VALUES (1, 2, 1, 8, NULL, 1, 'Isi selain email/username/nik', 'Tambahin Field', 'Bisa menambahkan Data Dengan aman tampa error', '2026-11-25 01:23:19.789823-08', '2026-11-25 01:33:11.666799-08', 23, NULL, 'CLOSED', 14, '2026-11-25', '-', 1);
INSERT INTO "public"."uat_detail" OVERRIDING SYSTEM VALUE VALUES (2, 3, 1, 8, NULL, 1, 'Isi selain email/username/nik', 'Tambahin Field', 'Bisa menambahkan Data Dengan aman tampa error', '2026-11-27 00:10:55.393539-08', '2026-11-27 00:12:13.776355-08', 13, NULL, 'CLOSED', 14, '2026-11-27', '-', 1);
INSERT INTO "public"."uat_detail" OVERRIDING SYSTEM VALUE VALUES (3, 3, 2, 9, NULL, 17, 'Pastikan nomor dokumen tidak duplikat', 'Periksa apakah nomor dokumen baru berbeda dari nomor yang sudah digunakan.', 'Okeee', '2026-11-27 00:10:55.393539-08', '2026-11-27 00:13:29.424976-08', 4, NULL, 'CLOSED', 14, '2026-11-27', 'kontol', 4);
INSERT INTO "public"."uat_detail" OVERRIDING SYSTEM VALUE VALUES (4, 4, 1, 9, NULL, 1, 'Isi selain email/username/nik', 'Tambahin Field', 'Bisa menambahkan Data Dengan aman tampa error', '2026-12-02 23:17:05.14835-08', '2026-12-02 23:17:20.29212-08', 2, NULL, 'CLOSED', 4, '2026-12-02', NULL, 1);
INSERT INTO "public"."uat_detail" OVERRIDING SYSTEM VALUE VALUES (5, 5, 1, 9, NULL, 5, 'Pastikan data berhasil disimpan dan di tampilkan sesuai input', 'Tambahkan data baru dan periksa apakah data berhasil tersimpan sesuai input.', NULL, '2026-12-02 23:40:58.302309-08', '2026-12-02 23:52:20.45341-08', 2, NULL, 'CLOSED', 8, '2026-12-02', NULL, 12);

-- ----------------------------
-- Table structure for uat_header
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_header";
CREATE TABLE "public"."uat_header" (
  "uat_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "uat_no" varchar(40) COLLATE "pg_catalog"."default" NOT NULL,
  "uat_type" varchar(10) COLLATE "pg_catalog"."default" NOT NULL,
  "source_uat_id" int8,
  "customer_id" int8 NOT NULL,
  "project_id" int8 NOT NULL,
  "pic_employee_id" int8,
  "document_date" date NOT NULL DEFAULT CURRENT_DATE,
  "status" varchar(30) COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'DRAFT'::character varying,
  "notes" text COLLATE "pg_catalog"."default",
  "created_by" int8 NOT NULL,
  "updated_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "submitted_by" int8,
  "submitted_at" timestamp(6)
)
;

-- ----------------------------
-- Records of uat_header
-- ----------------------------
INSERT INTO "public"."uat_header" OVERRIDING SYSTEM VALUE VALUES (2, 'IUAT-2026-000001', 'INTERNAL', NULL, 1, 1, 10, '2026-11-25', 'APPROVED', '', 8, 13, '2026-11-25 01:23:19.789823-08', '2026-11-25 01:49:51.875691-08', 14, '2026-11-25 01:33:18.203821');
INSERT INTO "public"."uat_header" OVERRIDING SYSTEM VALUE VALUES (3, 'IUAT-2026-000002', 'INTERNAL', NULL, 1, 1, 10, '2026-11-27', 'APPROVED', '', 4, 12, '2026-11-27 00:10:55.393539-08', '2026-11-27 00:14:37.741988-08', 14, '2026-11-27 00:13:40.733895');
INSERT INTO "public"."uat_header" OVERRIDING SYSTEM VALUE VALUES (4, 'IUAT-2026-000003', 'INTERNAL', NULL, 1, 1, 1, '2026-12-03', 'APPROVED', '', 4, 8, '2026-12-02 23:17:05.14835-08', '2026-12-02 23:18:13.467278-08', 4, '2026-12-02 23:17:27.581616');
INSERT INTO "public"."uat_header" OVERRIDING SYSTEM VALUE VALUES (5, 'UAT-2026-000001', 'UAT', NULL, 1, 1, 2, '2026-12-03', 'APPROVED', '', 8, 14, '2026-12-02 23:40:58.302309-08', '2026-12-02 23:52:50.878591-08', 8, '2026-12-02 23:52:28.844184');

-- ----------------------------
-- Table structure for uat_issue_link
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_issue_link";
CREATE TABLE "public"."uat_issue_link" (
  "issue_link_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "execution_id" int8 NOT NULL,
  "external_system" varchar(100) COLLATE "pg_catalog"."default" NOT NULL,
  "external_issue_key" varchar(150) COLLATE "pg_catalog"."default" NOT NULL,
  "external_issue_url" text COLLATE "pg_catalog"."default",
  "linked_by" int8 NOT NULL,
  "linked_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of uat_issue_link
-- ----------------------------

-- ----------------------------
-- Table structure for uat_number_counter
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_number_counter";
CREATE TABLE "public"."uat_number_counter" (
  "uat_type" varchar(20) COLLATE "pg_catalog"."default" NOT NULL,
  "year_number" int4 NOT NULL,
  "last_number" int8 NOT NULL DEFAULT 0
)
;

-- ----------------------------
-- Records of uat_number_counter
-- ----------------------------
INSERT INTO "public"."uat_number_counter" VALUES ('INTERNAL', 2026, 3);
INSERT INTO "public"."uat_number_counter" VALUES ('UAT', 2026, 1);

-- ----------------------------
-- Table structure for uat_signatory
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_signatory";
CREATE TABLE "public"."uat_signatory" (
  "signatory_id" int8 NOT NULL GENERATED BY DEFAULT AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "uat_id" int8 NOT NULL,
  "signatory_name" varchar(150) COLLATE "pg_catalog"."default" NOT NULL,
  "signatory_position" varchar(150) COLLATE "pg_catalog"."default" NOT NULL,
  "sort_order" int4 NOT NULL DEFAULT 1,
  "created_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of uat_signatory
-- ----------------------------
INSERT INTO "public"."uat_signatory" VALUES (1, 5, 'Suris', 'Anggota', 1, 8, '2026-12-02 23:41:31.046098-08');

-- ----------------------------
-- Table structure for uat_test_evidence
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_test_evidence";
CREATE TABLE "public"."uat_test_evidence" (
  "evidence_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "execution_id" int8 NOT NULL,
  "original_file_name" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
  "storage_key" text COLLATE "pg_catalog"."default" NOT NULL,
  "mime_type" varchar(120) COLLATE "pg_catalog"."default",
  "file_size_bytes" int8,
  "uploaded_by" int8 NOT NULL,
  "uploaded_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of uat_test_evidence
-- ----------------------------

-- ----------------------------
-- Table structure for uat_test_execution
-- ----------------------------
DROP TABLE IF EXISTS "public"."uat_test_execution";
CREATE TABLE "public"."uat_test_execution" (
  "execution_id" int8 NOT NULL GENERATED ALWAYS AS IDENTITY (
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1
),
  "detail_id" int8 NOT NULL,
  "attempt_no" int4 NOT NULL,
  "result" varchar(15) COLLATE "pg_catalog"."default" NOT NULL,
  "testing_by_employee_id" int8 NOT NULL,
  "testing_date" date NOT NULL DEFAULT CURRENT_DATE,
  "remark" text COLLATE "pg_catalog"."default",
  "executed_by_user_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;

-- ----------------------------
-- Records of uat_test_execution
-- ----------------------------
INSERT INTO "public"."uat_test_execution" OVERRIDING SYSTEM VALUE VALUES (1, 1, 1, 'PASS', 2, '2026-11-25', '-', 14, '2026-11-25 01:33:11.666799-08');
INSERT INTO "public"."uat_test_execution" OVERRIDING SYSTEM VALUE VALUES (2, 2, 1, 'PASS', 2, '2026-11-27', '-', 14, '2026-11-27 00:12:13.776355-08');
INSERT INTO "public"."uat_test_execution" OVERRIDING SYSTEM VALUE VALUES (3, 3, 1, 'FAIL', 2, '2026-11-27', 'kontol', 14, '2026-11-27 00:12:24.026604-08');
INSERT INTO "public"."uat_test_execution" OVERRIDING SYSTEM VALUE VALUES (4, 3, 2, 'PASS', 2, '2026-11-27', 'kontol', 14, '2026-11-27 00:13:29.424976-08');
INSERT INTO "public"."uat_test_execution" OVERRIDING SYSTEM VALUE VALUES (5, 4, 1, 'PASS', 10, '2026-12-02', NULL, 4, '2026-12-02 23:17:20.29212-08');
INSERT INTO "public"."uat_test_execution" OVERRIDING SYSTEM VALUE VALUES (6, 5, 1, 'PASS', 1, '2026-12-02', NULL, 8, '2026-12-02 23:52:20.45341-08');

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."manual_book_content_content_id_seq"
OWNED BY "public"."manual_book_content"."content_id";
SELECT setval('"public"."manual_book_content_content_id_seq"', 1, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."manual_book_manual_book_id_seq"
OWNED BY "public"."manual_book"."manual_book_id";
SELECT setval('"public"."manual_book_manual_book_id_seq"', 1, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."manual_book_revision_revision_id_seq"
OWNED BY "public"."manual_book_revision"."revision_id";
SELECT setval('"public"."manual_book_revision_revision_id_seq"', 1, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_customer_customer_id_seq"
OWNED BY "public"."mst_customer"."customer_id";
SELECT setval('"public"."mst_customer_customer_id_seq"', 1, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_employee_employee_id_seq"
OWNED BY "public"."mst_employee"."employee_id";
SELECT setval('"public"."mst_employee_employee_id_seq"', 16, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_feature_feature_id_seq"
OWNED BY "public"."mst_feature"."feature_id";
SELECT setval('"public"."mst_feature_feature_id_seq"', 23, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_menu_menu_id_seq"
OWNED BY "public"."mst_menu"."menu_id";
SELECT setval('"public"."mst_menu_menu_id_seq"', 28, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_module_module_id_seq"
OWNED BY "public"."mst_module"."module_id";
SELECT setval('"public"."mst_module_module_id_seq"', 13, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_project_project_id_seq"
OWNED BY "public"."mst_project"."project_id";
SELECT setval('"public"."mst_project_project_id_seq"', 1, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_role_role_id_seq"
OWNED BY "public"."mst_role"."role_id";
SELECT setval('"public"."mst_role_role_id_seq"', 3, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_test_scenario_scenario_id_seq"
OWNED BY "public"."mst_test_scenario"."scenario_id";
SELECT setval('"public"."mst_test_scenario_scenario_id_seq"', 24, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_test_steps_step_id_seq"
OWNED BY "public"."mst_test_steps"."step_id";
SELECT setval('"public"."mst_test_steps_step_id_seq"', 24, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."mst_user_user_id_seq"
OWNED BY "public"."mst_user"."user_id";
SELECT setval('"public"."mst_user_user_id_seq"', 18, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."uat_approval_approval_id_seq"
OWNED BY "public"."uat_approval"."approval_id";
SELECT setval('"public"."uat_approval_approval_id_seq"', 8, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."uat_detail_detail_id_seq"
OWNED BY "public"."uat_detail"."detail_id";
SELECT setval('"public"."uat_detail_detail_id_seq"', 5, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."uat_header_uat_id_seq"
OWNED BY "public"."uat_header"."uat_id";
SELECT setval('"public"."uat_header_uat_id_seq"', 5, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."uat_issue_link_issue_link_id_seq"
OWNED BY "public"."uat_issue_link"."issue_link_id";
SELECT setval('"public"."uat_issue_link_issue_link_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."uat_signatory_signatory_id_seq"
OWNED BY "public"."uat_signatory"."signatory_id";
SELECT setval('"public"."uat_signatory_signatory_id_seq"', 1, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."uat_test_evidence_evidence_id_seq"
OWNED BY "public"."uat_test_evidence"."evidence_id";
SELECT setval('"public"."uat_test_evidence_evidence_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."uat_test_execution_execution_id_seq"
OWNED BY "public"."uat_test_execution"."execution_id";
SELECT setval('"public"."uat_test_execution_execution_id_seq"', 6, true);

-- ----------------------------
-- Auto increment value for manual_book
-- ----------------------------
SELECT setval('"public"."manual_book_manual_book_id_seq"', 1, true);

-- ----------------------------
-- Indexes structure for table manual_book
-- ----------------------------
CREATE INDEX "idx_manual_book_created_by" ON "public"."manual_book" USING btree (
  "created_by" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "idx_manual_book_customer" ON "public"."manual_book" USING btree (
  "customer_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "idx_manual_book_project" ON "public"."manual_book" USING btree (
  "project_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "idx_manual_book_status" ON "public"."manual_book" USING btree (
  "status" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Checks structure for table manual_book
-- ----------------------------
ALTER TABLE "public"."manual_book" ADD CONSTRAINT "chk_manual_book_status" CHECK (status::text = ANY (ARRAY['draft'::character varying, 'published'::character varying, 'archived'::character varying]::text[]));

-- ----------------------------
-- Primary Key structure for table manual_book
-- ----------------------------
ALTER TABLE "public"."manual_book" ADD CONSTRAINT "manual_book_pkey" PRIMARY KEY ("manual_book_id");

-- ----------------------------
-- Auto increment value for manual_book_content
-- ----------------------------
SELECT setval('"public"."manual_book_content_content_id_seq"', 1, true);

-- ----------------------------
-- Uniques structure for table manual_book_content
-- ----------------------------
ALTER TABLE "public"."manual_book_content" ADD CONSTRAINT "manual_book_content_manual_book_id_key" UNIQUE ("manual_book_id");

-- ----------------------------
-- Primary Key structure for table manual_book_content
-- ----------------------------
ALTER TABLE "public"."manual_book_content" ADD CONSTRAINT "manual_book_content_pkey" PRIMARY KEY ("content_id");

-- ----------------------------
-- Auto increment value for manual_book_revision
-- ----------------------------
SELECT setval('"public"."manual_book_revision_revision_id_seq"', 1, true);

-- ----------------------------
-- Indexes structure for table manual_book_revision
-- ----------------------------
CREATE INDEX "idx_manual_book_revision" ON "public"."manual_book_revision" USING btree (
  "manual_book_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "revision_no" "pg_catalog"."int4_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table manual_book_revision
-- ----------------------------
ALTER TABLE "public"."manual_book_revision" ADD CONSTRAINT "uq_manual_book_revision" UNIQUE ("manual_book_id", "revision_no");

-- ----------------------------
-- Primary Key structure for table manual_book_revision
-- ----------------------------
ALTER TABLE "public"."manual_book_revision" ADD CONSTRAINT "manual_book_revision_pkey" PRIMARY KEY ("revision_id");

-- ----------------------------
-- Auto increment value for mst_customer
-- ----------------------------
SELECT setval('"public"."mst_customer_customer_id_seq"', 1, true);

-- ----------------------------
-- Indexes structure for table mst_customer
-- ----------------------------
CREATE UNIQUE INDEX "uq_mst_customer_code" ON "public"."mst_customer" USING btree (
  upper(customer_code::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table mst_customer
-- ----------------------------
ALTER TABLE "public"."mst_customer" ADD CONSTRAINT "mst_customer_customer_code_key" UNIQUE ("customer_code");

-- ----------------------------
-- Primary Key structure for table mst_customer
-- ----------------------------
ALTER TABLE "public"."mst_customer" ADD CONSTRAINT "mst_customer_pkey" PRIMARY KEY ("customer_id");

-- ----------------------------
-- Auto increment value for mst_employee
-- ----------------------------
SELECT setval('"public"."mst_employee_employee_id_seq"', 16, true);

-- ----------------------------
-- Indexes structure for table mst_employee
-- ----------------------------
CREATE UNIQUE INDEX "uq_mst_employee_code" ON "public"."mst_employee" USING btree (
  upper(employee_code::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "uq_mst_employee_email" ON "public"."mst_employee" USING btree (
  lower(email::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
) WHERE email IS NOT NULL;

-- ----------------------------
-- Uniques structure for table mst_employee
-- ----------------------------
ALTER TABLE "public"."mst_employee" ADD CONSTRAINT "mst_employee_employee_code_key" UNIQUE ("employee_code");

-- ----------------------------
-- Primary Key structure for table mst_employee
-- ----------------------------
ALTER TABLE "public"."mst_employee" ADD CONSTRAINT "mst_employee_pkey" PRIMARY KEY ("employee_id");

-- ----------------------------
-- Indexes structure for table mst_feature
-- ----------------------------
CREATE UNIQUE INDEX "uq_mst_feature_name" ON "public"."mst_feature" USING btree (
  lower(feature_name::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table mst_feature
-- ----------------------------
ALTER TABLE "public"."mst_feature" ADD CONSTRAINT "mst_feature_pkey" PRIMARY KEY ("feature_id");

-- ----------------------------
-- Auto increment value for mst_menu
-- ----------------------------
SELECT setval('"public"."mst_menu_menu_id_seq"', 28, true);

-- ----------------------------
-- Uniques structure for table mst_menu
-- ----------------------------
ALTER TABLE "public"."mst_menu" ADD CONSTRAINT "mst_menu_menu_code_key" UNIQUE ("menu_code");

-- ----------------------------
-- Checks structure for table mst_menu
-- ----------------------------
ALTER TABLE "public"."mst_menu" ADD CONSTRAINT "chk_menu_not_self" CHECK (parent_id IS NULL OR parent_id <> menu_id);

-- ----------------------------
-- Primary Key structure for table mst_menu
-- ----------------------------
ALTER TABLE "public"."mst_menu" ADD CONSTRAINT "mst_menu_pkey" PRIMARY KEY ("menu_id");

-- ----------------------------
-- Auto increment value for mst_module
-- ----------------------------
SELECT setval('"public"."mst_module_module_id_seq"', 13, true);

-- ----------------------------
-- Indexes structure for table mst_module
-- ----------------------------
CREATE INDEX "ix_mst_module_project" ON "public"."mst_module" USING btree (
  "project_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "uq_mst_module_project_code" ON "public"."mst_module" USING btree (
  "project_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  upper(module_code::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table mst_module
-- ----------------------------
ALTER TABLE "public"."mst_module" ADD CONSTRAINT "mst_module_pkey" PRIMARY KEY ("module_id");

-- ----------------------------
-- Auto increment value for mst_project
-- ----------------------------
SELECT setval('"public"."mst_project_project_id_seq"', 1, true);

-- ----------------------------
-- Indexes structure for table mst_project
-- ----------------------------
CREATE INDEX "idx_project_customer" ON "public"."mst_project" USING btree (
  "customer_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "ix_mst_project_customer" ON "public"."mst_project" USING btree (
  "customer_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "uq_mst_project_code" ON "public"."mst_project" USING btree (
  upper(project_code::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "uq_project_customer_name_active" ON "public"."mst_project" USING btree (
  "customer_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  lower(TRIM(BOTH FROM project_name)) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
) WHERE is_active;

-- ----------------------------
-- Uniques structure for table mst_project
-- ----------------------------
ALTER TABLE "public"."mst_project" ADD CONSTRAINT "mst_project_project_code_key" UNIQUE ("project_code");
ALTER TABLE "public"."mst_project" ADD CONSTRAINT "mst_project_project_id_customer_id_key" UNIQUE ("project_id", "customer_id");

-- ----------------------------
-- Primary Key structure for table mst_project
-- ----------------------------
ALTER TABLE "public"."mst_project" ADD CONSTRAINT "mst_project_pkey" PRIMARY KEY ("project_id");

-- ----------------------------
-- Auto increment value for mst_role
-- ----------------------------
SELECT setval('"public"."mst_role_role_id_seq"', 3, true);

-- ----------------------------
-- Indexes structure for table mst_role
-- ----------------------------
CREATE UNIQUE INDEX "uq_mst_role_code" ON "public"."mst_role" USING btree (
  upper(role_code::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table mst_role
-- ----------------------------
ALTER TABLE "public"."mst_role" ADD CONSTRAINT "mst_role_role_code_key" UNIQUE ("role_code");

-- ----------------------------
-- Primary Key structure for table mst_role
-- ----------------------------
ALTER TABLE "public"."mst_role" ADD CONSTRAINT "mst_role_pkey" PRIMARY KEY ("role_id");

-- ----------------------------
-- Indexes structure for table mst_role_menu
-- ----------------------------
CREATE UNIQUE INDEX "uq_mst_role_menu_role_menu" ON "public"."mst_role_menu" USING btree (
  "role_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "menu_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table mst_role_menu
-- ----------------------------
ALTER TABLE "public"."mst_role_menu" ADD CONSTRAINT "mst_role_menu_pkey" PRIMARY KEY ("role_id", "menu_id");

-- ----------------------------
-- Auto increment value for mst_test_scenario
-- ----------------------------
SELECT setval('"public"."mst_test_scenario_scenario_id_seq"', 24, true);

-- ----------------------------
-- Indexes structure for table mst_test_scenario
-- ----------------------------
CREATE UNIQUE INDEX "uq_mst_test_scenario_name" ON "public"."mst_test_scenario" USING btree (
  lower(scenario_name::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "uq_scenario_name" ON "public"."mst_test_scenario" USING btree (
  lower(TRIM(BOTH FROM scenario_name)) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table mst_test_scenario
-- ----------------------------
ALTER TABLE "public"."mst_test_scenario" ADD CONSTRAINT "mst_test_scenario_pkey" PRIMARY KEY ("scenario_id");

-- ----------------------------
-- Indexes structure for table mst_test_steps
-- ----------------------------
CREATE INDEX "idx_mst_test_steps_scenario" ON "public"."mst_test_steps" USING btree (
  "scenario_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "ix_mst_test_steps_scenario" ON "public"."mst_test_steps" USING btree (
  "scenario_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "step_no" "pg_catalog"."int4_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table mst_test_steps
-- ----------------------------
ALTER TABLE "public"."mst_test_steps" ADD CONSTRAINT "mst_test_steps_pkey" PRIMARY KEY ("step_id");

-- ----------------------------
-- Auto increment value for mst_user
-- ----------------------------
SELECT setval('"public"."mst_user_user_id_seq"', 18, true);

-- ----------------------------
-- Indexes structure for table mst_user
-- ----------------------------
CREATE UNIQUE INDEX "uq_mst_user_employee_id" ON "public"."mst_user" USING btree (
  "employee_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "uq_mst_user_username" ON "public"."mst_user" USING btree (
  lower(username::text) COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table mst_user
-- ----------------------------
ALTER TABLE "public"."mst_user" ADD CONSTRAINT "mst_user_employee_id_key" UNIQUE ("employee_id");
ALTER TABLE "public"."mst_user" ADD CONSTRAINT "mst_user_username_key" UNIQUE ("username");

-- ----------------------------
-- Primary Key structure for table mst_user
-- ----------------------------
ALTER TABLE "public"."mst_user" ADD CONSTRAINT "mst_user_pkey" PRIMARY KEY ("user_id");

-- ----------------------------
-- Checks structure for table sys_document_counter
-- ----------------------------
ALTER TABLE "public"."sys_document_counter" ADD CONSTRAINT "sys_document_counter_document_type_check" CHECK (document_type::text = ANY (ARRAY['INTERNAL'::character varying, 'EXTERNAL'::character varying]::text[]));
ALTER TABLE "public"."sys_document_counter" ADD CONSTRAINT "sys_document_counter_document_year_check" CHECK (document_year >= 2000 AND document_year <= 9999);
ALTER TABLE "public"."sys_document_counter" ADD CONSTRAINT "sys_document_counter_last_number_check" CHECK (last_number >= 0);

-- ----------------------------
-- Primary Key structure for table sys_document_counter
-- ----------------------------
ALTER TABLE "public"."sys_document_counter" ADD CONSTRAINT "sys_document_counter_pkey" PRIMARY KEY ("document_type", "document_year");

-- ----------------------------
-- Auto increment value for uat_approval
-- ----------------------------
SELECT setval('"public"."uat_approval_approval_id_seq"', 8, true);

-- ----------------------------
-- Indexes structure for table uat_approval
-- ----------------------------
CREATE INDEX "idx_approval_uat" ON "public"."uat_approval" USING btree (
  "uat_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "decided_at" "pg_catalog"."timestamptz_ops" DESC NULLS FIRST
);
CREATE INDEX "idx_uat_approval_uat" ON "public"."uat_approval" USING btree (
  "uat_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "decided_at" "pg_catalog"."timestamptz_ops" DESC NULLS FIRST
);

-- ----------------------------
-- Checks structure for table uat_approval
-- ----------------------------
ALTER TABLE "public"."uat_approval" ADD CONSTRAINT "chk_uat_approval_decision" CHECK (decision::text = ANY (ARRAY['SUBMITTED'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying, 'REVISION_REQUESTED'::character varying]::text[]));

-- ----------------------------
-- Primary Key structure for table uat_approval
-- ----------------------------
ALTER TABLE "public"."uat_approval" ADD CONSTRAINT "uat_approval_pkey" PRIMARY KEY ("approval_id");

-- ----------------------------
-- Auto increment value for uat_detail
-- ----------------------------
SELECT setval('"public"."uat_detail_detail_id_seq"', 5, true);

-- ----------------------------
-- Indexes structure for table uat_detail
-- ----------------------------
CREATE INDEX "idx_uat_detail_header" ON "public"."uat_detail" USING btree (
  "uat_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table uat_detail
-- ----------------------------
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "uat_detail_uat_id_line_no_key" UNIQUE ("uat_id", "line_no");

-- ----------------------------
-- Checks structure for table uat_detail
-- ----------------------------
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "uat_detail_line_no_check" CHECK (line_no > 0);
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "chk_uat_detail_status" CHECK (status::text = ANY (ARRAY['OPEN'::character varying, 'CLOSED'::character varying]::text[]));
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "chk_detail_module_choice" CHECK (module_id IS NOT NULL AND NULLIF(btrim(module_name_manual::text), ''::text) IS NULL OR module_id IS NULL AND NULLIF(btrim(module_name_manual::text), ''::text) IS NOT NULL);

-- ----------------------------
-- Primary Key structure for table uat_detail
-- ----------------------------
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "uat_detail_pkey" PRIMARY KEY ("detail_id");

-- ----------------------------
-- Auto increment value for uat_header
-- ----------------------------
SELECT setval('"public"."uat_header_uat_id_seq"', 5, true);

-- ----------------------------
-- Indexes structure for table uat_header
-- ----------------------------
CREATE INDEX "idx_uat_header_status_submitted" ON "public"."uat_header" USING btree (
  "status" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "submitted_at" "pg_catalog"."timestamp_ops" ASC NULLS LAST
);
CREATE INDEX "idx_uat_project" ON "public"."uat_header" USING btree (
  "project_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "idx_uat_source" ON "public"."uat_header" USING btree (
  "source_uat_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "idx_uat_status" ON "public"."uat_header" USING btree (
  "status" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table uat_header
-- ----------------------------
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_uat_no_key" UNIQUE ("uat_no");

-- ----------------------------
-- Checks structure for table uat_header
-- ----------------------------
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "chk_uat_header_status" CHECK (status::text = ANY (ARRAY['DRAFT'::character varying, 'IN_PROGRESS'::character varying, 'WAITING_APPROVAL'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying, 'REVISION_REQUESTED'::character varying]::text[]));
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "chk_source_not_self" CHECK (source_uat_id IS NULL OR source_uat_id <> uat_id);
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "chk_uat_header_type" CHECK (uat_type::text = ANY (ARRAY['INTERNAL'::character varying, 'EXTERNAL'::character varying, 'UAT'::character varying]::text[]));

-- ----------------------------
-- Primary Key structure for table uat_header
-- ----------------------------
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_pkey" PRIMARY KEY ("uat_id");

-- ----------------------------
-- Auto increment value for uat_issue_link
-- ----------------------------
SELECT setval('"public"."uat_issue_link_issue_link_id_seq"', 1, false);

-- ----------------------------
-- Uniques structure for table uat_issue_link
-- ----------------------------
ALTER TABLE "public"."uat_issue_link" ADD CONSTRAINT "uat_issue_link_execution_id_external_system_external_issue__key" UNIQUE ("execution_id", "external_system", "external_issue_key");

-- ----------------------------
-- Primary Key structure for table uat_issue_link
-- ----------------------------
ALTER TABLE "public"."uat_issue_link" ADD CONSTRAINT "uat_issue_link_pkey" PRIMARY KEY ("issue_link_id");

-- ----------------------------
-- Checks structure for table uat_number_counter
-- ----------------------------
ALTER TABLE "public"."uat_number_counter" ADD CONSTRAINT "chk_uat_number_counter_type" CHECK (uat_type::text = ANY (ARRAY['INTERNAL'::character varying, 'EXTERNAL'::character varying, 'UAT'::character varying]::text[]));

-- ----------------------------
-- Primary Key structure for table uat_number_counter
-- ----------------------------
ALTER TABLE "public"."uat_number_counter" ADD CONSTRAINT "pk_uat_number_counter" PRIMARY KEY ("uat_type", "year_number");

-- ----------------------------
-- Auto increment value for uat_signatory
-- ----------------------------
SELECT setval('"public"."uat_signatory_signatory_id_seq"', 1, true);

-- ----------------------------
-- Indexes structure for table uat_signatory
-- ----------------------------
CREATE INDEX "idx_uat_signatory_uat" ON "public"."uat_signatory" USING btree (
  "uat_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "sort_order" "pg_catalog"."int4_ops" ASC NULLS LAST,
  "signatory_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table uat_signatory
-- ----------------------------
ALTER TABLE "public"."uat_signatory" ADD CONSTRAINT "uat_signatory_pkey" PRIMARY KEY ("signatory_id");

-- ----------------------------
-- Auto increment value for uat_test_evidence
-- ----------------------------
SELECT setval('"public"."uat_test_evidence_evidence_id_seq"', 1, false);

-- ----------------------------
-- Checks structure for table uat_test_evidence
-- ----------------------------
ALTER TABLE "public"."uat_test_evidence" ADD CONSTRAINT "uat_test_evidence_file_size_bytes_check" CHECK (file_size_bytes >= 0);

-- ----------------------------
-- Primary Key structure for table uat_test_evidence
-- ----------------------------
ALTER TABLE "public"."uat_test_evidence" ADD CONSTRAINT "uat_test_evidence_pkey" PRIMARY KEY ("evidence_id");

-- ----------------------------
-- Auto increment value for uat_test_execution
-- ----------------------------
SELECT setval('"public"."uat_test_execution_execution_id_seq"', 6, true);

-- ----------------------------
-- Indexes structure for table uat_test_execution
-- ----------------------------
CREATE INDEX "idx_execution_detail" ON "public"."uat_test_execution" USING btree (
  "detail_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table uat_test_execution
-- ----------------------------
ALTER TABLE "public"."uat_test_execution" ADD CONSTRAINT "uat_test_execution_detail_id_attempt_no_key" UNIQUE ("detail_id", "attempt_no");

-- ----------------------------
-- Checks structure for table uat_test_execution
-- ----------------------------
ALTER TABLE "public"."uat_test_execution" ADD CONSTRAINT "uat_test_execution_result_check" CHECK (result::text = ANY (ARRAY['PASS'::character varying, 'FAIL'::character varying, 'BLOCKED'::character varying, 'NOT_APPLICABLE'::character varying]::text[]));
ALTER TABLE "public"."uat_test_execution" ADD CONSTRAINT "uat_test_execution_attempt_no_check" CHECK (attempt_no > 0);

-- ----------------------------
-- Primary Key structure for table uat_test_execution
-- ----------------------------
ALTER TABLE "public"."uat_test_execution" ADD CONSTRAINT "uat_test_execution_pkey" PRIMARY KEY ("execution_id");

-- ----------------------------
-- Foreign Keys structure for table manual_book
-- ----------------------------
ALTER TABLE "public"."manual_book" ADD CONSTRAINT "fk_manual_book_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."manual_book" ADD CONSTRAINT "fk_manual_book_customer" FOREIGN KEY ("customer_id") REFERENCES "public"."mst_customer" ("customer_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."manual_book" ADD CONSTRAINT "fk_manual_book_project" FOREIGN KEY ("project_id") REFERENCES "public"."mst_project" ("project_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."manual_book" ADD CONSTRAINT "fk_manual_book_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table manual_book_content
-- ----------------------------
ALTER TABLE "public"."manual_book_content" ADD CONSTRAINT "fk_manual_book_content" FOREIGN KEY ("manual_book_id") REFERENCES "public"."manual_book" ("manual_book_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table manual_book_revision
-- ----------------------------
ALTER TABLE "public"."manual_book_revision" ADD CONSTRAINT "fk_manual_book_revision" FOREIGN KEY ("manual_book_id") REFERENCES "public"."manual_book" ("manual_book_id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."manual_book_revision" ADD CONSTRAINT "fk_manual_book_revision_user" FOREIGN KEY ("saved_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table mst_menu
-- ----------------------------
ALTER TABLE "public"."mst_menu" ADD CONSTRAINT "mst_menu_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."mst_menu" ("menu_id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table mst_module
-- ----------------------------
ALTER TABLE "public"."mst_module" ADD CONSTRAINT "fk_mst_module_project" FOREIGN KEY ("project_id") REFERENCES "public"."mst_project" ("project_id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table mst_project
-- ----------------------------
ALTER TABLE "public"."mst_project" ADD CONSTRAINT "fk_mst_project_customer" FOREIGN KEY ("customer_id") REFERENCES "public"."mst_customer" ("customer_id") ON DELETE RESTRICT ON UPDATE NO ACTION;
ALTER TABLE "public"."mst_project" ADD CONSTRAINT "mst_project_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."mst_customer" ("customer_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table mst_role_menu
-- ----------------------------
ALTER TABLE "public"."mst_role_menu" ADD CONSTRAINT "mst_role_menu_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "public"."mst_menu" ("menu_id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."mst_role_menu" ADD CONSTRAINT "mst_role_menu_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "public"."mst_role" ("role_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table mst_test_scenario
-- ----------------------------
ALTER TABLE "public"."mst_test_scenario" ADD CONSTRAINT "mst_test_scenario_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table mst_test_steps
-- ----------------------------
ALTER TABLE "public"."mst_test_steps" ADD CONSTRAINT "fk_mst_test_steps_scenario" FOREIGN KEY ("scenario_id") REFERENCES "public"."mst_test_scenario" ("scenario_id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."mst_test_steps" ADD CONSTRAINT "mst_test_steps_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."mst_test_steps" ADD CONSTRAINT "mst_test_steps_scenario_id_fkey" FOREIGN KEY ("scenario_id") REFERENCES "public"."mst_test_scenario" ("scenario_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table mst_user
-- ----------------------------
ALTER TABLE "public"."mst_user" ADD CONSTRAINT "fk_mst_user_employee" FOREIGN KEY ("employee_id") REFERENCES "public"."mst_employee" ("employee_id") ON DELETE RESTRICT ON UPDATE NO ACTION;
ALTER TABLE "public"."mst_user" ADD CONSTRAINT "mst_user_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "public"."mst_employee" ("employee_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."mst_user" ADD CONSTRAINT "mst_user_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "public"."mst_role" ("role_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table uat_approval
-- ----------------------------
ALTER TABLE "public"."uat_approval" ADD CONSTRAINT "uat_approval_approval_by_fkey" FOREIGN KEY ("approval_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_approval" ADD CONSTRAINT "uat_approval_uat_id_fkey" FOREIGN KEY ("uat_id") REFERENCES "public"."uat_header" ("uat_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table uat_detail
-- ----------------------------
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "fk_uat_detail_feature" FOREIGN KEY ("feature_id") REFERENCES "public"."mst_feature" ("feature_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "fk_uat_detail_step" FOREIGN KEY ("step_id") REFERENCES "public"."mst_test_steps" ("step_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "fk_uat_detail_testing_by" FOREIGN KEY ("testing_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "uat_detail_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "public"."mst_module" ("module_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "uat_detail_scenario_id_fkey" FOREIGN KEY ("scenario_id") REFERENCES "public"."mst_test_scenario" ("scenario_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_detail" ADD CONSTRAINT "uat_detail_uat_id_fkey" FOREIGN KEY ("uat_id") REFERENCES "public"."uat_header" ("uat_id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table uat_header
-- ----------------------------
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."mst_customer" ("customer_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_pic_employee_id_fkey" FOREIGN KEY ("pic_employee_id") REFERENCES "public"."mst_employee" ("employee_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_project_id_customer_id_fkey" FOREIGN KEY ("project_id", "customer_id") REFERENCES "public"."mst_project" ("project_id", "customer_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_source_uat_id_fkey" FOREIGN KEY ("source_uat_id") REFERENCES "public"."uat_header" ("uat_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_submitted_by_fkey" FOREIGN KEY ("submitted_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_header" ADD CONSTRAINT "uat_header_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table uat_issue_link
-- ----------------------------
ALTER TABLE "public"."uat_issue_link" ADD CONSTRAINT "uat_issue_link_execution_id_fkey" FOREIGN KEY ("execution_id") REFERENCES "public"."uat_test_execution" ("execution_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_issue_link" ADD CONSTRAINT "uat_issue_link_linked_by_fkey" FOREIGN KEY ("linked_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table uat_signatory
-- ----------------------------
ALTER TABLE "public"."uat_signatory" ADD CONSTRAINT "uat_signatory_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_signatory" ADD CONSTRAINT "uat_signatory_uat_id_fkey" FOREIGN KEY ("uat_id") REFERENCES "public"."uat_header" ("uat_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table uat_test_evidence
-- ----------------------------
ALTER TABLE "public"."uat_test_evidence" ADD CONSTRAINT "uat_test_evidence_execution_id_fkey" FOREIGN KEY ("execution_id") REFERENCES "public"."uat_test_execution" ("execution_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_test_evidence" ADD CONSTRAINT "uat_test_evidence_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table uat_test_execution
-- ----------------------------
ALTER TABLE "public"."uat_test_execution" ADD CONSTRAINT "uat_test_execution_detail_id_fkey" FOREIGN KEY ("detail_id") REFERENCES "public"."uat_detail" ("detail_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_test_execution" ADD CONSTRAINT "uat_test_execution_executed_by_user_id_fkey" FOREIGN KEY ("executed_by_user_id") REFERENCES "public"."mst_user" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."uat_test_execution" ADD CONSTRAINT "uat_test_execution_testing_by_employee_id_fkey" FOREIGN KEY ("testing_by_employee_id") REFERENCES "public"."mst_employee" ("employee_id") ON DELETE NO ACTION ON UPDATE NO ACTION;
