/**
 * Accès au site : mot de passe demandé à l’arrivée.
 * Une fois validé, l’accès reste ouvert pour la session du navigateur.
 */
(function () {
  const STORAGE_KEY = "cm10-access";
  const PASSWORD = "MC20052017";

  function isUnlocked() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  function unlock() {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    document.documentElement.classList.remove("is-locked");
    document.getElementById("access-gate")?.remove();
    document.body.style.overflow = "";
  }

  function showGate() {
    document.documentElement.classList.add("is-locked");
    document.body.style.overflow = "hidden";

    if (document.getElementById("access-gate")) return;

    const gate = document.createElement("div");
    gate.id = "access-gate";
    gate.className = "access-gate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "access-title");
    gate.innerHTML = `
      <form class="access-card" id="access-form" autocomplete="off">
        <p class="hero-eyebrow">Clément &amp; Mélanie</p>
        <h1 id="access-title" class="access-title">Accès à l’invitation</h1>
        <p class="access-hint">Entrez le mot de passe pour découvrir le site.</p>
        <label class="sr-only" for="access-password">Mot de passe</label>
        <input
          type="password"
          id="access-password"
          class="access-input"
          name="password"
          placeholder="Mot de passe"
          autocomplete="current-password"
          required
        />
        <p class="access-error" id="access-error" role="alert" hidden>Mot de passe incorrect.</p>
        <button type="submit" class="btn btn-primary btn-block">Entrer</button>
      </form>
    `;

    document.body.appendChild(gate);

    const form = document.getElementById("access-form");
    const input = document.getElementById("access-password");
    const error = document.getElementById("access-error");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (input.value === PASSWORD) {
        unlock();
        return;
      }
      error.hidden = false;
      input.value = "";
      input.focus();
    });

    input.focus();
  }

  if (isUnlocked()) {
    document.documentElement.classList.remove("is-locked");
    return;
  }

  if (document.body) {
    showGate();
  } else {
    document.addEventListener("DOMContentLoaded", showGate);
  }
})();
