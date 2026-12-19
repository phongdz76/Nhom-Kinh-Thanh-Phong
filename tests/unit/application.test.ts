import assert from "node:assert/strict";
import { test } from "node:test";
import { createAuthService } from "../../src/backend/application/auth";
import { createEstimateService } from "../../src/backend/application/estimates";
import { createLeadService } from "../../src/backend/application/leads";
import { ApplicationError } from "../../src/backend/application/errors";
import type {
  AuthRepository,
  EstimateRepository,
  LeadRepository,
} from "../../src/backend/application/ports";
import type { User } from "../../src/domain/models";
import { estimateSchema } from "../../src/domain/estimates";
import sample from "../../src/backend/infrastructure/documents/estimate-example.json";

const user: User = {
  id: "owner-id",
  name: "Owner",
  email: "owner@example.test",
  role: "owner",
};
test("estimate use cases reject stale writes before writing through their port", async () => {
  const document = estimateSchema.parse(sample.document);
  let writes = 0;
  const repository: EstimateRepository = {
    list: async () => ({ estimates: [], totalDocs: 0 }),
    get: async (id) => ({ id, updatedAt: "current-version", document }),
    findByCode: async () => [],
    save: async () => {
      writes++;
      throw new Error("Unexpected write");
    },
  };
  await assert.rejects(
    () =>
      createEstimateService(repository).saveEstimate(
        { document, updatedAt: "stale-version" },
        user,
        "00000000-0000-0000-0000-000000000000",
      ),
    (error: unknown) =>
      error instanceof ApplicationError && error.code === "conflict",
  );
  assert.equal(writes, 0);
});
test("a racing lead submission recovers the existing code through the repository", async () => {
  let reads = 0;
  let writes = 0;
  const repository: LeadRepository = {
    findByKey: async () =>
      ++reads === 1
        ? null
        : { code: "TP-EXISTING", requestHash: "same-content" },
    createWithEventAndNotification: async () => {
      writes++;
      throw new Error("Duplicate idempotency key");
    },
    updateWithEvent: async () => {
      throw new Error("Unused");
    },
    details: async () => {
      throw new Error("Unused");
    },
    list: async () => {
      throw new Error("Unused");
    },
  };
  const service = createLeadService({
    repository,
    catalog: { findPublicProduct: async () => null },
    limiter: { check: async () => {} },
    hash: () => "same-content",
    verifySubmission: async () => {},
    newCode: () => "TP-NEW",
    now: () => "2026-10-24T13:00:00Z",
    notificationConfigured: false,
  });
  const result = await service.createLead(
    {
      name: "Khách thử",
      phone: "0901234567",
      type: "consultation",
      source: "/quotation",
      contactAcknowledged: true,
      privacyVersion: "2026-10-v1",
    },
    "00000000-0000-0000-0000-000000000000",
  );
  assert.deepEqual(result, { code: "TP-EXISTING", repeated: true });
  assert.equal(writes, 1);
});

test("lead details and updates reject malformed non-UUID identifiers before touching the repository", async () => {
  let called = 0;
  const repository: LeadRepository = {
    findByKey: async () => null,
    createWithEventAndNotification: async () => {
      throw new Error("Unused");
    },
    updateWithEvent: async () => {
      called++;
      throw new Error("Unused");
    },
    details: async () => {
      called++;
      throw new Error("Unused");
    },
    list: async () => ({
      leads: [],
      page: 1,
      totalDocs: 0,
      hasNextPage: false,
    }),
  };
  const service = createLeadService({
    repository,
    catalog: { findPublicProduct: async () => null },
    limiter: { check: async () => {} },
    hash: () => "h",
    verifySubmission: async () => {},
    newCode: () => "TP-1",
    now: () => "2026-10-24T13:00:00Z",
    notificationConfigured: false,
  });
  await assert.rejects(
    () => service.leadDetails("not-a-uuid", user),
    (error: unknown) =>
      error instanceof ApplicationError && error.code === "notFound",
  );
  await assert.rejects(
    () =>
      service.updateLead("not-a-uuid", { status: "contacted", note: "" }, user),
    (error: unknown) =>
      error instanceof ApplicationError && error.code === "notFound",
  );
  assert.equal(called, 0);
});

test("changePassword rejects reusing the current password before calling repository or limiter", async () => {
  let called = 0;
  const repository: AuthRepository = {
    session: async () => null,
    login: async () => {
      throw new Error("Unused");
    },
    changePassword: async () => {
      called++;
    },
    logout: async () => {},
  };
  const authService = createAuthService(repository, {
    check: async () => {
      called++;
    },
  });
  await assert.rejects(
    () =>
      authService.changePassword(
        {
          currentPassword: "SamePassword1234",
          newPassword: "SamePassword1234",
        },
        user,
      ),
    (error: unknown) =>
      error instanceof ApplicationError && error.code === "invalid",
  );
  assert.equal(called, 0);
});
