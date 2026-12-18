import "server-only";

export type SecurityEventName =
  | "auth_login_failed"
  | "auth_password_changed"
  | "settings_updated"
  | "rate_limit_exceeded"
  | "origin_rejected"
  | "access_denied"
  | "server_error";

export type SecurityEventDetails = {
  event: SecurityEventName;
  status: number;
  method?: string;
  route?: string;
  actorRole?: string;
  errorName?: string;
};

function sanitizeRoute(raw?: string) {
  if (!raw) return undefined;
  try {
    return new URL(raw).pathname.slice(0, 120);
  } catch {
    return raw.split("?")[0].slice(0, 120);
  }
}

export function logSecurityEvent(details: SecurityEventDetails) {
  // Emit structured metadata only. Never log credentials, tokens, emails,
  // phone numbers, customer payloads, or database URLs.
  const payload = {
    type: "security_event",
    timestamp: new Date().toISOString(),
    event: details.event,
    status: details.status,
    ...(details.method ? { method: details.method } : {}),
    ...(details.route ? { route: sanitizeRoute(details.route) } : {}),
    ...(details.actorRole ? { actorRole: details.actorRole } : {}),
    ...(details.errorName ? { errorName: details.errorName } : {}),
  };
  if (details.status >= 500) console.error(JSON.stringify(payload));
  else console.warn(JSON.stringify(payload));
}
