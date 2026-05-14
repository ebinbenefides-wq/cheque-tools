export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    /*
     * Protect all routes except:
     *  - /api/auth/* (NextAuth's own endpoints)
     *  - /login
     *  - /_next/* (Next.js internals)
     *  - any file with an extension (favicon, images, etc.)
     */
    "/((?!api/auth|login|_next/static|_next/image|favicon.ico|.*\\..*$).*)",
  ],
};
