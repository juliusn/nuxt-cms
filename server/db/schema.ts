import { sql } from 'drizzle-orm'
import { boolean, check, integer, jsonb, snakeCase, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import type { ContentBlock, Header, PageContent, SiteSettings } from '../../shared/types/content'

export const admins = snakeCase.table('admins', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  githubId: text().notNull().unique(),
  login: text().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const pages = snakeCase.table('pages', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().notNull().unique(),
  navigationLabel: text().notNull(),
  position: integer().notNull(),
  header: jsonb().$type<Header>(),
  seo: jsonb().$type<NonNullable<PageContent['seo']>>(),
  blocks: jsonb().$type<ContentBlock[]>().notNull().default([]),
  published: boolean().notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow()
}, table => [
  check('pages_slug_not_home_page', sql`${table.slug} <> '/'`),
  check('pages_navigation_label_required', sql`char_length(btrim(${table.navigationLabel})) > 0`),
  check('pages_position_positive', sql`${table.position} > 0`),
  unique('pages_position_unique').on(table.position)
])

export const homePage = snakeCase.table('home_page', {
  id: integer().primaryKey().default(1),
  header: jsonb().$type<Header>(),
  seo: jsonb().$type<NonNullable<PageContent['seo']>>(),
  blocks: jsonb().$type<ContentBlock[]>().notNull().default([])
}, table => [
  check('home_page_singleton', sql`${table.id} = 1`)
])

export const media = snakeCase.table('media', {
  id: uuid().primaryKey().defaultRandom(),
  storageKey: text().notNull().unique(),
  alt: text().notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const siteSettings = snakeCase.table('site_settings', {
  id: integer().primaryKey().default(1),
  name: text().notNull(),
  logo: jsonb().$type<NonNullable<SiteSettings['logo']>>(),
  favicon: jsonb().$type<NonNullable<SiteSettings['favicon']>>(),
  seo: jsonb().$type<NonNullable<SiteSettings['seo']>>()
}, table => [
  check('site_settings_singleton', sql`${table.id} = 1`),
  check('site_settings_name_required', sql`char_length(btrim(${table.name})) > 0`)
])
