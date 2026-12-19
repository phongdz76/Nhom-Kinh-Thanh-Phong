import { leadSchema, leadUpdateSchema } from "@/domain/schemas";
import type { User } from "@/domain/models";
import type { CatalogRepository, LeadRepository, RateLimiter } from "./ports";
import { ApplicationError } from "./errors";

export function createLeadService(deps: {
  repository: LeadRepository;
  catalog: Pick<CatalogRepository, "findPublicProduct">;
  limiter: RateLimiter;
  hash(value: unknown): string;
  verifySubmission(token: string | undefined): Promise<void>;
  newCode(): string;
  now(): string;
  notificationConfigured: boolean;
}) {
  const { repository, catalog, limiter } = deps;
  return {
    async createLead(
      input: unknown,
      key: string | null,
      verificationToken?: string,
    ) {
      if (!key || !/^[a-f0-9-]{36}$/.test(key))
        throw new ApplicationError(
          "invalid",
          "Thiếu mã lần gửi hợp lệ. Vui lòng tải lại form.",
        );
      const values = leadSchema.parse(input);
      const phone = values.phone.startsWith("0")
        ? `+84${values.phone.slice(1)}`
        : values.phone;
      const requestHash = deps.hash({ ...values, phone });
      const contentHash = deps.hash({ ...values, phone, source: "" });
      function repeated(previous: { code: string; requestHash: string }) {
        if (previous.requestHash !== requestHash)
          throw new ApplicationError(
            "conflict",
            "Mã gửi đã được dùng cho nội dung khác. Hãy tạo yêu cầu mới.",
          );
        return { code: previous.code, repeated: true };
      }
      await limiter.check("lead-attempts-global", "all", 180, 60);
      const existing = await repository.findByKey(key);
      if (existing) return repeated(existing);
      // Replays of an already stored identical request do not need a fresh
      // single-use token and never create another lead/event/notification.
      await deps.verifySubmission(verificationToken);
      const product = values.productId
        ? await catalog.findPublicProduct(values.productId)
        : null;
      if (values.productId && !product)
        throw new ApplicationError(
          "invalid",
          "Mẫu sản phẩm không còn được công bố. Vui lòng chọn mẫu khác.",
        );
      await limiter.check("lead-global", "all", 60, 60);
      await limiter.check("lead-global-hour", "all", 300, 3600);
      await limiter.check("lead-content", contentHash, 1, 60);
      await limiter.check("lead-phone", phone, 5, 3600);
      const { contactAcknowledged, website, ...fields } = values;
      try {
        const lead = await repository.createWithEventAndNotification({
          ...fields,
          phone,
          code: deps.newCode(),
          idempotencyKey: key,
          requestHash,
          productId: product?.id || "",
          productName: product?.name || "Tư vấn phương án",
          consentAt: deps.now(),
          status: "new",
          notificationState: deps.notificationConfigured
            ? "pending"
            : "not_configured",
        });
        return { code: lead.code, repeated: false };
      } catch (error) {
        const duplicate = await repository.findByKey(key);
        if (duplicate) return repeated(duplicate);
        throw error;
      }
    },
    async updateLead(id: string, input: unknown, user: User) {
      if (!/^[a-f0-9-]{36}$/.test(id))
        throw new ApplicationError("notFound", "Không tìm thấy yêu cầu.");
      return repository.updateWithEvent(
        id,
        leadUpdateSchema.parse(input),
        user,
      );
    },
    async leadDetails(id: string, user: User) {
      if (!/^[a-f0-9-]{36}$/.test(id))
        throw new ApplicationError("notFound", "Không tìm thấy yêu cầu.");
      return repository.details(id, user);
    },
    listLeads(user: User, page: number, limit: number) {
      if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 200
      )
        throw new ApplicationError("invalid", "Phân trang không hợp lệ.");
      return repository.list(user, page, limit);
    },
  };
}
