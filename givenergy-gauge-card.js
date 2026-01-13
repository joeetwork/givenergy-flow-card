/**
 * GivEnergy Gauge Card for Home Assistant
 * A circular gauge card for battery SOC and other percentage values
 */

const LitElement = Object.getPrototypeOf(customElements.get("ha-panel-lovelace"));
const html = LitElement.prototype.html;
const css = LitElement.prototype.css;

class GivEnergyGaugeCard extends LitElement {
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
        text-align: center;
      }
      .title {
        font-size: 14px;
        font-weight: 600;
        color: white;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
      .title svg {
        width: 20px;
        height: 20px;
        color: var(--gauge-color);
      }
      .gauge-container {
        position: relative;
        width: 160px;
        height: 160px;
        margin: 0 auto 16px;
      }
      .gauge-container svg {
        transform: rotate(-90deg);
        width: 100%;
        height: 100%;
      }
      .gauge-bg {
        fill: none;
        stroke: rgba(255, 255, 255, 0.1);
        stroke-width: 14;
      }
      .gauge-fill {
        fill: none;
        stroke-width: 14;
        stroke-linecap: round;
        stroke: var(--gauge-color);
        filter: drop-shadow(0 0 8px var(--gauge-color));
        transition: stroke-dashoffset 1s ease-out;
      }
      .gauge-center {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
      }
      .gauge-icon {
        margin-bottom: 4px;
      }
      .gauge-icon svg {
        width: 28px;
        height: 28px;
        color: var(--gauge-color);
      }
      .gauge-value {
        font-size: 32px;
        font-weight: 700;
        color: white;
        font-variant-numeric: tabular-nums;
      }
      .gauge-unit {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.5);
      }
      .info-row {
        display: flex;
        justify-content: center;
        gap: 20px;
        margin-top: 12px;
      }
      .info-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        color: rgba(255, 255, 255, 0.7);
      }
      .info-item svg {
        width: 16px;
        height: 16px;
      }
      .info-item.charging svg { color: #22c55e; }
      .info-item.discharging svg { color: #f97316; }
      .info-item.temp svg { color: #f97316; }
      .status-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 500;
        margin-top: 8px;
      }
      .status-badge.charging { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.discharging { background: rgba(249, 115, 22, 0.2); color: #f97316; }
      .status-badge.idle { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
    `;
  }

  setConfig(config) {
    if (!config.entity) {
      throw new Error("Please define an entity");
    }
    this.config = {
      title: config.title || "Battery",
      min: config.min || 0,
      max: config.max || 100,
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

  _getColor(percent) {
    if (percent > 80) return '#22c55e';
    if (percent > 50) return '#84cc16';
    if (percent > 30) return '#eab308';
    if (percent > 15) return '#f97316';
    return '#ef4444';
  }

  _formatPower(value, entityId) {
    if (value === null) return '--';
    const unit = this._getUnit(entityId);
    if (unit === 'W' && this.config.convert_power) {
      return (value / 1000).toFixed(2);
    }
    return value.toFixed(2);
  }

  render() {
    if (!this.hass || !this.config) {
      return html`<div class="card">Loading...</div>`;
    }

    const value = this._getState(this.config.entity);
    const powerRaw = this._getState(this.config.power_entity);
    const temp = this._getState(this.config.temp_entity);

    const percent = value !== null ? Math.max(0, Math.min(100, value)) : 0;
    const color = this._getColor(percent);

    const circumference = 2 * Math.PI * 65;
    const offset = circumference - (percent / 100) * circumference;

    const isCharging = powerRaw !== null && powerRaw > 0;
    const isDischarging = powerRaw !== null && powerRaw < 0;
    const power = this._formatPower(powerRaw !== null ? Math.abs(powerRaw) : null, this.config.power_entity);

    return html`
      <div class="card" style="--gauge-color: ${color};">
        <div class="title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="1" y="6" width="18" height="12" rx="2" ry="2"/>
            <line x1="23" y1="13" x2="23" y2="11"/>
          </svg>
          ${this.config.title}
        </div>

        <div class="gauge-container">
          <svg viewBox="0 0 160 160">
            <circle class="gauge-bg" cx="80" cy="80" r="65"/>
            <circle
              class="gauge-fill"
              cx="80" cy="80" r="65"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${offset}"
            />
          </svg>
          <div class="gauge-center">
            <div class="gauge-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="1" y="6" width="18" height="12" rx="2" ry="2"/>
                <line x1="23" y1="13" x2="23" y2="11"/>
              </svg>
            </div>
            <div class="gauge-value">${value !== null ? Math.round(value) : '--'}<span class="gauge-unit">%</span></div>
          </div>
        </div>

        ${powerRaw !== null ? html`
          <span class="status-badge ${isCharging ? 'charging' : isDischarging ? 'discharging' : 'idle'}">
            ${isCharging ? 'Charging' : isDischarging ? 'Discharging' : 'Idle'}
          </span>
        ` : ''}

        <div class="info-row">
          ${powerRaw !== null ? html`
            <div class="info-item ${isCharging ? 'charging' : isDischarging ? 'discharging' : ''}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
              ${isCharging ? '+' : isDischarging ? '-' : ''}${power} kW
            </div>
          ` : ''}
          ${temp !== null ? html`
            <div class="info-item temp">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
              </svg>
              ${temp.toFixed(1)}°C
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  getCardSize() {
    return 3;
  }

  static getStubConfig() {
    return {
      entity: "sensor.battery_soc",
      power_entity: "sensor.battery_power",
      temp_entity: "sensor.battery_temp",
      title: "Battery"
    };
  }
}

customElements.define("givenergy-gauge-card", GivEnergyGaugeCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "givenergy-gauge-card",
  name: "GivEnergy Gauge Card",
  description: "A circular gauge for battery and percentage values"
});
