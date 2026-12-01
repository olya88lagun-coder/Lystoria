# Curated media (not public)

Depth artwork for closed worlds lives here — portraits, places, atmospheres,
and covers. Next.js does **not** serve this folder as static files.

The only read path is `GET /api/media/[...path]` after identity, world-access
checks, and rate limiting. Keep logical URL paths the same
(`/portraits/...`, `/places/...`, …); the client rewrites them through
`mediaUrl()`.
