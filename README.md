# UniFi Network Dashboard — Home Assistant App

Auto-updating Home Assistant App packaging [irqnet/unifi-dashboard](https://github.com/irqnet/unifi-dashboard) (`amd64`).

## Installation

1. In Home Assistant, go to **Settings → Apps → App Store**.
2. Open the **three-dots menu** (top-right) → **Repositories**.
3. Add `https://github.com/neildeadman/unifi-dashboard-ha` and close the dialog.
4. Find **UniFi Network Dashboard** in the App Store and click **Install**.
5. Open the **Configuration** tab and set:
   - `UNIFI_CONTROLLER_URL`: e.g. `https://192.168.1.1`
   - `UNIFI_API_KEY`: local API key from your UniFi OS console (**Settings → Control Plane → Integrations**), or leave empty and set `UNIFI_USERNAME` / `UNIFI_PASSWORD`
   - `ACCESS_PASSWORD`, `ADMIN_PASSWORD`, and `SESSION_SECRET` (at least 32 characters)
6. Click **Save**, return to **Info**, enable **Auto update**, and click **Start**.
7. Click **Open Web UI** (default port `3004`).

## Adding to the Home Assistant Sidebar

Home Assistant's native **Show in sidebar** toggle requires Ingress (`ingress: true`), which routes the app under a dynamic `/api/hassio_ingress/<token>/` subpath. Because `unifi-dashboard` is a Next.js App Router application with root-relative routes, it is exposed directly via **Open Web UI** on port `3004` instead.

To add it to your Home Assistant sidebar:

1. Go to **Settings → Dashboards → Add Dashboard**.
2. Create a new dashboard (e.g. **UniFi Network**, icon `mdi:network`, with **Show in sidebar** enabled).
3. Open the new dashboard → **Edit** (pencil icon) → **Edit view** (pencil on the tab) → change **View type** to **Panel (1 card)**.
4. Add a **Webpage** card pointing to `http://<your-ha-host-ip>:3004`.

## Automatic Updates

- Upstream commits in `irqnet/unifi-dashboard` are built daily at **04:00 UTC** into `ghcr.io/neildeadman/unifi-dashboard:latest`.
- At **04:30 UTC**, this repository checks for a new base image digest, publishes an updated `ghcr.io/neildeadman/unifi-dashboard-ha` image, and bumps `version` in `unifi-dashboard/config.yaml`.
- With **Auto update** enabled in Home Assistant, new versions are installed automatically.
