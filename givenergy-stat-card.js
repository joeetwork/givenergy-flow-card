/**
 * GivEnergy Stat Card for Home Assistant
 * A smart stat card that adapts to different energy types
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
  temperature: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>',
  voltage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
  frequency: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
};

const COLORS = {
  solar: { main: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)', glow: 'rgba(251, 191, 36, 0.4)' },
  battery: { main: '#22c55e', bg: 'rgba(34, 197, 94, 0.1)', glow: 'rgba(34, 197, 94, 0.4)' },
  grid: { main: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', glow: 'rgba(59, 130, 246, 0.4)' },
  consumption: { main: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', glow: 'rgba(16, 185, 129, 0.4)' },
  inverter: { main: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)', glow: 'rgba(139, 92, 246, 0.4)' },
  temperature: { main: '#f97316', bg: 'rgba(249, 115, 22, 0.1)', glow: 'rgba(249, 115, 22, 0.4)' },
  voltage: { main: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)', glow: 'rgba(6, 182, 212, 0.4)' },
  frequency: { main: '#ec4899', bg: 'rgba(236, 72, 153, 0.1)', glow: 'rgba(236, 72, 153, 0.4)' },
};

class GivEnergyStatCard extends LitElement {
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
        position: relative;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
      }
      .card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at bottom right, var(--stat-color), transparent 70%);
        opacity: 0.1;
        pointer-events: none;
      }
      .icon-container {
        position: absolute;
        top: 16px;
        right: 16px;
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--stat-bg);
      }
      .icon-container svg {
        width: 24px;
        height: 24px;
        color: var(--stat-color);
      }
      .content {
        position: relative;
        z-index: 1;
      }
      .title {
        color: rgba(255, 255, 255, 0.6);
        font-size: 13px;
        font-weight: 500;
        margin-bottom: 4px;
      }
      .value-container {
        display: flex;
        align-items: baseline;
        gap: 6px;
      }
      .value {
        font-size: 36px;
        font-weight: 700;
        color: white;
        font-variant-numeric: tabular-nums;
        line-height: 1.1;
      }
      .unit {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.5);
      }
      .subtitle {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
        margin-top: 8px;
      }
      .glow {
        position: absolute;
        bottom: -20px;
        right: -20px;
        width: 100px;
        height: 100px;
        border-radius: 50%;
        background: var(--stat-bg);
        filter: blur(40px);
        pointer-events: none;
      }
      .status-badge {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 500;
        margin-top: 8px;
      }
      .status-badge.charging { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.discharging { background: rgba(249, 115, 22, 0.2); color: #f97316; }
      .status-badge.exporting { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.importing { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
      .status-badge.idle { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
      .status-badge.generating { background: rgba(251, 191, 36, 0.2); color: #fbbf24; }
    `;
  }

  setConfig(config) {
    if (!config.entity) {
      throw new Error("Please define an entity");
    }
    this.config = {
      title: config.title || this._guessTitle(config.entity),
      type: config.type || this._guessType(config.entity),
      unit: config.unit,
      decimals: config.decimals !== undefined ? config.decimals : 1,
      convert_power: config.convert_power !== false, // Default true: W -> kW
      subtitle_entity: config.subtitle_entity,
      subtitle_prefix: config.subtitle_prefix || 'Today:',
      show_status: config.show_status || false,
      ...config
    };
  }

  _guessType(entity) {
    const lower = entity.toLowerCase();
    if (lower.includes('solar') || lower.includes('pv')) return 'solar';
    if (lower.includes('battery') || lower.includes('soc')) return 'battery';
    if (lower.includes('grid')) return 'grid';
    if (lower.includes('consumption') || lower.includes('load') || lower.includes('home')) return 'consumption';
    if (lower.includes('inverter')) return 'inverter';
    if (lower.includes('temp')) return 'temperature';
    if (lower.includes('voltage')) return 'voltage';
    if (lower.includes('frequency') || lower.includes('freq')) return 'frequency';
    return 'solar';
  }

  _guessTitle(entity) {
    const lower = entity.toLowerCase();
    if (lower.includes('solar') || lower.includes('pv')) return 'Solar Power';
    if (lower.includes('soc') || lower.includes('percent')) return 'Battery';
    if (lower.includes('battery')) return 'Battery Power';
    if (lower.includes('grid')) return 'Grid';
    if (lower.includes('consumption') || lower.includes('load')) return 'Consumption';
    if (lower.includes('inverter')) return 'Inverter';
    return 'Power';
  }

  _getState(entityId) {
    if (!entityId || !this.hass?.states[entityId]) return null;
    const state = parseFloat(this.hass.states[entityId].state);
    return isNaN(state) ? null : state;
  }

  _getUnit(entityId) {
    if (this.config.unit) return this.config.unit;
    if (!entityId || !this.hass?.states[entityId]) return '';
    const unit = this.hass.states[entityId].attributes?.unit_of_measurement || '';
    // If it's Watts and we're converting, show kW
    if (unit === 'W' && this.config.convert_power) return 'kW';
    return unit;
  }

  _formatValue(value, entityId) {
    if (value === null) return '--';

    const origUnit = this.hass?.states[entityId]?.attributes?.unit_of_measurement || '';

    // Convert W to kW if enabled
    if (origUnit === 'W' && this.config.convert_power) {
      value = value / 1000;
    }

    // For percentages, show as integer
    if (origUnit === '%') {
      return Math.round(value);
    }

    return value.toFixed(this.config.decimals);
  }

  _getStatus(value, type) {
    if (!this.config.show_status || value === null) return null;

    if (type === 'battery') {
      if (value > 0) return { text: 'Charging', class: 'charging' };
      if (value < 0) return { text: 'Discharging', class: 'discharging' };
      return { text: 'Idle', class: 'idle' };
    }
    if (type === 'grid') {
      if (value < 0) return { text: 'Exporting', class: 'exporting' };
      if (value > 0) return { text: 'Importing', class: 'importing' };
      return { text: 'Idle', class: 'idle' };
    }
    if (type === 'solar') {
      if (value > 0) return { text: 'Generating', class: 'generating' };
      return { text: 'Idle', class: 'idle' };
    }
    return null;
  }

  render() {
    if (!this.hass || !this.config) {
      return html`<div class="card">Loading...</div>`;
    }

    const type = this.config.type;
    const colors = COLORS[type] || COLORS.solar;
    const icon = ICONS[type] || ICONS.solar;

    let value = this._getState(this.config.entity);
    const displayValue = this._formatValue(value, this.config.entity);
    const unit = this._getUnit(this.config.entity);

    // Handle absolute value for display (grid/battery show absolute)
    const showAbsolute = (type === 'grid' || type === 'battery') && this.config.show_absolute !== false;
    const displayVal = showAbsolute && value !== null ? Math.abs(parseFloat(displayValue)) : displayValue;

    const subtitleValue = this._getState(this.config.subtitle_entity);
    const subtitleUnit = this.config.subtitle_entity ? this._getUnit(this.config.subtitle_entity) : '';

    const status = this._getStatus(value, type);

    return html`
      <div class="card" style="--stat-color: ${colors.main}; --stat-bg: ${colors.bg};">
        <div class="icon-container" .innerHTML=${icon}></div>
        <div class="content">
          <div class="title">${this.config.title}</div>
          <div class="value-container">
            <span class="value">${displayVal}</span>
            <span class="unit">${unit}</span>
          </div>
          ${status ? html`<span class="status-badge ${status.class}">${status.text}</span>` : ''}
          ${subtitleValue !== null ? html`
            <div class="subtitle">${this.config.subtitle_prefix} ${subtitleValue.toFixed(1)} ${subtitleUnit}</div>
          ` : ''}
        </div>
        <div class="glow"></div>
      </div>
    `;
  }

  getCardSize() {
    return 2;
  }

  static getStubConfig() {
    return {
      entity: "sensor.solar_power",
      type: "solar",
      title: "Solar Power",
      show_status: true
    };
  }
}

customElements.define("givenergy-stat-card", GivEnergyStatCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "givenergy-stat-card",
  name: "GivEnergy Stat Card",
  description: "A smart stat card for energy metrics"
});
