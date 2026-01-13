# GivEnergy Cards for Home Assistant

A collection of beautiful energy visualization cards for Home Assistant, designed for GivEnergy solar systems.

**Power values from the GivEnergy API are in Watts (W). These cards automatically convert to kW for display.**

## Cards Included

| Card | Description |
|------|-------------|
| `givenergy-flow-card` | Energy flow visualization with animated indicators |
| `givenergy-stat-card` | Smart stat card that auto-detects type (solar/battery/grid/consumption) |
| `givenergy-gauge-card` | Circular gauge for battery SOC |
| `givenergy-summary-card` | Today's energy summary (generated, consumed, imported, exported) |
| `givenergy-power-card` | Detailed power display with voltage, frequency, and daily stats |

## Features

- Glass morphism design with dark theme
- Automatic W to kW conversion for power values
- Smart type detection based on entity names
- Animated indicators for active flows
- Fully responsive layouts

## Installation

### HACS (Recommended)

1. Open HACS in Home Assistant
2. Click the three dots menu > "Custom repositories"
3. Add `joeetwork/givenergy-flow-card` and select "Lovelace"
4. Find "GivEnergy Cards" and install
5. Add the resource (if not auto-added):
   - Settings > Dashboards > Resources
   - Add `/hacsfiles/givenergy-flow-card/givenergy-cards.js` as JavaScript Module

### Manual Installation

1. Download `givenergy-cards.js` from this repository
2. Copy to `config/www/givenergy-cards.js`
3. Add resource: `/local/givenergy-cards.js` as JavaScript Module

## Card Configuration

### Flow Card

Energy flow visualization with solar, battery, grid, and home consumption.

```yaml
type: custom:givenergy-flow-card
title: GivEnergy
solar_power: sensor.ems2308162_solar_power
battery_power: sensor.ems2308162_battery_power
battery_soc: sensor.ems2308162_battery_soc
grid_power: sensor.ems2308162_grid_power
consumption: sensor.givenergy_all_live_data
convert_power: true  # Default: true (W to kW)
```

### Stat Card

Smart stat card that auto-detects the type and shows appropriate icon/color.

```yaml
type: custom:givenergy-stat-card
entity: sensor.ems2308162_solar_power
# Optional - auto-detected from entity name:
type: solar  # solar, battery, grid, consumption, inverter
title: Solar Power
show_status: true  # Shows Generating/Charging/Exporting etc.
subtitle_entity: sensor.ems2308162_sol_power_today
subtitle_prefix: "Today:"
convert_power: true  # Default: true
```

### Gauge Card

Circular gauge for battery state of charge.

```yaml
type: custom:givenergy-gauge-card
entity: sensor.ems2308162_battery_soc
power_entity: sensor.ems2308162_battery_power
temp_entity: sensor.battery_temp  # Optional
title: Battery
convert_power: true
```

### Summary Card

Today's energy summary with 4 key metrics.

```yaml
type: custom:givenergy-summary-card
title: Today's Summary
today_solar: sensor.ems2308162_sol_power_today
today_consumption: sensor.consumption_today
today_import: sensor.ems2308162_grid_import_power_today
today_export: sensor.ems2308162_grid_export_power_today
```

### Power Card

Detailed power display with multiple metrics.

```yaml
type: custom:givenergy-power-card
type: grid  # solar, battery, grid, consumption, inverter
title: Grid Connection
power: sensor.ems2308162_grid_power
voltage: sensor.ems2308162_grid_voltage
frequency: sensor.ems2308162_grid_frequency
current: sensor.ems2308162_grid_current
today_import: sensor.ems2308162_grid_import_power_today
today_export: sensor.ems2308162_grid_export_power_today
convert_power: true
```

For battery:
```yaml
type: custom:givenergy-power-card
type: battery
title: Battery Status
power: sensor.ems2308162_battery_power
soc: sensor.ems2308162_battery_soc
temperature: sensor.battery_temp
today_charge: sensor.battery_charge_today
today_discharge: sensor.battery_discharge_today
```

For solar:
```yaml
type: custom:givenergy-power-card
type: solar
title: Solar Generation
power: sensor.ems2308162_solar_power
voltage: sensor.ems2308162_sol_voltage
today_energy: sensor.ems2308162_sol_power_today
```

## Entity Mapping

Using the GivEnergy Cloud API REST sensors (from your configuration):

| Card Parameter | Your Entity Example |
|----------------|---------------------|
| `solar_power` | `sensor.ems2308162_solar_power` (W) |
| `battery_power` | `sensor.ems2308162_battery_power` (W) |
| `battery_soc` | `sensor.ems2308162_battery_soc` (%) |
| `grid_power` | `sensor.ems2308162_grid_power` (W) |
| `consumption` | `sensor.givenergy_all_live_data` (W) |
| `today_solar` | `sensor.ems2308162_sol_power_today` (kWh) |
| `today_import` | `sensor.ems2308162_grid_import_power_today` (kWh) |
| `today_export` | `sensor.ems2308162_grid_export_power_today` (kWh) |

## Unit Handling

- **Power sensors (W)**: Automatically converted to kW (divided by 1000)
- **Energy sensors (kWh)**: Displayed as-is (meter-data endpoint already returns kWh)
- **Percentage (%)**: Displayed as integers
- **Voltage (V)**: Displayed with 1 decimal
- **Frequency (Hz)**: Displayed with 2 decimals

Set `convert_power: false` if your sensors are already in kW.

## Requirements

- Home Assistant 2023.4 or later
- GivEnergy system with REST API sensors or GivTCP integration

## Support

For issues and feature requests: https://github.com/joeetwork/givenergy-flow-card/issues
