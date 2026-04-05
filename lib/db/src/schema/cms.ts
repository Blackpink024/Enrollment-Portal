import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const cmsPrograms = pgTable("cms_programs", {
  id: integer("id").primaryKey(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  college: text("college"),
  years: integer("years"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cmsSubjects = pgTable("cms_subjects", {
  id: integer("id").primaryKey(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cmsCurriculumEntries = pgTable("cms_curriculum_entries", {
  id: integer("id").primaryKey(),
  programId: integer("program_id"),
  subjectId: integer("subject_id"),
  yearLevel: integer("year_level"),
  semester: integer("semester"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cmsSettings = pgTable("cms_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type CmsProgram = typeof cmsPrograms.$inferSelect;
export type CmsSubject = typeof cmsSubjects.$inferSelect;
export type CmsCurriculumEntry = typeof cmsCurriculumEntries.$inferSelect;
export type CmsSetting = typeof cmsSettings.$inferSelect;
