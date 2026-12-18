import { auth } from "@/backend/composition/services";
import { logSecurityEvent } from "@/backend/composition/security";
import {
  COOKIE,
  logout,
  requireUser,
  session,
} from "@/backend/interfaces/http/auth";
import {
  endpoint,
  json,
  readJSON,
  sameOrigin,
} from "@/backend/interfaces/http/response";

function isSecureCookie(request: Request) {
  return (
    process.env.SERVER_URL?.startsWith("https://") ||
    new URL(request.url).protocol === "https:"
  );
}

export const login = endpoint(async (request) => {
  sameOrigin(request);
  const result = await auth.login(await readJSON(request));
  const response = json({ user: result.user });
  response.cookies.set(COOKIE, result.token, {
    httpOnly: true,
    secure: isSecureCookie(request),
    sameSite: "lax",
    path: "/",
    maxAge: 28800,
  });
  return response;
});

export const logoutSession = endpoint(async (request) => {
  sameOrigin(request);
  await logout(request);
  const response = json({ ok: true });
  response.cookies.set(COOKIE, "", {
    httpOnly: true,
    secure: isSecureCookie(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
});

export const changePassword = endpoint(async (request) => {
  sameOrigin(request);
  const user = await requireUser(request);
  await auth.changePassword(await readJSON(request), user);
  logSecurityEvent({
    event: "auth_password_changed",
    status: 200,
    method: request.method,
    route: request.url,
    actorRole: user.role,
  });
  const response = json({ ok: true });
  response.cookies.set(COOKIE, "", {
    httpOnly: true,
    secure: isSecureCookie(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
});

export const getSession = endpoint(async (request) => {
  const user = await session(request.headers);
  return json({ user });
});
