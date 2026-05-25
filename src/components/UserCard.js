// UserCard.js — <user-card>
// Atributos: name, role, avatar
// Dispara evento personalizado "usercard:greet" al hacer click en [Saludar]
// Usa Shadow DOM + CSS parts

class UserCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.userName = this.getAttribute("name") ?? "Usuario";
    this.userRole = this.getAttribute("role") ?? "Invitado";
    this.userAvatar = this.getAttribute("avatar") ?? `https://api.dicebear.com/9.x/bottts/svg?seed=${this.userName}`;
    
    this.render();
    this.#addListeners();
  }

  disconnectedCallback() {
    this.shadowRoot.querySelector("button")?.removeEventListener("click", this.#handleGreet);
  }

  #handleGreet = () => {
    this.dispatchEvent(new CustomEvent("usercard:greet", {
      bubbles: true,
      composed: true,
      detail: { name: this.userName, role: this.userRole }
    }));

    const btn = this.shadowRoot.querySelector("button");
    btn.textContent = "¡Hola! 👋";
    btn.setAttribute("disabled", "");
    setTimeout(() => {
      btn.textContent = "Saludar";
      btn.removeAttribute("disabled");
    }, 2000);
  };

  #addListeners() {
    this.shadowRoot.querySelector("button")?.addEventListener("click", this.#handleGreet);
  }

  render() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host { display: block; font-family: 'Space Mono', monospace; }
        .card {
          display: flex; align-items: center; gap: 1.25rem; padding: 1.2rem 1.6rem;
          background: linear-gradient(135deg, #0f1c30 0%, #0a1220 100%);
          border: 1px solid #1e3a5f; border-radius: 8px;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.04);
          position: relative; overflow: hidden;
        }
        .card::before {
          content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
          background: linear-gradient(180deg, #3b82f6, #1d4ed8); border-radius: 8px 0 0 8px;
        }
        img { --size: 64px; width: var(--size); height: var(--size); border-radius: 50%; border: 2px solid #1e40af; background: #0f172a; display: block; object-fit: cover; }
        .avatar-wrap { position: relative; flex-shrink: 0; }
        .avatar-wrap::after {
          content: ""; position: absolute; bottom: 2px; right: 2px; width: 12px; height: 12px;
          background: #22c55e; border-radius: 50%; border: 2px solid #0a1220; box-shadow: 0 0 6px #22c55e;
        }
        .info { display: flex; flex-direction: column; gap: 0.2rem; flex: 1; }
        .name { font-size: 1rem; font-weight: 700; color: #e2e8f0; letter-spacing: 0.03em; }
        .role { font-size: 0.7rem; color: #60a5fa; letter-spacing: 0.08em; text-transform: uppercase; }
        button {
          margin-top: 0.6rem; padding: 0.35rem 0.9rem; background: transparent; border: 1px solid #3b82f6;
          color: #60a5fa; font-family: inherit; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.08em;
          border-radius: 4px; cursor: pointer; transition: background 0.2s, color 0.2s; align-self: flex-start;
        }
        button:hover:not([disabled]) { background: #1d4ed8; color: #fff; box-shadow: 0 0 12px rgba(59,130,246,0.4); }
        button[disabled] { opacity: 0.6; cursor: not-allowed; }
      </style>

      <div class="card" part="card">
        <div class="avatar-wrap">
          <img src="${this.userAvatar}" alt="Avatar de ${this.userName}">
        </div>
        <div class="info">
          <span class="name">${this.userName}</span>
          <span class="role">${this.userRole}</span>
          <button>Saludar</button>
        </div>
      </div>
    `);
  }
}
customElements.define("user-card", UserCard);