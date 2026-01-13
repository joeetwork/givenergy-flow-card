/**
 * GivEnergy Flow Card for Home Assistant
 * A beautiful energy flow visualization card
 * Power values are in Watts from API, converted to kW for display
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

      /* Energy Flow */
      .energy-flow {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        padding: 20px;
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

      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
    `;
  }

  setConfig(config) {
    if (!config.solar_power) {
      throw new Error("Please define solar_power entity");
    }
    this.config = {
      title: "GivEnergy",
      convert_power: true, // Convert W to kW (default true)
      ...config
    };
  }

  _getState(entityId) {
    if (!entityId || !this.hass.states[entityId]) return 0;
    const state = parseFloat(this.hass.states[entityId].state);
    return isNaN(state) ? 0 : state;
  }

  _getUnit(entityId) {
    if (!entityId || !this.hass.states[entityId]) return '';
    return this.hass.states[entityId].attributes?.unit_of_measurement || '';
  }

  _formatPower(value, entityId) {
    const unit = this._getUnit(entityId);
    // Convert W to kW if the sensor is in Watts
    if (unit === 'W' && this.config.convert_power) {
      return (value / 1000).toFixed(2);
    }
    return value.toFixed(2);
  }

  render() {
    if (!this.hass || !this.config) {
      return html`<div class="card">Loading...</div>`;
    }

    // Get raw values from sensors
    const solarRaw = this._getState(this.config.solar_power);
    const batteryRaw = this._getState(this.config.battery_power);
    const batterySoc = this._getState(this.config.battery_soc);
    const gridRaw = this._getState(this.config.grid_power);
    const consumptionRaw = this._getState(this.config.consumption);

    // Format power values (W -> kW conversion if needed)
    const solar = this._formatPower(solarRaw, this.config.solar_power);
    const battery = this._formatPower(Math.abs(batteryRaw), this.config.battery_power);
    const grid = this._formatPower(Math.abs(gridRaw), this.config.grid_power);
    const consumption = this._formatPower(consumptionRaw, this.config.consumption);

    // Status checks using raw values
    const isExporting = gridRaw < 0;
    const isImporting = gridRaw > 0;
    const isCharging = batteryRaw > 0;
    const isDischarging = batteryRaw < 0;
    const isSolarActive = solarRaw > 10; // More than 10W is active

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
            <div class="header-subtitle">Energy Flow</div>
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
                ${solar} kW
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
                ${consumption} kW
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
                ${isExporting ? '-' : ''}${grid} kW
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
                  ${isCharging ? `+${battery} kW` : isDischarging ? `-${battery} kW` : 'Idle'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  getCardSize() {
    return 4;
  }

  static getStubConfig() {
    return {
      solar_power: "sensor.solar_power",
      battery_power: "sensor.battery_power",
      battery_soc: "sensor.battery_soc",
      grid_power: "sensor.grid_power",
      consumption: "sensor.consumption"
    };
  }
}

customElements.define("givenergy-flow-card", GivEnergyFlowCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "givenergy-flow-card",
  name: "GivEnergy Flow Card",
  description: "Energy flow visualization with automatic W to kW conversion",
  preview: true
});

console.info(
  `%c GIVENERGY-FLOW-CARD %c v2.0.0 `,
  'color: white; background: #1a1a2e; padding: 5px 0;',
  'color: #1a1a2e; background: #fbbf24; padding: 5px 0;'
);
