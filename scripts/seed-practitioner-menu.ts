/**
 * Seed script: Practitioner app (the doctor's outpatient and inpatient work) + menu, resource, actions, and the
 * permissions of the "practitioner-doctor" organization role.
 *
 *   pnpm seed:practitioner-menu        (uses DATABASE_URL from process env)
 *   pnpm seed:practitioner-menu:dev    (loads .env first)
 *
 * Idempotent. Role permissions are MERGED into the existing ones, never replaced. The organization must exist, and the
 * FHIR resources too (seed:app-admin-fhir); the script warns for any that are missing.
 *
 * The app slug "practitioner" is the first URL segment in hms-console (/practitioner/...). Each page has its own menu
 * key (<item-slug>:read), so the role can later be split into outpatient and inpatient by changing permissions only.
 *
 * Menu structure:
 *   OUTPATIENT (group)
 *     └─ Appointments
 *   INPATIENT (group)
 *     └─ Inpatients
 */

import { PrismaClient } from "../prisma/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { randomUUID } from "crypto";

const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "" });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const APP = { slug: "practitioner", name: "Practitioner", description: "Outpatient visits and inpatient orders for doctors" };
const ORG_SLUG = "kumaran-gastro-and-liver-care-center";
const ROLE = "practitioner-doctor";
/** Owns the menu permission keys. Not "practitioner": that is the FHIR resource. */
const MENU_RESOURCE = "practitioner-app";

/**
 * FHIR permissions of a doctor, as { resource: actions }. hms-console's screens are a demo and call none of these
 * yet; they are what the real operations will need.
 */
const FHIR_GRANTS: Record<string, string[]> = {
  patient: ["read"],
  practitioner: ["read"],
  appointment: ["read"],
  encounter: ["read", "update"],
  document_reference: ["read"],
  questionnaire_response: ["create", "read", "update"],
  observation: ["create", "read", "update"],
  condition: ["create", "read", "update"],
  service_request: ["create", "read", "update"],
  medication_request: ["create", "read", "update"],
};

/** `slug` is unique per app and is the permission key prefix; `icon` must exist in hms-console's nav-icon.tsx. */
const MENU_GROUPS = [
  {
    label: "Outpatient",
    slug: "practitioner-outpatient",
    items: [
      { label: "Appointments", slug: "practitioner-appointments", href: "/practitioner/appointments", icon: "calendar-clock" },
    ],
  },
  {
    label: "Inpatient",
    slug: "practitioner-inpatient",
    items: [{ label: "Inpatients", slug: "practitioner-inpatients", href: "/practitioner/inpatients", icon: "bed-double" }],
  },
];

const ALL_ITEMS = MENU_GROUPS.flatMap((group) => group.items);

async function main() {
  const org = await prisma.organization.findUnique({ where: { slug: ORG_SLUG } });
  if (!org) throw new Error(`Organization "${ORG_SLUG}" not found. Check ORG_SLUG at the top of this script.`);

  const app = await prisma.app.upsert({
    where: { slug: APP.slug },
    create: { ...APP, isActive: true },
    update: { name: APP.name, description: APP.description, isActive: true },
  });

  const resource = await prisma.resource.upsert({
    where: { name: MENU_RESOURCE },
    create: { name: MENU_RESOURCE, description: "Practitioner pages" },
    update: { description: "Practitioner pages" },
  });
  await prisma.appResource.upsert({
    where: { appId_resourceId: { appId: app.id, resourceId: resource.id } },
    create: { appId: app.id, resourceId: resource.id },
    update: {},
  });

  for (const [groupIndex, group] of MENU_GROUPS.entries()) {
    const groupNode = await prisma.appMenuNode.upsert({
      where: { appId_slug: { appId: app.id, slug: group.slug } },
      create: { appId: app.id, label: group.label, slug: group.slug, type: "GROUP", order: groupIndex, isVisible: true, permissionKeys: [] },
      update: { parentId: null, label: group.label, order: groupIndex, isVisible: true },
    });

    for (const [order, item] of group.items.entries()) {
      const key = `${item.slug}:read`;
      const node = { parentId: groupNode.id, label: item.label, href: item.href, icon: item.icon, order, isVisible: true, permissionKeys: [key] };
      await prisma.appMenuNode.upsert({
        where: { appId_slug: { appId: app.id, slug: item.slug } },
        create: { appId: app.id, slug: item.slug, type: "ITEM", ...node },
        update: node,
      });
      await prisma.resourceAction.upsert({
        where: { key },
        create: { resourceId: resource.id, name: item.label, key, description: `Open the ${item.label} page` },
        update: { name: item.label },
      });
      console.log(`  Menu: ${group.label} / ${item.label} → ${item.href} [${key}]`);
    }
  }

  const existing = await prisma.organizationRole.findFirst({ where: { organizationId: org.id, role: ROLE } });
  // Parse up front so malformed JSON aborts instead of being overwritten.
  const permissionMap: Record<string, string[]> = existing ? (JSON.parse(existing.permission) as Record<string, string[]>) : {};
  const grant = (name: string, actions: string[]) => {
    permissionMap[name] = [...new Set([...(permissionMap[name] ?? []), ...actions])];
  };

  for (const item of ALL_ITEMS) grant(item.slug, ["read"]);
  for (const [name, actions] of Object.entries(FHIR_GRANTS)) {
    const fhir = await prisma.resource.findUnique({ where: { name } });
    if (!fhir) {
      console.warn(`  WARN: FHIR resource "${name}" not found, not granted. Run seed:app-admin-fhir, then re-run.`);
      continue;
    }
    await prisma.appResource.upsert({
      where: { appId_resourceId: { appId: app.id, resourceId: fhir.id } },
      create: { appId: app.id, resourceId: fhir.id },
      update: {},
    });
    grant(name, actions);
  }

  const permission = JSON.stringify(permissionMap);
  if (existing) await prisma.organizationRole.update({ where: { id: existing.id }, data: { permission } });
  else await prisma.organizationRole.create({ data: { id: randomUUID(), organizationId: org.id, role: ROLE, permission } });

  console.log(`\n✓ App "${APP.name}", role "${ROLE}" ${existing ? "updated" : "created"} in "${org.name}".`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
