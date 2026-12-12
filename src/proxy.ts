import { auth } from "@/auth";

export default auth((request) => {
  if (request.auth) return;

  const loginUrl = new URL("/login", request.nextUrl.origin);
  loginUrl.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );

  return Response.redirect(loginUrl);
});

export const config = {
  matcher: ["/account/:path*"],
};
