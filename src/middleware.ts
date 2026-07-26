import { auth } from "@/auth"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const isMockLoggedIn = req.cookies.get("mock_logged_in")?.value === "true"
  const userIsLoggedIn = isLoggedIn || isMockLoggedIn
  
  const isOnDashboard = req.nextUrl.pathname.startsWith("/dashboard")
  const isOnAuthPage = req.nextUrl.pathname.startsWith("/auth")

  if (isOnDashboard && !userIsLoggedIn) {
    return Response.redirect(new URL("/auth", req.nextUrl))
  }

  if (isOnAuthPage && userIsLoggedIn) {
    return Response.redirect(new URL("/dashboard", req.nextUrl))
  }
})

export const config = {
  // Matches dashboard and auth pages, avoiding static assets
  matcher: ["/dashboard/:path*", "/auth"],
}
