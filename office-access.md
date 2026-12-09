# Company network access

Set `OFFICE_IPS` in the web server's environment or `.env.local`. Use exact IPv4 or IPv6 addresses separated by commas. Restart the web server after a change. Start it with `npm run dev` or `npm start` so the network check runs before Next.js handles pages, assets, API requests and WebSocket upgrades.

The office's public address applies when employee traffic reaches the portal through the office internet connection. A connection directly to the server's LAN address typically uses the employee device's private address. Guest Wi-Fi, wired clients or VPN users that share the office's public address are indistinguishable here. Enforce staff-only access at the router if those networks share an address.

For a deployment behind a reverse proxy, enforce the same allowlist at the first public listener. Route traffic to the guarded web server. Keep the Express API on loopback. A same-host proxy must replace client-supplied forwarding headers with the actual client address in `X-Forwarded-For`. A proxy that hides all client information appears as the allowed localhost address. Configure `APP_ORIGIN` and `CORS_ORIGIN` on the backend to match the employee-facing portal URL.
