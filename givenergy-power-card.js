/**
 * GivEnergy Power Card for Home Assistant
 * Detailed power display card (like GridMeter, SolarArrays, BatteryDetails)
 */

const LitElement = Object.getPrototypeOf(customElements.get("ha-panel-lovelace"));
const html = LitElement.prototype.html;
const css = LitElement.prototype.css;

const ICONS = {
  solar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="6" width="18" height="12" rx="2" ry="2"/><line x1="23" y1="13" x2="23" y2="11"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  consumption: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  inverter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/></svg>',
};

const COLORS = {
  solar: '#fbbf24',
  battery: '#22c55e',
  grid: '#3b82f6',
  consumption: '#10b981',
  inverter: '#8b5cf6',
};

class GivEnergyPowerCard extends LitElement {
  static get properties() {
    return {
      hass: { type: Object },
      config: { type: Object },
    };
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
      .card {
        background: linear-gradient(135deg, rgba(26, 26, 46, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%);
        border-radius: 16px;
        padding: 20px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;
      }
      .title {
        font-size: 16px;
        font-weight: 600;
        color: white;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .title-icon {
        width: 24px;
        height: 24px;
        color: var(--type-color);
      }
      .status-badge {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 500;
      }
      .status-badge.active { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.exporting { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.importing { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
      .status-badge.charging { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.discharging { background: rgba(249, 115, 22, 0.2); color: #f97316; }
      .status-badge.idle { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }

      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
      }
      .metric {
        text-align: center;
        padding: 16px 12px;
        background: rgba(var(--type-color-rgb), 0.1);
        border-radius: 12px;
      }
      .metric-value {
        font-size: 28px;
        font-weight: 700;
        color: var(--type-color);
        font-variant-numeric: tabular-nums;
        line-height: 1.1;
      }
      .metric-label {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
        margin-top: 6px;
      }

      .details-section {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      .details-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
      .detail-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 10px;
      }
      .detail-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .detail-icon.import { background: rgba(239, 68, 68, 0.2); }
      .detail-icon.import svg { color: #ef4444; }
      .detail-icon.export { background: rgba(34, 197, 94, 0.2); }
      .detail-icon.export svg { color: #22c55e; }
      .detail-icon.charge { background: rgba(34, 197, 94, 0.2); }
      .detail-icon.charge svg { color: #22c55e; }
      .detail-icon.discharge { background: rgba(249, 115, 22, 0.2); }
      .detail-icon.discharge svg { color: #f97316; }
      .detail-icon svg {
        width: 20px;
        height: 20px;
      }
      .detail-content {
        flex: 1;
      }
      .detail-value {
        font-size: 18px;
        font-weight: 700;
        color: white;
        font-variant-numeric: tabular-nums;
      }
      .detail-label {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
      }

      @media (max-width: 400px) {
        .metrics-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .details-grid {
          grid-template-columns: 1fr;
        }
      }
    `;
  }

  setConfig(config) {
    if (!config.type) {
      throw new Error("Please define a type (solar, battery, grid, consumption, inverter)");
    }
    this.config = {
      convert_power: true,
      ...config
    };
  }

  _getState(entityId) {
    if (!entityId || !this.hass?.states[entityId]) return null;
    const state = parseFloat(this.hass.states[entityId].state);
    return isNaN(state) ? null : state;
  }

  _getUnit(entityId) {
    if (!entityId || !this.hass?.states[entityId]) return '';
    return this.hass.states[entityId].attributes?.unit_of_measurement || '';
  }

  _formatPower(value, entityId) {
    if (value === null) return '--';
    const unit = this._getUnit(entityId);
    if (unit === 'W' && this.config.convert_power) {
      return (value / 1000).toFixed(2);
    }
    return value.toFixed(2);
  }

  _formatValue(value, decimals = 1) {
    if (value === null) return '--';
    return value.toFixed(decimals);
  }

  _getColorRGB(type) {
    const colors = {
      solar: '251, 191, 36',
      battery: '34, 197, 94',
      grid: '59, 130, 246',
      consumption: '16, 185, 129',
      inverter: '139, 92, 246',
    };
    return colors[type] || colors.solar;
  }

  render() {
    if (!this.hass || !this.config) {
      return html`<div class="card">Loading...</div>`;
    }

    const type = this.config.type;
    const color = COLORS[type] || COLORS.solar;
    const colorRGB = this._getColorRGB(type);
    const icon = ICONS[type] || ICONS.solar;
    const title = this.config.title || type.charAt(0).toUpperCase() + type.slice(1);

    // Get power and determine status
    const powerRaw = this._getState(this.config.power);
    const power = this._formatPower(powerRaw !== null ? Math.abs(powerRaw) : null, this.config.power);

    let status = 'idle';
    let statusText = 'Idle';
    if (type === 'grid') {
      if (powerRaw < 0) { status = 'exporting'; statusText = 'Exporting'; }
      else if (powerRaw > 0) { status = 'importing'; statusText = 'Importing'; }
    } else if (type === 'battery') {
      if (powerRaw > 0) { status = 'charging'; statusText = 'Charging'; }
      else if (powerRaw < 0) { status = 'discharging'; statusText = 'Discharging'; }
    } else if (type === 'solar') {
      if (powerRaw > 10) { status = 'active'; statusText = 'Generating'; }
    }

    return html`
      <div class="card" style="--type-color: ${color}; --type-color-rgb: ${colorRGB};">
        <div class="header">
          <div class="title">
            <span class="title-icon" .innerHTML=${icon}></span>
            ${title}
          </div>
          <span class="status-badge ${status}">${statusText}</span>
        </div>

        <div class="metrics-grid">
          ${this.config.power ? html`
            <div class="metric">
              <div class="metric-value">${power}</div>
              <div class="metric-label">Power (kW)</div>
            </div>
          ` : ''}
          ${this.config.voltage ? html`
            <div class="metric">
              <div class="metric-value">${this._formatValue(this._getState(this.config.voltage), 1)}</div>
              <div class="metric-label">Voltage (V)</div>
            </div>
          ` : ''}
          ${this.config.frequency ? html`
            <div class="metric">
              <div class="metric-value">${this._formatValue(this._getState(this.config.frequency), 2)}</div>
              <div class="metric-label">Frequency (Hz)</div>
            </div>
          ` : ''}
          ${this.config.current ? html`
            <div class="metric">
              <div class="metric-value">${this._formatValue(this._getState(this.config.current), 2)}</div>
              <div class="metric-label">Current (A)</div>
            </div>
          ` : ''}
          ${this.config.soc ? html`
            <div class="metric">
              <div class="metric-value">${this._formatValue(this._getState(this.config.soc), 0)}</div>
              <div class="metric-label">SOC (%)</div>
            </div>
          ` : ''}
          ${this.config.temperature ? html`
            <div class="metric">
              <div class="metric-value">${this._formatValue(this._getState(this.config.temperature), 1)}</div>
              <div class="metric-label">Temp (°C)</div>
            </div>
          ` : ''}
        </div>

        ${(this.config.today_import || this.config.today_export || this.config.today_charge || this.config.today_discharge || this.config.today_energy) ? html`
          <div class="details-section">
            <div class="details-grid">
              ${this.config.today_import ? html`
                <div class="detail-item">
                  <div class="detail-icon import">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
                    </svg>
                  </div>
                  <div class="detail-content">
                    <div class="detail-value">${this._formatValue(this._getState(this.config.today_import), 2)} kWh</div>
                    <div class="detail-label">Imported Today</div>
                  </div>
                </div>
              ` : ''}
              ${this.config.today_export ? html`
                <div class="detail-item">
                  <div class="detail-icon export">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
                    </svg>
                  </div>
                  <div class="detail-content">
                    <div class="detail-value">${this._formatValue(this._getState(this.config.today_export), 2)} kWh</div>
                    <div class="detail-label">Exported Today</div>
                  </div>
                </div>
              ` : ''}
              ${this.config.today_charge ? html`
                <div class="detail-item">
                  <div class="detail-icon charge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                    </svg>
                  </div>
                  <div class="detail-content">
                    <div class="detail-value">${this._formatValue(this._getState(this.config.today_charge), 2)} kWh</div>
                    <div class="detail-label">Charged Today</div>
                  </div>
                </div>
              ` : ''}
              ${this.config.today_discharge ? html`
                <div class="detail-item">
                  <div class="detail-icon discharge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/>
                    </svg>
                  </div>
                  <div class="detail-content">
                    <div class="detail-value">${this._formatValue(this._getState(this.config.today_discharge), 2)} kWh</div>
                    <div class="detail-label">Discharged Today</div>
                  </div>
                </div>
              ` : ''}
              ${this.config.today_energy ? html`
                <div class="detail-item">
                  <div class="detail-icon export">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="4"/><path d="M12 2v2"/>
                    </svg>
                  </div>
                  <div class="detail-content">
                    <div class="detail-value">${this._formatValue(this._getState(this.config.today_energy), 2)} kWh</div>
                    <div class="detail-label">Generated Today</div>
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  getCardSize() {
    return 3;
  }

  static getStubConfig() {
    return {
      type: "grid",
      title: "Grid",
      power: "sensor.grid_power",
      voltage: "sensor.grid_voltage",
      frequency: "sensor.grid_frequency",
      today_import: "sensor.grid_import_today",
      today_export: "sensor.grid_export_today"
    };
  }
}

customElements.define("givenergy-power-card", GivEnergyPowerCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "givenergy-power-card",
  name: "GivEnergy Power Card",
  description: "Detailed power display for solar, battery, grid, or inverter"
});
