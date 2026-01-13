# GivEnergy Flow Card

A beautiful energy flow visualization card for Home Assistant, designed for GivEnergy solar systems with GivTCP integration.

## Features

- Glass morphism design with dark theme
- Real-time energy flow visualization
- Battery state of charge gauge
- Today's energy summary
- Animated indicators for active flows
- Fully responsive layout

## Installation

### HACS (Recommended)

1. Open HACS in Home Assistant
2. Click the three dots menu in the top right
3. Select "Custom repositories"
4. Add this repository URL and select "Lovelace" as the category
5. Click "Add"
6. Find "GivEnergy Flow Card" in the Frontend section and install it
7. Restart Home Assistant

### Manual Installation

1. Download `givenergy-flow-card.js` from this repository
2. Copy it to your `config/www/` folder
3. Add the resource in Home Assistant:
   - Go to Settings > Dashboards > Resources
   - Add `/local/givenergy-flow-card.js` as JavaScript Module

## Configuration

Add the card to your dashboard using the UI or YAML:

```yaml
type: custom:givenergy-flow-card
title: GivEnergy
solar_power: sensor.givtcp_solar_power
battery_power: sensor.givtcp_battery_power
battery_soc: sensor.givtcp_soc
grid_power: sensor.givtcp_grid_power
consumption: sensor.givtcp_load_power
battery_temp: sensor.givtcp_battery_temp
today_solar: sensor.givtcp_pv_energy_today_kwh
today_consumption: sensor.givtcp_load_energy_today_kwh
today_import: sensor.givtcp_import_energy_today_kwh
today_export: sensor.givtcp_export_energy_today_kwh
```

### Entity Configuration

| Option | Required | Description |
|--------|----------|-------------|
| `solar_power` | Yes | Solar power sensor (kW) |
| `battery_power` | Yes | Battery power sensor (kW). Positive = charging, negative = discharging |
| `battery_soc` | Yes | Battery state of charge (%) |
| `grid_power` | Yes | Grid power sensor (kW). Positive = importing, negative = exporting |
| `consumption` | Yes | Home consumption sensor (kW) |
| `battery_temp` | No | Battery temperature sensor (C) |
| `today_solar` | No | Today's solar generation (kWh) |
| `today_consumption` | No | Today's consumption (kWh) |
| `today_import` | No | Today's grid import (kWh) |
| `today_export` | No | Today's grid export (kWh) |
| `title` | No | Card title (default: "GivEnergy") |

### Finding Your Entity IDs

If you're using GivTCP, your entities will typically follow patterns like:

- `sensor.givtcp_SERIAL_solar_power`
- `sensor.givtcp_SERIAL_battery_power`
- `sensor.givtcp_SERIAL_soc`
- `sensor.givtcp_SERIAL_grid_power`
- `sensor.givtcp_SERIAL_load_power`

Replace `SERIAL` with your inverter serial number, or check Developer Tools > States to find your exact entity IDs.

## Requirements

- Home Assistant 2023.4 or later
- GivTCP integration for GivEnergy systems
- A GivEnergy inverter with battery and solar

## Support

For issues and feature requests, please open an issue on GitHub.
