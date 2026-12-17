/**
 * Seed script: Administration app (hospital master data) + menu, resource, actions, role permissions
 *
 * Single command:
 *   pnpm seed:administration-menu        (uses DATABASE_URL from process env)
 *   pnpm seed:administration-menu:dev    (loads .env first)
 *
 * Idempotent — safe to re-run. Role permissions are MERGED into the existing ones, never replaced.
 * The organization must already exist. The FHIR resources (organization, location, ...) and their
 * create/read/update/delete actions must exist too (seed:app-admin-fhir creates them); the script
 * warns for any that are missing.
 *
 * The app slug "administration" is also the first URL segment in hms-console (/administration/...),
 * and the menu hrefs below are app paths there. Keep all three in step.
 *
 * Two kinds of permission are involved, as in the other menu seeds:
 *   - menu key   <item-slug>:read    may OPEN the page (created here, one per menu item)
 *   - FHIR key   location:create ... may change data (already exist, see seed:app-admin-fhir)
 * Hiding a menu entry is not security: every page also checks its menu key on the server.
 *
 * Menu structure:
 *   HOSPITAL SETUP (group)
 *     ├─ Organizations
 *     ├─ Locations
 *     └─ Healthcare services
 *   PEOPLE (group)
 *     ├─ Practitioners
 *     └─ Practitioner roles
 */

import { PrismaClient } from "../prisma/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { randomUUID } from "crypto";

// ------------------------------------------------------------------ //
// Database
// ------------------------------------------------------------------ //

const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "" });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ------------------------------------------------------------------ //
// Constants
// ------------------------------------------------------------------ //

const APP_SLUG = "administration";
const APP_NAME = "Administration";
const APP_DESCRIPTION = "Hospital master data: organizations, locations, services and staff";

/** App-level resource that owns the menu permission keys. */
const MENU_RESOURCE = "administration";

const ORG_SLUG = "kumaran-gastro-and-liver-care-center";
// Our own role name (members carry it in member.role). Deliberately not "admin": that is one of Better
// Auth's built-in organization roles, with its own member/invitation powers we do not want to mix with.
const ADMIN_ROLE = "administrator";

/** FHIR resources these pages manage; linked to the app so IAM knows the app uses them. */
const FHIR_RESOURCES = [
  "organization",
  "location",
  "healthcare_service",
  "practitioner",
  "practitioner_role",
];

// ------------------------------------------------------------------ //
// Menu definition
// ------------------------------------------------------------------ //

interface MenuItem {
  label: string;
  /** Unique per app AND used as the permission key prefix (<slug>:read), which is unique globally. */
  slug: string;
  href: string;
  /** lucide icon name; must exist in hms-console's client/shell/nav-icon.tsx to be drawn. */
  icon: string;
}

interface MenuGroup {
  label: string;
  slug: string;
  items: MenuItem[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    label: "Hospital setup",
    slug: "administration-hospital-setup",
    items: [
      {
        label: "Organizations",
        slug: "administration-organizations",
        href: "/administration/organizations",
        icon: "building-2",
      },
      {
        label: "Locations",
        slug: "administration-locations",
        href: "/administration/locations",
        icon: "map-pin",
      },
      {
        label: "Healthcare services",
        slug: "administration-healthcare-services",
        href: "/administration/healthcare-services",
        icon: "briefcase-medical",
      },
    ],
  },
  {
    label: "People",
    slug: "administration-people",
    items: [
      {
        label: "Practitioners",
        slug: "administration-practitioners",
        href: "/administration/practitioners",
        icon: "stethoscope",
      },
      {
        label: "Practitioner roles",
        slug: "administration-practitioner-roles",
        href: "/administration/practitioner-roles",
        icon: "user-cog",
      },
    ],
  },
];

const ALL_ITEMS = MENU_GROUPS.flatMap((group) => group.items);

// ------------------------------------------------------------------ //
// Helpers
// ------------------------------------------------------------------ //

function permKey(itemSlug: string): string {
  return `${itemSlug}:read`;
}

// ------------------------------------------------------------------ //
// Main
// ------------------------------------------------------------------ //

async function main() {
  // ── Phase 1: Check the organization first (before writing anything) ─
  console.log("\n━━━ Phase 1: Organization ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const org = await prisma.organization.findUnique({
    where: { slug: ORG_SLUG },
  });
  if (!org) {
    throw new Error(
      `Organization "${ORG_SLUG}" not found. Check ORG_SLUG at the top of this script.`,
    );
  }
  console.log(`\n  Found org: "${org.name}" (${org.id})`);

  // ── Phase 2: App ──────────────────────────────────────────────────
  console.log("\n━━━ Phase 2: Administration App ━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const app = await prisma.app.upsert({
    where: { slug: APP_SLUG },
    create: {
      name: APP_NAME,
      slug: APP_SLUG,
      description: APP_DESCRIPTION,
      isActive: true,
    },
    update: { name: APP_NAME, description: APP_DESCRIPTION, isActive: true },
  });
  console.log(`\n  App: "${app.name}" (${app.id})`);

  // ── Phase 3: Menu nodes ───────────────────────────────────────────
  console.log("\n━━━ Phase 3: Menu Nodes ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  for (let gi = 0; gi < MENU_GROUPS.length; gi++) {
    const group = MENU_GROUPS[gi]!;

    const groupNode = await prisma.appMenuNode.upsert({
      where: { appId_slug: { appId: app.id, slug: group.slug } },
      create: {
        appId: app.id,
        label: group.label,
        slug: group.slug,
        type: "GROUP",
        order: gi,
        isVisible: true,
        permissionKeys: [],
      },
      update: { parentId: null, label: group.label, order: gi, isVisible: true },
    });
    console.log(`\n  GROUP: "${group.label}" (${groupNode.id})`);

    for (let ii = 0; ii < group.items.length; ii++) {
      const item = group.items[ii]!;
      await prisma.appMenuNode.upsert({
        where: { appId_slug: { appId: app.id, slug: item.slug } },
        create: {
          appId: app.id,
          parentId: groupNode.id,
          label: item.label,
          slug: item.slug,
          href: item.href,
          icon: item.icon,
          type: "ITEM",
          order: ii,
          isVisible: true,
          permissionKeys: [],
        },
        update: {
          parentId: groupNode.id,
          label: item.label,
          href: item.href,
          icon: item.icon,
          order: ii,
          isVisible: true,
        },
      });
      console.log(`    ITEM: "${item.label}" → ${item.href}`);
    }
  }

  // ── Phase 4: Menu resource + one read action per item ─────────────
  console.log("\n━━━ Phase 4: Resource & Actions ━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const resource = await prisma.resource.upsert({
    where: { name: MENU_RESOURCE },
    create: {
      name: MENU_RESOURCE,
      description: "Administration pages (hospital master data)",
    },
    update: { description: "Administration pages (hospital master data)" },
  });
  console.log(`\n  Resource: "${resource.name}" (${resource.id})`);

  for (const item of ALL_ITEMS) {
    const key = permKey(item.slug);
    const description = `Open the ${item.label} page`;
    const action = await prisma.resourceAction.upsert({
      where: { key },
      create: { resourceId: resource.id, name: item.label, key, description },
      update: { name: item.label, description },
    });
    console.log(`  Action: ${action.key}`);
  }

  // ── Phase 5: AppResource links ────────────────────────────────────
  console.log("\n━━━ Phase 5: AppResource Links ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  await prisma.appResource.upsert({
    where: { appId_resourceId: { appId: app.id, resourceId: resource.id } },
    create: { appId: app.id, resourceId: resource.id },
    update: {},
  });
  console.log(`\n  "${resource.name}" linked to app "${app.name}"`);

  for (const name of FHIR_RESOURCES) {
    const fhir = await prisma.resource.findUnique({ where: { name } });
    if (!fhir) {
      console.warn(
        `  WARN: FHIR resource "${name}" not found. Run seed:app-admin-fhir, then re-run this script.`,
      );
      continue;
    }
    await prisma.appResource.upsert({
      where: { appId_resourceId: { appId: app.id, resourceId: fhir.id } },
      create: { appId: app.id, resourceId: fhir.id },
      update: {},
    });
    console.log(`  "${name}" linked to app "${app.name}"`);
  }

  // ── Phase 6: permissionKeys on each ITEM menu node ────────────────
  console.log("\n━━━ Phase 6: Menu Node permissionKeys ━━━━━━━━━━━━━━━━━━━━━━");

  for (const item of ALL_ITEMS) {
    const key = permKey(item.slug);
    const { count } = await prisma.appMenuNode.updateMany({
      where: { appId: app.id, slug: item.slug },
      data: { permissionKeys: [key] },
    });
    if (count > 0) {
      console.log(`\n  "${item.slug}" → [${key}]`);
    } else {
      console.warn(`\n  WARN: No node for slug "${item.slug}"`);
    }
  }

  // ── Phase 7: Grant to the org's administrator role (merge) ───────
  //
  // getUserPermissions() reads the role's JSON { [resource]: [actions] } as "resource:action" keys,
  // so a menu key "administration-locations:read" is stored as
  // { "administration-locations": ["read"] }.
  //
  console.log("\n━━━ Phase 7: Org Role Permissions ━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const existingOrgRole = await prisma.organizationRole.findFirst({
    where: { organizationId: org.id, role: ADMIN_ROLE },
  });

  // Parse up front so malformed JSON aborts instead of being overwritten.
  const permissionMap: Record<string, string[]> = existingOrgRole
    ? (JSON.parse(existingOrgRole.permission) as Record<string, string[]>)
    : {};

  for (const item of ALL_ITEMS) {
    permissionMap[item.slug] = [
      ...new Set([...(permissionMap[item.slug] ?? []), "read"]),
    ];
  }
  const permissionJson = JSON.stringify(permissionMap);

  if (existingOrgRole) {
    await prisma.organizationRole.update({
      where: { id: existingOrgRole.id },
      data: { permission: permissionJson },
    });
    console.log(`\n  Role "${ADMIN_ROLE}" updated (permissions merged).`);
  } else {
    await prisma.organizationRole.create({
      data: {
        id: randomUUID(),
        organizationId: org.id,
        role: ADMIN_ROLE,
        permission: permissionJson,
      },
    });
    console.log(`\n  Role "${ADMIN_ROLE}" created.`);
  }

  const grantedKeys = ALL_ITEMS.map((item) => permKey(item.slug));

  // ── Summary ───────────────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✓ Seed complete.\n");
  console.log("  App:        ", APP_NAME, `(slug: ${APP_SLUG})`);
  console.log("  Org:        ", org.name, `(slug: ${ORG_SLUG})`);
  console.log("  Role:       ", ADMIN_ROLE);
  console.log("  Granted:    ", grantedKeys.join(", "));
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
