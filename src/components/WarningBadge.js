// WarningBadge.js — <warning-badge>
// Atributo reactivo: pulsing
// Usa Shadow DOM para encapsulación total

class WarningBadge extends HTMLElement {
  static get observedAttributes() {
    return ["pulsing"];
  }

  attributeChangedCallback(name, old, now) {
    if (name === "pulsing" && old !== now) {
      this.render();
    }
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  get label() {
    return this.textContent?.trim() || "Advertencia";
  }

  render() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: 'Orbitron', 'Space Mono', monospace;
        }
        .badge {
          --color: #FFE000;
          --glow: rgb(100% 90% 0% / 30%);
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.45rem 1.1rem;
          background: #111;
          border: 2px solid var(--color);
          color: var(--color);
          font-weight: 900;
          font-size: 0.75rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          border-radius: 3px;
          box-shadow: 0 0 12px var(--glow), inset 0 0 12px rgba(0,0,0,0.5);
          user-select: none;
        }
        .badge::before, .badge::after {
          content: ""; position: absolute; width: 8px; height: 8px; border-color: var(--color); border-style: solid;
        }
        .badge::before { top: -2px; left: -2px; border-width: 2px 0 0 2px; }
        .badge::after { bottom: -2px; right: -2px; border-width: 0 2px 2px 0; }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--color); flex-shrink: 0; }
        
        /* Animación optimizada mediante herencia de host */
        :host([pulsing]) .dot {
          animation: pulse 1.2s ease-in-out infinite;
        }
        :host([pulsing]) .badge {
          animation: glow-flicker 2s ease-in-out infinite alternate;
        }
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgb(255 224 0 / 70%); }
          70% { transform: scale(1.1); box-shadow: 0 0 0 8px rgb(255 224 0 / 0%); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgb(255 224 0 / 0%); }
        }
        @keyframes glow-flicker {
          0% { box-shadow: 0 0 10px var(--glow), inset 0 0 12px rgba(0,0,0,0.5); }
          100% { box-shadow: 0 0 24px var(--glow), 0 0 48px rgb(255 224 0 / 15%), inset 0 0 12px rgba(0,0,0,0.5); }
        }
      </style>

      <div class="badge" part="badge">
        <span class="dot"></span>
        <span class="icon">⚠</span>
        <span class="label">${this.label}</span>
      </div>
    `);
  }
}
customElements.define("warning-badge", WarningBadge);