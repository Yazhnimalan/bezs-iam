/**
 * Seed script: FHIR API Resources + Actions, granted to the application-admin org role
 *
 * Single command:
 *   pnpm seed:app-admin-fhir        (uses DATABASE_URL from process env)
 *   pnpm seed:app-admin-fhir:dev    (loads .env first)
 *
 * Idempotent — safe to re-run. Existing role permissions are merged, never removed.
 * The organization and role must already exist.
 */

import { PrismaClient } from "../prisma/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// ------------------------------------------------------------------ //
// Database
// ------------------------------------------------------------------ //

const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "" });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ------------------------------------------------------------------ //
// Constants
// ------------------------------------------------------------------ //

const ORG_ID = "zPb6n9vQeKVkZyWIlufMBklGCa5lRHxT";
const ROLE_ID = "19644e86-8abd-47fd-a1ba-b9d62c1f5e63";
const ROLE_NAME = "application-admin";

const ACTIONS = ["create", "read", "update", "delete"];

// Better Auth's organization plugin reads these same permission keys:
// "organization:update" / "organization:delete" would let the role edit or
// delete the organization itself. The actions are still created, but are not
// granted to the role. Remove the entry to grant them.
const ROLE_GRANT_EXCLUSIONS: Record<string, string[]> = {
  organization: ["update", "delete"],
};

const RESOURCES = [
  "activity_definition",
  "allergy_intolerance",
  "appointment",
  "appointment_response",
  "care_plan",
  "care_team",
  "clinical_impression",
  "communication",
  "communication_request",
  "condition",
  "consent",
  "detected_issue",
  "diagnostic_report",
  "document_reference",
  "encounter",
  "endpoint",
  "episode_of_care",
  "family_member_history",
  "flag",
  "goal",
  "group",
  "healthcare_service",
  "immunization",
  "immunization_evaluation",
  "immunization_recommendation",
  "location",
  "measure",
  "measure_report",
  "medication",
  "medication_administration",
  "medication_dispense",
  "medication_knowledge",
  "medication_request",
  "medication_statement",
  "observation",
  "observation_definition",
  "organization",
  "patient",
  "plan_definition",
  "practitioner",
  "practitioner_role",
  "procedure",
  "questionnaire",
  "questionnaire_response",
  "related_person",
  "risk_assessment",
  "schedule",
  "service_request",
  "slot",
  "specimen",
  "specimen_definition",
  "task",
];

// ------------------------------------------------------------------ //
// Main
// ------------------------------------------------------------------ //

async function main() {
  // ── Phase 1: Verify org role (before writing anything) ────────────
  console.log("\n━━━ Phase 1: Organization Role ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const orgRole = await prisma.organizationRole.findUnique({
    where: { id: ROLE_ID },
    include: { organization: true },
  });
  if (!orgRole) {
    throw new Error(`Organization role "${ROLE_ID}" not found.`);
  }
  if (orgRole.organizationId !== ORG_ID || orgRole.role !== ROLE_NAME) {
    throw new Error(
      `Role "${ROLE_ID}" is "${orgRole.role}" in org "${orgRole.organizationId}", ` +
        `expected "${ROLE_NAME}" in org "${ORG_ID}".`,
    );
  }
  console.log(`\n  Org:  "${orgRole.organization.name}" (${ORG_ID})`);
  console.log(`  Role: "${orgRole.role}" (${orgRole.id})`);

  // Parse up front so malformed JSON aborts instead of being overwritten.
  const permissionMap = JSON.parse(orgRole.permission) as Record<
    string,
    string[]
  >;

  // ── Phase 2: Resources + ResourceActions ──────────────────────────
  console.log("\n━━━ Phase 2: Resources & Actions ━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  for (const name of RESOURCES) {
    const resource = await prisma.resource.upsert({
      where: { name },
      create: { name, description: `${name} API resource` },
      update: {},
    });

    for (const action of ACTIONS) {
      const key = `${name}:${action}`;
      await prisma.resourceAction.upsert({
        where: { key },
        create: {
          resourceId: resource.id,
          name: `${name} ${action}`,
          key,
          description: `${action} on ${name}`,
        },
        update: {},
      });
    }
    console.log(`  ${name}: ${ACTIONS.join(", ")}`);
  }

  // ── Phase 3: Merge permissions into the role ──────────────────────
  console.log("\n━━━ Phase 3: Org Role Permissions ━━━━━━━━━━━━━━━━━━━━━━━━━━");

  let granted = 0;
  for (const name of RESOURCES) {
    const excluded = ROLE_GRANT_EXCLUSIONS[name] ?? [];
    const actions = ACTIONS.filter((a) => !excluded.includes(a));
    permissionMap[name] = [
      ...new Set([...(permissionMap[name] ?? []), ...actions]),
    ];
    granted += actions.length;
  }

  await prisma.organizationRole.update({
    where: { id: ROLE_ID },
    data: { permission: JSON.stringify(permissionMap) },
  });

  console.log(`\n✓ Seed complete.`);
  console.log(`  Resources: ${RESOURCES.length}`);
  console.log(`  Granted to "${ROLE_NAME}": ${granted} permissions\n`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
