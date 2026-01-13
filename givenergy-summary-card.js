/**
 * GivEnergy Summary Card for Home Assistant
 * Today's energy summary with 4 key metrics
 */

const LitElement = Object.getPrototypeOf(customElements.get("ha-panel-lovelace"));
const html = LitElement.prototype.html;
const css = LitElement.prototype.css;

class GivEnergySummaryCard extends LitElement {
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
      .title {
        font-size: 14px;
        font-weight: 600;
        color: white;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .title svg {
        width: 18px;
        height: 18px;
        color: #10b981;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 12px;
      }
      .item {
        text-align: center;
        padding: 12px 8px;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.05);
      }
      .item-value {
        font-size: 22px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        line-height: 1.2;
      }
      .item-value.solar { color: #fbbf24; }
      .item-value.consumption { color: #10b981; }
      .item-value.import { color: #ef4444; }
      .item-value.export { color: #22c55e; }
      .item-value.battery-charge { color: #22c55e; }
      .item-value.battery-discharge { color: #f97316; }
      .item-label {
        font-size: 10px;
        color: rgba(255, 255, 255, 0.5);
        margin-top: 4px;
        line-height: 1.3;
      }
      .item-unit {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
      }
      @media (max-width: 400px) {
        .grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
    `;
  }

  setConfig(config) {
    this.config = {
      title: "Today's Summary",
      ...config
    };
  }

  _getState(entityId) {
    if (!entityId || !this.hass?.states[entityId]) return null;
    const state = parseFloat(this.hass.states[entityId].state);
    return isNaN(state) ? null : state;
  }

  _formatValue(value) {
    if (value === null) return '--';
    return value.toFixed(1);
  }

  render() {
    if (!this.hass || !this.config) {
      return html`<div class="card">Loading...</div>`;
    }

    // Get today's values (already in kWh from meter-data endpoint)
    const solar = this._getState(this.config.today_solar);
    const consumption = this._getState(this.config.today_consumption);
    const gridImport = this._getState(this.config.today_import);
    const gridExport = this._getState(this.config.today_export);
    const batteryCharge = this._getState(this.config.today_battery_charge);
    const batteryDischarge = this._getState(this.config.today_battery_discharge);

    // Determine which 4 items to show based on config
    const items = [];

    if (this.config.today_solar) {
      items.push({ value: solar, label: 'Generated', unit: 'kWh', type: 'solar' });
    }
    if (this.config.today_consumption) {
      items.push({ value: consumption, label: 'Consumed', unit: 'kWh', type: 'consumption' });
    }
    if (this.config.today_import) {
      items.push({ value: gridImport, label: 'Imported', unit: 'kWh', type: 'import' });
    }
    if (this.config.today_export) {
      items.push({ value: gridExport, label: 'Exported', unit: 'kWh', type: 'export' });
    }
    if (this.config.today_battery_charge) {
      items.push({ value: batteryCharge, label: 'Charged', unit: 'kWh', type: 'battery-charge' });
    }
    if (this.config.today_battery_discharge) {
      items.push({ value: batteryDischarge, label: 'Discharged', unit: 'kWh', type: 'battery-discharge' });
    }

    return html`
      <div class="card">
        <div class="title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
            <polyline points="17 6 23 6 23 12"/>
          </svg>
          ${this.config.title}
        </div>
        <div class="grid">
          ${items.map(item => html`
            <div class="item">
              <div class="item-value ${item.type}">${this._formatValue(item.value)}</div>
              <div class="item-label">${item.unit} ${item.label}</div>
            </div>
          `)}
        </div>
      </div>
    `;
  }

  getCardSize() {
    return 2;
  }

  static getStubConfig() {
    return {
      title: "Today's Summary",
      today_solar: "sensor.solar_energy_today",
      today_consumption: "sensor.consumption_energy_today",
      today_import: "sensor.grid_import_today",
      today_export: "sensor.grid_export_today"
    };
  }
}

customElements.define("givenergy-summary-card", GivEnergySummaryCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "givenergy-summary-card",
  name: "GivEnergy Summary Card",
  description: "Today's energy summary with key metrics"
});
