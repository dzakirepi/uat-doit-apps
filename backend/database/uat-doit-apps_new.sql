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

 Date: 01/12/2026 10:07:17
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
