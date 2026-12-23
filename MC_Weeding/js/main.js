(function () {
  const STORAGE_KEY = "cm10-opened-news";

  function getOpenedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function markOpened(id) {
    const ids = new Set(getOpenedIds());
    ids.add(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  }

  function isPreviewMode() {
    return new URLSearchParams(window.location.search).has("preview");
  }

  function isUnlocked(card, now = new Date()) {
    if (isPreviewMode()) return true;
    return now.getTime() >= new Date(card.unlockAt).getTime();
  }

  function unlockedCards(now = new Date()) {
    return (window.NEWS_CARDS || []).filter((c) => isUnlocked(c, now));
  }

  function formatUnlockDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  /* ---------- Grid ---------- */

  function renderGrid() {
    const grid = document.getElementById("news-grid");
    if (!grid || !window.NEWS_CARDS) return;

    const opened = new Set(getOpenedIds());
    const now = new Date();

    grid.innerHTML = window.NEWS_CARDS.map((card, index) => {
      const unlocked = isUnlocked(card, now);
      const openedFlag = opened.has(card.id);
      const classes = [
        "news-card",
        unlocked ? "is-unlocked" : "is-locked",
        openedFlag ? "is-opened" : "",
      ]
        .filter(Boolean)
        .join(" ");

      const status = !unlocked
        ? `Dispo le ${formatUnlockDate(card.unlockAt)}`
        : openedFlag
          ? "Découverte"
          : "À ouvrir";

      return `
        <li>
          <button
            type="button"
            class="${classes}"
            data-news-id="${card.id}"
            ${unlocked ? "" : "disabled"}
            aria-label="Enveloppe ${index + 1} — ${status}"
          >
            <span class="news-mini-env" aria-hidden="true"></span>
            <span class="news-card-status">${status}</span>
          </button>
        </li>
      `;
    }).join("");
  }

  /* ---------- Overlay ---------- */

  let currentIndex = 0;
  let playlist = [];

  const overlay = document.getElementById("news-overlay");
  const btnNews = document.getElementById("btn-news");
  const btnPrev = document.getElementById("btn-prev-news");
  const btnNext = document.getElementById("btn-next-news");
  const overlayTitle = document.getElementById("overlay-title");
  const envelopeStage = document.getElementById("envelope-stage");
  const envelopeNav = document.getElementById("envelope-nav");
  const overlayHint = document.getElementById("overlay-hint");

  function openOverlay() {
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeOverlay() {
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (window.EnvelopeExperience) window.EnvelopeExperience.resetVisual();
    if (window.Fireworks) window.Fireworks.clear();
  }

  function updateNav() {
    if (!btnPrev || !btnNext) return;
    btnPrev.disabled = currentIndex <= 0;
    btnNext.disabled = currentIndex >= playlist.length - 1;
  }

  function showCardAt(index) {
    if (!playlist.length) return;
    currentIndex = Math.max(0, Math.min(index, playlist.length - 1));
    const card = playlist[currentIndex];

    overlayTitle.textContent = "Carte du mois";
    envelopeStage.hidden = false;
    envelopeNav.hidden = playlist.length < 2;
    if (overlayHint) overlayHint.hidden = false;

    // Nettoyer éventuel message vide
    const empty = overlay.querySelector(".overlay-empty");
    if (empty) empty.remove();

    window.EnvelopeExperience.play(card);
    updateNav();
  }

  function showLockedMessage() {
    openOverlay();
    overlayTitle.textContent = "Pas encore de news";
    envelopeStage.hidden = true;
    envelopeNav.hidden = true;
    if (overlayHint) overlayHint.hidden = true;

    let empty = overlay.querySelector(".overlay-empty");
    if (!empty) {
      empty = document.createElement("div");
      empty.className = "overlay-empty";
      envelopeStage.insertAdjacentElement("beforebegin", empty);
    }

    const next = (window.NEWS_CARDS || []).find((c) => !isUnlocked(c));
    empty.innerHTML = next
      ? `<p>Les enveloppes se débloquent chaque <strong>20 du mois</strong>.</p>
         <p>Prochaine carte&nbsp;: <strong>${formatUnlockDate(next.unlockAt)}</strong></p>`
      : `<p>Toutes les cartes ont été débloquées.</p>`;
  }

  function openNewsFlow(startId) {
    playlist = unlockedCards();
    if (!playlist.length) {
      showLockedMessage();
      return;
    }

    openOverlay();
    const idx = startId ? playlist.findIndex((c) => c.id === startId) : 0;
    showCardAt(idx >= 0 ? idx : 0);
  }

  /* ---------- Events ---------- */

  btnNews?.addEventListener("click", () => openNewsFlow());

  document.getElementById("news-grid")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-news-id]");
    if (!btn || btn.disabled) return;
    openNewsFlow(btn.dataset.newsId);
  });

  overlay?.querySelectorAll("[data-close-overlay]").forEach((el) => {
    el.addEventListener("click", closeOverlay);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay && !overlay.hidden) closeOverlay();
  });

  btnPrev?.addEventListener("click", () => showCardAt(currentIndex - 1));
  btnNext?.addEventListener("click", () => showCardAt(currentIndex + 1));

  window.EnvelopeExperience.init({
    onOpened() {
      const card = playlist[currentIndex];
      if (!card) return;
      markOpened(card.id);
      renderGrid();
    },
  });

  renderGrid();
})();
