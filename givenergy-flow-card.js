/**
 * GivEnergy Flow Card for Home Assistant
 * A beautiful energy flow visualization card
 */

const LitElement = Object.getPrototypeOf(customElements.get("ha-panel-lovelace"));
const html = LitElement.prototype.html;
const css = LitElement.prototype.css;

class GivEnergyFlowCard extends LitElement {
  static get properties() {
    return {
      hass: { type: Object },
      config: { type: Object },
    };
  }

  static get styles() {
    return css`
      :host {
        --solar-color: #fbbf24;
        --battery-color: #22c55e;
        --grid-color: #3b82f6;
        --energy-color: #10b981;
        --glass-bg: rgba(255, 255, 255, 0.05);
        --glass-border: rgba(255, 255, 255, 0.1);
      }

      .card {
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%);
        border-radius: 16px;
        padding: 20px;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        color: white;
      }

      .header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 20px;
      }

      .header-icon {
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, var(--solar-color), var(--energy-color));
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .header-icon svg {
        width: 24px;
        height: 24px;
        color: white;
      }

      .header-title {
        font-size: 18px;
        font-weight: 700;
      }

      .header-subtitle {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
      }

      /* Stats Grid */
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        margin-bottom: 20px;
      }

      .stat-card {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        padding: 16px;
        position: relative;
        overflow: hidden;
        backdrop-filter: blur(10px);
      }

      .stat-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at bottom right, var(--stat-color), transparent 70%);
        opacity: 0.1;
      }

      .stat-card.solar { --stat-color: var(--solar-color); }
      .stat-card.battery { --stat-color: var(--battery-color); }
      .stat-card.grid { --stat-color: var(--grid-color); }
      .stat-card.consumption { --stat-color: var(--energy-color); }

      .stat-icon {
        position: absolute;
        top: 12px;
        right: 12px;
        width: 36px;
        height: 36px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0.8;
      }

      .stat-card.solar .stat-icon { background: rgba(251, 191, 36, 0.2); color: var(--solar-color); }
      .stat-card.battery .stat-icon { background: rgba(34, 197, 94, 0.2); color: var(--battery-color); }
      .stat-card.grid .stat-icon { background: rgba(59, 130, 246, 0.2); color: var(--grid-color); }
      .stat-card.consumption .stat-icon { background: rgba(16, 185, 129, 0.2); color: var(--energy-color); }

      .stat-icon svg {
        width: 20px;
        height: 20px;
      }

      .stat-label {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
        margin-bottom: 4px;
      }

      .stat-value {
        font-size: 28px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .stat-unit {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.5);
        margin-left: 4px;
      }

      .stat-subtitle {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.4);
        margin-top: 4px;
      }

      /* Energy Flow */
      .energy-flow {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        padding: 20px;
        margin-bottom: 20px;
        backdrop-filter: blur(10px);
      }

      .flow-title {
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 20px;
        text-align: center;
      }

      .flow-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 16px;
        align-items: center;
      }

      .flow-node {
        text-align: center;
      }

      .flow-icon {
        width: 56px;
        height: 56px;
        margin: 0 auto 8px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.3s ease;
      }

      .flow-icon.active {
        animation: pulse 2s infinite;
      }

      .flow-icon.solar { background: rgba(251, 191, 36, 0.2); color: var(--solar-color); }
      .flow-icon.solar.active { box-shadow: 0 0 20px rgba(251, 191, 36, 0.4); }

      .flow-icon.home { background: rgba(16, 185, 129, 0.2); color: var(--energy-color); }
      .flow-icon.home.active { box-shadow: 0 0 20px rgba(16, 185, 129, 0.4); }

      .flow-icon.grid { background: rgba(59, 130, 246, 0.2); color: var(--grid-color); }
      .flow-icon.grid.active { box-shadow: 0 0 20px rgba(59, 130, 246, 0.4); }

      .flow-icon.battery { background: rgba(34, 197, 94, 0.2); color: var(--battery-color); }
      .flow-icon.battery.active { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }

      .flow-icon svg {
        width: 28px;
        height: 28px;
      }

      .flow-label {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
      }

      .flow-value {
        font-size: 18px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .flow-status {
        font-size: 10px;
        color: rgba(255, 255, 255, 0.4);
      }

      .flow-battery-row {
        grid-column: 1 / -1;
        display: flex;
        justify-content: center;
        margin-top: 8px;
      }

      /* Battery Gauge */
      .battery-gauge {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        padding: 20px;
        text-align: center;
        backdrop-filter: blur(10px);
      }

      .gauge-title {
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 16px;
      }

      .gauge-circle {
        position: relative;
        width: 120px;
        height: 120px;
        margin: 0 auto 16px;
      }

      .gauge-circle svg {
        transform: rotate(-90deg);
      }

      .gauge-bg {
        fill: none;
        stroke: rgba(255, 255, 255, 0.1);
        stroke-width: 12;
      }

      .gauge-fill {
        fill: none;
        stroke-width: 12;
        stroke-linecap: round;
        transition: stroke-dashoffset 1s ease;
      }

      .gauge-fill.high { stroke: #22c55e; }
      .gauge-fill.medium { stroke: #eab308; }
      .gauge-fill.low { stroke: #ef4444; }

      .gauge-center {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
      }

      .gauge-percent {
        font-size: 28px;
        font-weight: 700;
      }

      .gauge-info {
        display: flex;
        justify-content: center;
        gap: 16px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
      }

      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }

      /* Today Stats */
      .today-stats {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        padding: 16px;
        margin-top: 20px;
        backdrop-filter: blur(10px);
      }

      .today-title {
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .today-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        text-align: center;
      }

      .today-item-value {
        font-size: 20px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .today-item-value.solar { color: var(--solar-color); }
      .today-item-value.consumption { color: var(--energy-color); }
      .today-item-value.import { color: var(--grid-color); }
      .today-item-value.export { color: var(--battery-color); }

      .today-item-label {
        font-size: 10px;
        color: rgba(255, 255, 255, 0.5);
        margin-top: 2px;
      }
    `;
  }

  setConfig(config) {
    if (!config.solar_power) {
      throw new Error("Please define solar_power entity");
    }
    this.config = {
      title: "GivEnergy",
      ...config
    };
  }

  getState(entityId) {
    if (!entityId || !this.hass.states[entityId]) return 0;
    const state = parseFloat(this.hass.states[entityId].state);
    return isNaN(state) ? 0 : state;
  }

  render() {
    if (!this.hass || !this.config) {
      return html`<div class="card">Loading...</div>`;
    }

    const solar = this.getState(this.config.solar_power);
    const battery = this.getState(this.config.battery_power);
    const batterySoc = this.getState(this.config.battery_soc);
    const grid = this.getState(this.config.grid_power);
    const consumption = this.getState(this.config.consumption);
    const todaySolar = this.getState(this.config.today_solar);
    const todayConsumption = this.getState(this.config.today_consumption);
    const todayImport = this.getState(this.config.today_import);
    const todayExport = this.getState(this.config.today_export);

    const isExporting = grid < 0;
    const isImporting = grid > 0;
    const isCharging = battery > 0;
    const isDischarging = battery < 0;
    const isSolarActive = solar > 0;

    return html`
      <div class="card">
        <!-- Header -->
        <div class="header">
          <div class="header-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
            </svg>
          </div>
          <div>
            <div class="header-title">${this.config.title}</div>
            <div class="header-subtitle">Solar Dashboard</div>
          </div>
        </div>

        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card solar">
            <div class="stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="4"/>
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
              </svg>
            </div>
            <div class="stat-label">Solar</div>
            <div class="stat-value" style="color: var(--solar-color)">
              ${solar.toFixed(1)}<span class="stat-unit">kW</span>
            </div>
            <div class="stat-subtitle">Today: ${todaySolar.toFixed(1)} kWh</div>
          </div>

          <div class="stat-card battery">
            <div class="stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="1" y="6" width="18" height="12" rx="2" ry="2"/>
                <line x1="23" y1="13" x2="23" y2="11"/>
              </svg>
            </div>
            <div class="stat-label">Battery</div>
            <div class="stat-value" style="color: var(--battery-color)">
              ${batterySoc.toFixed(0)}<span class="stat-unit">%</span>
            </div>
            <div class="stat-subtitle">${isCharging ? 'Charging' : isDischarging ? 'Discharging' : 'Idle'}: ${Math.abs(battery).toFixed(1)} kW</div>
          </div>

          <div class="stat-card grid">
            <div class="stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
            <div class="stat-label">Grid</div>
            <div class="stat-value" style="color: var(--grid-color)">
              ${Math.abs(grid).toFixed(1)}<span class="stat-unit">kW</span>
            </div>
            <div class="stat-subtitle">${isExporting ? 'Exporting' : isImporting ? 'Importing' : 'Idle'}</div>
          </div>

          <div class="stat-card consumption">
            <div class="stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <div class="stat-label">Consumption</div>
            <div class="stat-value" style="color: var(--energy-color)">
              ${consumption.toFixed(1)}<span class="stat-unit">kW</span>
            </div>
            <div class="stat-subtitle">Today: ${todayConsumption.toFixed(1)} kWh</div>
          </div>
        </div>

        <!-- Energy Flow -->
        <div class="energy-flow">
          <div class="flow-title">Live Energy Flow</div>
          <div class="flow-grid">
            <div class="flow-node">
              <div class="flow-icon solar ${isSolarActive ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="4"/>
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
                </svg>
              </div>
              <div class="flow-label">Solar</div>
              <div class="flow-value" style="color: ${isSolarActive ? 'var(--solar-color)' : 'rgba(255,255,255,0.4)'}">
                ${solar.toFixed(1)} kW
              </div>
            </div>

            <div class="flow-node">
              <div class="flow-icon home active">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
              <div class="flow-label">Home</div>
              <div class="flow-value" style="color: var(--energy-color)">
                ${consumption.toFixed(1)} kW
              </div>
            </div>

            <div class="flow-node">
              <div class="flow-icon grid ${isImporting || isExporting ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>
              </div>
              <div class="flow-label">Grid</div>
              <div class="flow-value" style="color: ${isImporting || isExporting ? 'var(--grid-color)' : 'rgba(255,255,255,0.4)'}">
                ${isExporting ? '-' : ''}${Math.abs(grid).toFixed(1)} kW
              </div>
              <div class="flow-status">${isExporting ? 'Exporting' : isImporting ? 'Importing' : 'Idle'}</div>
            </div>

            <div class="flow-battery-row">
              <div class="flow-node">
                <div class="flow-icon battery ${isCharging || isDischarging ? 'active' : ''}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="6" width="18" height="12" rx="2" ry="2"/>
                    <line x1="23" y1="13" x2="23" y2="11"/>
                  </svg>
                </div>
                <div class="flow-label">Battery</div>
                <div class="flow-value" style="color: ${isCharging || isDischarging ? 'var(--battery-color)' : 'rgba(255,255,255,0.4)'}">
                  ${batterySoc.toFixed(0)}%
                </div>
                <div class="flow-status">
                  ${isCharging ? `+${battery.toFixed(1)} kW` : isDischarging ? `${battery.toFixed(1)} kW` : 'Idle'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Today Stats -->
        <div class="today-stats">
          <div class="today-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
            Today's Summary
          </div>
          <div class="today-grid">
            <div>
              <div class="today-item-value solar">${todaySolar.toFixed(1)}</div>
              <div class="today-item-label">kWh Generated</div>
            </div>
            <div>
              <div class="today-item-value consumption">${todayConsumption.toFixed(1)}</div>
              <div class="today-item-label">kWh Consumed</div>
            </div>
            <div>
              <div class="today-item-value import">${todayImport.toFixed(1)}</div>
              <div class="today-item-label">kWh Imported</div>
            </div>
            <div>
              <div class="today-item-value export">${todayExport.toFixed(1)}</div>
              <div class="today-item-label">kWh Exported</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  getCardSize() {
    return 6;
  }

  static getStubConfig() {
    return {
      solar_power: "sensor.givtcp_solar_power",
      battery_power: "sensor.givtcp_battery_power",
      battery_soc: "sensor.givtcp_soc",
      grid_power: "sensor.givtcp_grid_power",
      consumption: "sensor.givtcp_load_power",
      battery_temp: "sensor.givtcp_battery_temp",
      today_solar: "sensor.givtcp_pv_energy_today_kwh",
      today_consumption: "sensor.givtcp_load_energy_today_kwh",
      today_import: "sensor.givtcp_import_energy_today_kwh",
      today_export: "sensor.givtcp_export_energy_today_kwh"
    };
  }
}

customElements.define("givenergy-flow-card", GivEnergyFlowCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "givenergy-flow-card",
  name: "GivEnergy Flow Card",
  description: "A beautiful energy flow visualization for GivEnergy systems",
  preview: true,
  documentationURL: "https://github.com/joeetwork/givenergy-flow-card"
});

console.info(
  `%c GIVENERGY-FLOW-CARD %c v1.0.0 `,
  'color: white; background: #1a1a2e; padding: 5px 0;',
  'color: #1a1a2e; background: #fbbf24; padding: 5px 0;'
);
