# Changelog

## 2027.01.02.36

Upstream changes from [irqnet/unifi-dashboard](https://github.com/irqnet/unifi-dashboard):

- Show a dash for throughput below 1 Mbit/s (`c16fb8c`)
- Show throughput in Mbit/s only (`ea416a8`)
- Add an Android TV app that shows the TV view (`9a214cf`)
- Show numbered WAN connections and active failover in the TV view (`1b7b5bd`)

## 2026.12.29.31

Upstream changes from [irqnet/unifi-dashboard](https://github.com/irqnet/unifi-dashboard):

- Give LG TVs a view that fits on one screen (`51fdf9d`)
- Make the dashboard faster on LG TVs (`88e6d0f`)
- Support the Chromium 53 browser of webOS 4 TVs (`d59bd4b`)
- Add LG TV app (webOS) with its own read-only access (`26d06de`)
- Show client IPs in top clients and unrecognised-traffic devices (`3c5dc37`)

## 2026.12.20.22

Upstream changes from [irqnet/unifi-dashboard](https://github.com/irqnet/unifi-dashboard):

- Top services: read the v2 traffic API, fall back to stat/stadpi (`836c0fa`)
- Add top services per household from UniFi DPI (`f2b5236`)
- Break down the "Other / gateway" row of the WAN usage tile (`551ab24`)
- Add traffic history per network, top clients and failover history (`9130faa`)
- WAN usage by network: gauges with an automatic scale (`63ec9d5`)

## 2026.12.17

Upstream changes from [irqnet/unifi-dashboard](https://github.com/irqnet/unifi-dashboard):

- **Break down the "Other / gateway" row of the WAN usage tile** (`597149d`):
  - Expandable row explaining ungrouped networks, hidden networks, VPN, and gateway/unattributable traffic
  - Per-network rates from the gateway's `network_table` byte counters when available (with client-rate fallback)
  - Admin setting to hide the row and admin diagnostics comparing WAN total vs. groups

## 2026.12.7.1

- Experimental Home Assistant Ingress proxy and `<head>` shim (`X-Ingress-Path` rewriting)

## 2026.12.2.2

- Strip `X-Frame-Options: DENY` in the HA App proxy so Home Assistant Webpage cards can embed the dashboard

## 2026.12.2.1

Initial Home Assistant App release, including upstream features from [irqnet/unifi-dashboard](https://github.com/irqnet/unifi-dashboard):

- **Traffic history, top clients & failover history** (`94801c4`): long-term SQLite history (1-min / 15-min averages), stacked VLAN group history, top clients, WAN3 backup detection, and failover history
- **Auto-scaling WAN usage gauges** (`dc300a3`): 1-2-5 stepped scale above peak with line-capacity indicator
- **Per-WAN ISP provider detection** (`28b144f`): `geo_info` lookup with manual override in Admin
- **Speedtest v2 API & failover mode fixes** (`d067e39`, `a83280c`)
- **WAN usage breakdown by VLAN group** (`b8d8a56`)
- **Guest Wi-Fi voucher management, English/German i18n, and AGPL-3.0 license**
