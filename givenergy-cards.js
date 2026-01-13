/**
 * GivEnergy Cards for Home Assistant
 * A collection of beautiful energy visualization cards
 *
 * Cards included:
 * - givenergy-flow-card: Energy flow visualization
 * - givenergy-stat-card: Smart stat card with auto icon/color
 * - givenergy-gauge-card: Circular gauge for battery/percentages
 * - givenergy-summary-card: Today's energy summary
 * - givenergy-power-card: Detailed power display
 *
 * Power values from GivEnergy API are in Watts (W)
 * Cards automatically convert to kW for display
 */

// ============================================
// SHARED UTILITIES
// ============================================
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
  solar: { main: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)', rgb: '251, 191, 36' },
  battery: { main: '#22c55e', bg: 'rgba(34, 197, 94, 0.1)', rgb: '34, 197, 94' },
  grid: { main: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', rgb: '59, 130, 246' },
  consumption: { main: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', rgb: '16, 185, 129' },
  inverter: { main: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)', rgb: '139, 92, 246' },
  temperature: { main: '#f97316', bg: 'rgba(249, 115, 22, 0.1)', rgb: '249, 115, 22' },
};

// Shared helper functions
function getState(hass, entityId) {
  if (!entityId || !hass?.states[entityId]) return null;
  const state = parseFloat(hass.states[entityId].state);
  return isNaN(state) ? null : state;
}

function getUnit(hass, entityId) {
  if (!entityId || !hass?.states[entityId]) return '';
  return hass.states[entityId].attributes?.unit_of_measurement || '';
}

function formatPower(hass, value, entityId, convert = true) {
  if (value === null) return '--';
  const unit = getUnit(hass, entityId);
  if (unit === 'W' && convert) {
    return (value / 1000).toFixed(2);
  }
  return value.toFixed(2);
}

// ============================================
// STAT CARD
// ============================================
class GivEnergyStatCard extends LitElement {
  static get properties() {
    return { hass: { type: Object }, config: { type: Object } };
  }

  static get styles() {
    return css`
      :host { display: block; }
      .card {
        background: linear-gradient(135deg, rgba(26, 26, 46, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%);
        border-radius: 16px; padding: 20px; position: relative; overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px);
      }
      .card::before {
        content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0;
        background: radial-gradient(circle at bottom right, var(--stat-color), transparent 70%);
        opacity: 0.1; pointer-events: none;
      }
      .icon-container {
        position: absolute; top: 16px; right: 16px; width: 44px; height: 44px;
        border-radius: 12px; display: flex; align-items: center; justify-content: center;
        background: var(--stat-bg);
      }
      .icon-container svg { width: 24px; height: 24px; color: var(--stat-color); }
      .content { position: relative; z-index: 1; }
      .title { color: rgba(255, 255, 255, 0.6); font-size: 13px; font-weight: 500; margin-bottom: 4px; }
      .value-container { display: flex; align-items: baseline; gap: 6px; }
      .value { font-size: 36px; font-weight: 700; color: white; font-variant-numeric: tabular-nums; line-height: 1.1; }
      .unit { font-size: 16px; color: rgba(255, 255, 255, 0.5); }
      .subtitle { font-size: 12px; color: rgba(255, 255, 255, 0.4); margin-top: 8px; }
      .glow { position: absolute; bottom: -20px; right: -20px; width: 100px; height: 100px; border-radius: 50%; background: var(--stat-bg); filter: blur(40px); pointer-events: none; }
      .status-badge { display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; margin-top: 8px; }
      .status-badge.charging { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.discharging { background: rgba(249, 115, 22, 0.2); color: #f97316; }
      .status-badge.exporting { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.importing { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
      .status-badge.idle { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
      .status-badge.generating { background: rgba(251, 191, 36, 0.2); color: #fbbf24; }
    `;
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Please define an entity");
    this.config = {
      title: config.title || this._guessTitle(config.entity),
      type: config.type || this._guessType(config.entity),
      decimals: config.decimals !== undefined ? config.decimals : 1,
      convert_power: config.convert_power !== false,
      show_status: config.show_status || false,
      ...config
    };
  }

  _guessType(entity) {
    const lower = entity.toLowerCase();
    if (lower.includes('solar') || lower.includes('pv')) return 'solar';
    if (lower.includes('battery') || lower.includes('soc')) return 'battery';
    if (lower.includes('grid')) return 'grid';
    if (lower.includes('consumption') || lower.includes('load')) return 'consumption';
    if (lower.includes('inverter')) return 'inverter';
    return 'solar';
  }

  _guessTitle(entity) {
    const lower = entity.toLowerCase();
    if (lower.includes('solar') || lower.includes('pv')) return 'Solar Power';
    if (lower.includes('soc') || lower.includes('percent')) return 'Battery';
    if (lower.includes('battery')) return 'Battery Power';
    if (lower.includes('grid')) return 'Grid';
    if (lower.includes('consumption') || lower.includes('load')) return 'Consumption';
    return 'Power';
  }

  render() {
    if (!this.hass || !this.config) return html`<div class="card">Loading...</div>`;

    const type = this.config.type;
    const colors = COLORS[type] || COLORS.solar;
    const icon = ICONS[type] || ICONS.solar;

    let value = getState(this.hass, this.config.entity);
    const unit = getUnit(this.hass, this.config.entity);

    let displayValue = '--';
    let displayUnit = unit;
    if (value !== null) {
      if (unit === 'W' && this.config.convert_power) {
        displayValue = (value / 1000).toFixed(this.config.decimals);
        displayUnit = 'kW';
      } else if (unit === '%') {
        displayValue = Math.round(value);
      } else {
        displayValue = value.toFixed(this.config.decimals);
      }
    }

    const showAbsolute = (type === 'grid' || type === 'battery') && this.config.show_absolute !== false;
    if (showAbsolute && value !== null) displayValue = Math.abs(parseFloat(displayValue)).toFixed(this.config.decimals);

    let status = null;
    if (this.config.show_status && value !== null) {
      if (type === 'battery') {
        status = value > 0 ? { text: 'Charging', class: 'charging' } : value < 0 ? { text: 'Discharging', class: 'discharging' } : { text: 'Idle', class: 'idle' };
      } else if (type === 'grid') {
        status = value < 0 ? { text: 'Exporting', class: 'exporting' } : value > 0 ? { text: 'Importing', class: 'importing' } : { text: 'Idle', class: 'idle' };
      } else if (type === 'solar') {
        status = value > 10 ? { text: 'Generating', class: 'generating' } : { text: 'Idle', class: 'idle' };
      }
    }

    const subtitleValue = getState(this.hass, this.config.subtitle_entity);
    const subtitleUnit = this.config.subtitle_entity ? getUnit(this.hass, this.config.subtitle_entity) : '';

    return html`
      <div class="card" style="--stat-color: ${colors.main}; --stat-bg: ${colors.bg};">
        <div class="icon-container" .innerHTML=${icon}></div>
        <div class="content">
          <div class="title">${this.config.title}</div>
          <div class="value-container">
            <span class="value">${displayValue}</span>
            <span class="unit">${displayUnit}</span>
          </div>
          ${status ? html`<span class="status-badge ${status.class}">${status.text}</span>` : ''}
          ${subtitleValue !== null ? html`<div class="subtitle">${this.config.subtitle_prefix || 'Today:'} ${subtitleValue.toFixed(1)} ${subtitleUnit}</div>` : ''}
        </div>
        <div class="glow"></div>
      </div>
    `;
  }

  getCardSize() { return 2; }
  static getStubConfig() { return { entity: "sensor.solar_power", type: "solar", show_status: true }; }
}

// ============================================
// FLOW CARD
// ============================================
class GivEnergyFlowCard extends LitElement {
  static get properties() {
    return { hass: { type: Object }, config: { type: Object } };
  }

  static get styles() {
    return css`
      :host { --solar-color: #fbbf24; --battery-color: #22c55e; --grid-color: #3b82f6; --energy-color: #10b981; --glass-bg: rgba(255, 255, 255, 0.05); --glass-border: rgba(255, 255, 255, 0.1); }
      .card { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%); border-radius: 16px; padding: 20px; font-family: 'Inter', -apple-system, sans-serif; color: white; }
      .header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
      .header-icon { width: 40px; height: 40px; background: linear-gradient(135deg, var(--solar-color), var(--energy-color)); border-radius: 12px; display: flex; align-items: center; justify-content: center; }
      .header-icon svg { width: 24px; height: 24px; color: white; }
      .header-title { font-size: 18px; font-weight: 700; }
      .header-subtitle { font-size: 12px; color: rgba(255, 255, 255, 0.5); }
      .energy-flow { background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 16px; padding: 20px; backdrop-filter: blur(10px); }
      .flow-title { font-size: 14px; font-weight: 600; margin-bottom: 20px; text-align: center; }
      .flow-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; align-items: center; }
      .flow-node { text-align: center; }
      .flow-icon { width: 56px; height: 56px; margin: 0 auto 8px; border-radius: 16px; display: flex; align-items: center; justify-content: center; transition: transform 0.3s ease; }
      .flow-icon.active { animation: pulse 2s infinite; }
      .flow-icon.solar { background: rgba(251, 191, 36, 0.2); color: var(--solar-color); }
      .flow-icon.solar.active { box-shadow: 0 0 20px rgba(251, 191, 36, 0.4); }
      .flow-icon.home { background: rgba(16, 185, 129, 0.2); color: var(--energy-color); }
      .flow-icon.home.active { box-shadow: 0 0 20px rgba(16, 185, 129, 0.4); }
      .flow-icon.grid { background: rgba(59, 130, 246, 0.2); color: var(--grid-color); }
      .flow-icon.grid.active { box-shadow: 0 0 20px rgba(59, 130, 246, 0.4); }
      .flow-icon.battery { background: rgba(34, 197, 94, 0.2); color: var(--battery-color); }
      .flow-icon.battery.active { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }
      .flow-icon svg { width: 28px; height: 28px; }
      .flow-label { font-size: 12px; color: rgba(255, 255, 255, 0.5); }
      .flow-value { font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
      .flow-status { font-size: 10px; color: rgba(255, 255, 255, 0.4); }
      .flow-battery-row { grid-column: 1 / -1; display: flex; justify-content: center; margin-top: 8px; }
      @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
    `;
  }

  setConfig(config) {
    if (!config.solar_power) throw new Error("Please define solar_power entity");
    this.config = { title: "GivEnergy", convert_power: true, ...config };
  }

  render() {
    if (!this.hass || !this.config) return html`<div class="card">Loading...</div>`;

    const solarRaw = getState(this.hass, this.config.solar_power);
    const batteryRaw = getState(this.hass, this.config.battery_power);
    const batterySoc = getState(this.hass, this.config.battery_soc);
    const gridRaw = getState(this.hass, this.config.grid_power);
    const consumptionRaw = getState(this.hass, this.config.consumption);

    const solar = formatPower(this.hass, solarRaw, this.config.solar_power, this.config.convert_power);
    const battery = formatPower(this.hass, batteryRaw !== null ? Math.abs(batteryRaw) : null, this.config.battery_power, this.config.convert_power);
    const grid = formatPower(this.hass, gridRaw !== null ? Math.abs(gridRaw) : null, this.config.grid_power, this.config.convert_power);
    const consumption = formatPower(this.hass, consumptionRaw, this.config.consumption, this.config.convert_power);

    const isExporting = gridRaw < 0;
    const isImporting = gridRaw > 0;
    const isCharging = batteryRaw > 0;
    const isDischarging = batteryRaw < 0;
    const isSolarActive = solarRaw > 10;

    return html`
      <div class="card">
        <div class="header">
          <div class="header-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
          </div>
          <div><div class="header-title">${this.config.title}</div><div class="header-subtitle">Energy Flow</div></div>
        </div>
        <div class="energy-flow">
          <div class="flow-title">Live Energy Flow</div>
          <div class="flow-grid">
            <div class="flow-node">
              <div class="flow-icon solar ${isSolarActive ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
              </div>
              <div class="flow-label">Solar</div>
              <div class="flow-value" style="color: ${isSolarActive ? 'var(--solar-color)' : 'rgba(255,255,255,0.4)'}">${solar} kW</div>
            </div>
            <div class="flow-node">
              <div class="flow-icon home active">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              </div>
              <div class="flow-label">Home</div>
              <div class="flow-value" style="color: var(--energy-color)">${consumption} kW</div>
            </div>
            <div class="flow-node">
              <div class="flow-icon grid ${isImporting || isExporting ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              </div>
              <div class="flow-label">Grid</div>
              <div class="flow-value" style="color: ${isImporting || isExporting ? 'var(--grid-color)' : 'rgba(255,255,255,0.4)'}">${isExporting ? '-' : ''}${grid} kW</div>
              <div class="flow-status">${isExporting ? 'Exporting' : isImporting ? 'Importing' : 'Idle'}</div>
            </div>
            <div class="flow-battery-row">
              <div class="flow-node">
                <div class="flow-icon battery ${isCharging || isDischarging ? 'active' : ''}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="6" width="18" height="12" rx="2" ry="2"/><line x1="23" y1="13" x2="23" y2="11"/></svg>
                </div>
                <div class="flow-label">Battery</div>
                <div class="flow-value" style="color: ${isCharging || isDischarging ? 'var(--battery-color)' : 'rgba(255,255,255,0.4)'}">${batterySoc !== null ? batterySoc.toFixed(0) : '--'}%</div>
                <div class="flow-status">${isCharging ? `+${battery} kW` : isDischarging ? `-${battery} kW` : 'Idle'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  getCardSize() { return 4; }
  static getStubConfig() { return { solar_power: "sensor.solar_power", battery_power: "sensor.battery_power", battery_soc: "sensor.battery_soc", grid_power: "sensor.grid_power", consumption: "sensor.consumption" }; }
}

// ============================================
// GAUGE CARD
// ============================================
class GivEnergyGaugeCard extends LitElement {
  static get properties() {
    return { hass: { type: Object }, config: { type: Object } };
  }

  static get styles() {
    return css`
      :host { display: block; }
      .card { background: linear-gradient(135deg, rgba(26, 26, 46, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%); border-radius: 16px; padding: 20px; border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px); text-align: center; }
      .title { font-size: 14px; font-weight: 600; color: white; margin-bottom: 16px; display: flex; align-items: center; justify-content: center; gap: 8px; }
      .title svg { width: 20px; height: 20px; color: var(--gauge-color); }
      .gauge-container { position: relative; width: 160px; height: 160px; margin: 0 auto 16px; }
      .gauge-container svg { transform: rotate(-90deg); width: 100%; height: 100%; }
      .gauge-bg { fill: none; stroke: rgba(255, 255, 255, 0.1); stroke-width: 14; }
      .gauge-fill { fill: none; stroke-width: 14; stroke-linecap: round; stroke: var(--gauge-color); filter: drop-shadow(0 0 8px var(--gauge-color)); transition: stroke-dashoffset 1s ease-out; }
      .gauge-center { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; }
      .gauge-icon { margin-bottom: 4px; }
      .gauge-icon svg { width: 28px; height: 28px; color: var(--gauge-color); }
      .gauge-value { font-size: 32px; font-weight: 700; color: white; font-variant-numeric: tabular-nums; }
      .gauge-unit { font-size: 16px; color: rgba(255, 255, 255, 0.5); }
      .info-row { display: flex; justify-content: center; gap: 20px; margin-top: 12px; }
      .info-item { display: flex; align-items: center; gap: 6px; font-size: 13px; color: rgba(255, 255, 255, 0.7); }
      .info-item svg { width: 16px; height: 16px; }
      .info-item.charging svg { color: #22c55e; }
      .info-item.discharging svg { color: #f97316; }
      .info-item.temp svg { color: #f97316; }
      .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 500; margin-top: 8px; }
      .status-badge.charging { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.discharging { background: rgba(249, 115, 22, 0.2); color: #f97316; }
      .status-badge.idle { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
    `;
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Please define an entity");
    this.config = { title: config.title || "Battery", convert_power: true, ...config };
  }

  _getColor(percent) {
    if (percent > 80) return '#22c55e';
    if (percent > 50) return '#84cc16';
    if (percent > 30) return '#eab308';
    if (percent > 15) return '#f97316';
    return '#ef4444';
  }

  render() {
    if (!this.hass || !this.config) return html`<div class="card">Loading...</div>`;

    const value = getState(this.hass, this.config.entity);
    const powerRaw = getState(this.hass, this.config.power_entity);
    const temp = getState(this.hass, this.config.temp_entity);

    const percent = value !== null ? Math.max(0, Math.min(100, value)) : 0;
    const color = this._getColor(percent);
    const circumference = 2 * Math.PI * 65;
    const offset = circumference - (percent / 100) * circumference;

    const isCharging = powerRaw !== null && powerRaw > 0;
    const isDischarging = powerRaw !== null && powerRaw < 0;
    const power = formatPower(this.hass, powerRaw !== null ? Math.abs(powerRaw) : null, this.config.power_entity, this.config.convert_power);

    return html`
      <div class="card" style="--gauge-color: ${color};">
        <div class="title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="6" width="18" height="12" rx="2" ry="2"/><line x1="23" y1="13" x2="23" y2="11"/></svg>
          ${this.config.title}
        </div>
        <div class="gauge-container">
          <svg viewBox="0 0 160 160">
            <circle class="gauge-bg" cx="80" cy="80" r="65"/>
            <circle class="gauge-fill" cx="80" cy="80" r="65" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="gauge-center">
            <div class="gauge-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="6" width="18" height="12" rx="2" ry="2"/><line x1="23" y1="13" x2="23" y2="11"/></svg></div>
            <div class="gauge-value">${value !== null ? Math.round(value) : '--'}<span class="gauge-unit">%</span></div>
          </div>
        </div>
        ${powerRaw !== null ? html`<span class="status-badge ${isCharging ? 'charging' : isDischarging ? 'discharging' : 'idle'}">${isCharging ? 'Charging' : isDischarging ? 'Discharging' : 'Idle'}</span>` : ''}
        <div class="info-row">
          ${powerRaw !== null ? html`<div class="info-item ${isCharging ? 'charging' : isDischarging ? 'discharging' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>${isCharging ? '+' : isDischarging ? '-' : ''}${power} kW</div>` : ''}
          ${temp !== null ? html`<div class="info-item temp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>${temp.toFixed(1)}°C</div>` : ''}
        </div>
      </div>
    `;
  }

  getCardSize() { return 3; }
  static getStubConfig() { return { entity: "sensor.battery_soc", power_entity: "sensor.battery_power", temp_entity: "sensor.battery_temp", title: "Battery" }; }
}

// ============================================
// SUMMARY CARD
// ============================================
class GivEnergySummaryCard extends LitElement {
  static get properties() {
    return { hass: { type: Object }, config: { type: Object } };
  }

  static get styles() {
    return css`
      :host { display: block; }
      .card { background: linear-gradient(135deg, rgba(26, 26, 46, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%); border-radius: 16px; padding: 20px; border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px); }
      .title { font-size: 14px; font-weight: 600; color: white; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
      .title svg { width: 18px; height: 18px; color: #10b981; }
      .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
      .item { text-align: center; padding: 12px 8px; background: rgba(255, 255, 255, 0.03); border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.05); }
      .item-value { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.2; }
      .item-value.solar { color: #fbbf24; }
      .item-value.consumption { color: #10b981; }
      .item-value.import { color: #ef4444; }
      .item-value.export { color: #22c55e; }
      .item-label { font-size: 10px; color: rgba(255, 255, 255, 0.5); margin-top: 4px; line-height: 1.3; }
      @media (max-width: 400px) { .grid { grid-template-columns: repeat(2, 1fr); } }
    `;
  }

  setConfig(config) { this.config = { title: "Today's Summary", ...config }; }

  render() {
    if (!this.hass || !this.config) return html`<div class="card">Loading...</div>`;

    const items = [];
    if (this.config.today_solar) items.push({ value: getState(this.hass, this.config.today_solar), label: 'Generated', unit: 'kWh', type: 'solar' });
    if (this.config.today_consumption) items.push({ value: getState(this.hass, this.config.today_consumption), label: 'Consumed', unit: 'kWh', type: 'consumption' });
    if (this.config.today_import) items.push({ value: getState(this.hass, this.config.today_import), label: 'Imported', unit: 'kWh', type: 'import' });
    if (this.config.today_export) items.push({ value: getState(this.hass, this.config.today_export), label: 'Exported', unit: 'kWh', type: 'export' });

    return html`
      <div class="card">
        <div class="title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          ${this.config.title}
        </div>
        <div class="grid">
          ${items.map(item => html`<div class="item"><div class="item-value ${item.type}">${item.value !== null ? item.value.toFixed(1) : '--'}</div><div class="item-label">${item.unit} ${item.label}</div></div>`)}
        </div>
      </div>
    `;
  }

  getCardSize() { return 2; }
  static getStubConfig() { return { today_solar: "sensor.solar_energy_today", today_consumption: "sensor.consumption_today", today_import: "sensor.grid_import_today", today_export: "sensor.grid_export_today" }; }
}

// ============================================
// POWER CARD
// ============================================
class GivEnergyPowerCard extends LitElement {
  static get properties() {
    return { hass: { type: Object }, config: { type: Object } };
  }

  static get styles() {
    return css`
      :host { display: block; }
      .card { background: linear-gradient(135deg, rgba(26, 26, 46, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%); border-radius: 16px; padding: 20px; border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px); }
      .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
      .title { font-size: 16px; font-weight: 600; color: white; display: flex; align-items: center; gap: 10px; }
      .title-icon { width: 24px; height: 24px; color: var(--type-color); }
      .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 500; }
      .status-badge.active { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.exporting { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.importing { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
      .status-badge.charging { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
      .status-badge.discharging { background: rgba(249, 115, 22, 0.2); color: #f97316; }
      .status-badge.idle { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
      .metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
      .metric { text-align: center; padding: 16px 12px; background: rgba(var(--type-color-rgb), 0.1); border-radius: 12px; }
      .metric-value { font-size: 28px; font-weight: 700; color: var(--type-color); font-variant-numeric: tabular-nums; line-height: 1.1; }
      .metric-label { font-size: 11px; color: rgba(255, 255, 255, 0.5); margin-top: 6px; }
      .details-section { margin-top: 16px; padding-top: 16px; border-top: 1px solid rgba(255, 255, 255, 0.1); }
      .details-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
      .detail-item { display: flex; align-items: center; gap: 12px; padding: 12px; background: rgba(255, 255, 255, 0.03); border-radius: 10px; }
      .detail-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
      .detail-icon.import { background: rgba(239, 68, 68, 0.2); }
      .detail-icon.import svg { color: #ef4444; }
      .detail-icon.export { background: rgba(34, 197, 94, 0.2); }
      .detail-icon.export svg { color: #22c55e; }
      .detail-icon svg { width: 20px; height: 20px; }
      .detail-content { flex: 1; }
      .detail-value { font-size: 18px; font-weight: 700; color: white; font-variant-numeric: tabular-nums; }
      .detail-label { font-size: 11px; color: rgba(255, 255, 255, 0.5); }
      @media (max-width: 400px) { .metrics-grid { grid-template-columns: repeat(2, 1fr); } .details-grid { grid-template-columns: 1fr; } }
    `;
  }

  setConfig(config) {
    if (!config.type) throw new Error("Please define a type");
    this.config = { convert_power: true, ...config };
  }

  render() {
    if (!this.hass || !this.config) return html`<div class="card">Loading...</div>`;

    const type = this.config.type;
    const color = COLORS[type] || COLORS.solar;
    const icon = ICONS[type] || ICONS.solar;
    const title = this.config.title || type.charAt(0).toUpperCase() + type.slice(1);

    const powerRaw = getState(this.hass, this.config.power);
    const power = formatPower(this.hass, powerRaw !== null ? Math.abs(powerRaw) : null, this.config.power, this.config.convert_power);

    let status = 'idle', statusText = 'Idle';
    if (type === 'grid') {
      if (powerRaw < 0) { status = 'exporting'; statusText = 'Exporting'; }
      else if (powerRaw > 0) { status = 'importing'; statusText = 'Importing'; }
    } else if (type === 'battery') {
      if (powerRaw > 0) { status = 'charging'; statusText = 'Charging'; }
      else if (powerRaw < 0) { status = 'discharging'; statusText = 'Discharging'; }
    } else if (type === 'solar' && powerRaw > 10) { status = 'active'; statusText = 'Generating'; }

    const formatVal = (v, d = 1) => v !== null ? v.toFixed(d) : '--';

    return html`
      <div class="card" style="--type-color: ${color.main}; --type-color-rgb: ${color.rgb};">
        <div class="header">
          <div class="title"><span class="title-icon" .innerHTML=${icon}></span>${title}</div>
          <span class="status-badge ${status}">${statusText}</span>
        </div>
        <div class="metrics-grid">
          ${this.config.power ? html`<div class="metric"><div class="metric-value">${power}</div><div class="metric-label">Power (kW)</div></div>` : ''}
          ${this.config.voltage ? html`<div class="metric"><div class="metric-value">${formatVal(getState(this.hass, this.config.voltage), 1)}</div><div class="metric-label">Voltage (V)</div></div>` : ''}
          ${this.config.frequency ? html`<div class="metric"><div class="metric-value">${formatVal(getState(this.hass, this.config.frequency), 2)}</div><div class="metric-label">Frequency (Hz)</div></div>` : ''}
          ${this.config.current ? html`<div class="metric"><div class="metric-value">${formatVal(getState(this.hass, this.config.current), 2)}</div><div class="metric-label">Current (A)</div></div>` : ''}
          ${this.config.soc ? html`<div class="metric"><div class="metric-value">${formatVal(getState(this.hass, this.config.soc), 0)}</div><div class="metric-label">SOC (%)</div></div>` : ''}
          ${this.config.temperature ? html`<div class="metric"><div class="metric-value">${formatVal(getState(this.hass, this.config.temperature), 1)}</div><div class="metric-label">Temp (°C)</div></div>` : ''}
        </div>
        ${(this.config.today_import || this.config.today_export) ? html`
          <div class="details-section">
            <div class="details-grid">
              ${this.config.today_import ? html`
                <div class="detail-item">
                  <div class="detail-icon import"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg></div>
                  <div class="detail-content"><div class="detail-value">${formatVal(getState(this.hass, this.config.today_import), 2)} kWh</div><div class="detail-label">Imported Today</div></div>
                </div>
              ` : ''}
              ${this.config.today_export ? html`
                <div class="detail-item">
                  <div class="detail-icon export"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg></div>
                  <div class="detail-content"><div class="detail-value">${formatVal(getState(this.hass, this.config.today_export), 2)} kWh</div><div class="detail-label">Exported Today</div></div>
                </div>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  getCardSize() { return 3; }
  static getStubConfig() { return { type: "grid", power: "sensor.grid_power", voltage: "sensor.grid_voltage", frequency: "sensor.grid_frequency", today_import: "sensor.grid_import_today", today_export: "sensor.grid_export_today" }; }
}

// ============================================
// REGISTER ALL CARDS
// ============================================
customElements.define("givenergy-stat-card", GivEnergyStatCard);
customElements.define("givenergy-flow-card", GivEnergyFlowCard);
customElements.define("givenergy-gauge-card", GivEnergyGaugeCard);
customElements.define("givenergy-summary-card", GivEnergySummaryCard);
customElements.define("givenergy-power-card", GivEnergyPowerCard);

window.customCards = window.customCards || [];
window.customCards.push(
  { type: "givenergy-stat-card", name: "GivEnergy Stat Card", description: "Smart stat card with auto icon/color detection" },
  { type: "givenergy-flow-card", name: "GivEnergy Flow Card", description: "Energy flow visualization" },
  { type: "givenergy-gauge-card", name: "GivEnergy Gauge Card", description: "Circular gauge for battery/percentages" },
  { type: "givenergy-summary-card", name: "GivEnergy Summary Card", description: "Today's energy summary" },
  { type: "givenergy-power-card", name: "GivEnergy Power Card", description: "Detailed power display for any source" }
);

console.info(
  `%c GIVENERGY-CARDS %c v2.0.0 `,
  'color: white; background: #1a1a2e; padding: 5px 0;',
  'color: #1a1a2e; background: #fbbf24; padding: 5px 0;'
);
