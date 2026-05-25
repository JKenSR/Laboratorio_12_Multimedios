// UserDashboard.js — <user-dashboard>
// Componente contenedor.
// Escucha el evento "usercard:greet" disparado por <user-card>
// y al recibirlo activa/toggle el atributo [pulsing] en <warning-badge>.
// Usa Shadow DOM con slots para proyectar los hijos.

class UserDashboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
    this.#addListeners();
  }

  disconnectedCallback() {
    this.removeEventListener("usercard:greet", this.#handleGreet);
  }

  #handleGreet = (event) => {
    const badge = this.querySelector("warning-badge");
    if (!badge) return;

    const { name } = event.detail;

    if (badge.hasAttribute("pulsing")) {
      badge.removeAttribute("pulsing");
      badge.textContent = `Bienvenido, ${name}`;
    } else {
      badge.setAttribute("pulsing", "");
      badge.textContent = `Sesión por expirar — ¡${name} saludó!`;
    }
  };

  #addListeners() {
    this.addEventListener("usercard:greet", this.#handleGreet);
  }

  render() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host { display: block; font-family: 'Space Mono', monospace; }
        .dashboard {
          display: flex; flex-direction: column; gap: 1rem; padding: 2rem;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 12px; box-shadow: 0 0 0 1px rgba(255,255,255,0.03), 0 24px 64px rgba(0,0,0,0.6);
          min-width: 320px; max-width: 420px; position: relative; overflow: hidden;
        }
        .dashboard::before {
          content: ""; position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px);
          background-size: 40px 40px; pointer-events: none; z-index: 0;
        }
        .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.25rem; position: relative; z-index: 1; }
        .title { font-size: 0.6rem; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(255,255,255,0.25); }
        .status-dot { width: 6px; height: 6px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 6px #22c55e; animation: blink 2s ease-in-out infinite; }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        .slots { display: flex; flex-direction: column; gap: 1rem; position: relative; z-index: 1; }
        .hint { font-size: 0.6rem; color: rgba(255,255,255,0.18); text-align: center; letter-spacing: 0.06em; padding-top: 0.25rem; position: relative; z-index: 1; }
      </style>

      <div class="dashboard" part="dashboard">
        <div class="header">
          <span class="title">Panel de usuario</span>
          <span class="status-dot"></span>
        </div>

        <div class="slots">
          <slot name="card"></slot>
          <slot name="weather"></slot>
          <slot name="badge"></slot>
          <slot></slot>
        </div>

        <p class="hint">Haz click en [Saludar] para interactuar</p>
      </div>
    `);
  }
}
customElements.define("user-dashboard", UserDashboard);