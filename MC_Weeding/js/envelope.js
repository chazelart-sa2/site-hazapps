/**
 * Interaction enveloppe façon booster Pokémon TCGP :
 * 1) swipe vers le haut sur le rabat → ouverture + feux d'artifice
 * 2) glissement automatique vers le bas → papier révélé
 */
window.EnvelopeExperience = (function () {
  const SWIPE_UP_THRESHOLD = 36;

  let stage;
  let envelope;
  let flap;
  let letter;
  let hint;
  let onOpened;
  let revealTimer = null;

  let phase = "closed"; // closed | opening | revealed
  let pointerId = null;
  let startY = 0;
  let lastY = 0;
  let tracking = false;
  let openedViaGesture = false;

  function setHint(text) {
    if (hint) hint.textContent = text;
  }

  function clearRevealTimer() {
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
  }

  function resetVisual() {
    clearRevealTimer();
    phase = "closed";
    openedViaGesture = false;
    envelope.classList.remove("is-sliding", "is-opened");
    flap.classList.remove("is-open");
    letter.classList.remove("is-visible", "is-open");
    envelope.style.transform = "";
    flap.style.transform = "";
    setHint("Glissez vers le haut sur le rabat pour ouvrir l’enveloppe");
    if (window.Fireworks) window.Fireworks.clear();
  }

  function revealLetter() {
    if (phase === "revealed") return;
    phase = "revealed";
    clearRevealTimer();

    envelope.classList.add("is-sliding", "is-opened");
    envelope.style.transform = "";
    letter.classList.add("is-visible");
    setHint("La carte du mois est révélée");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => letter.classList.add("is-open"));
    });

    if (typeof onOpened === "function") onOpened();
  }

  function openFlap() {
    if (phase !== "closed") return;
    phase = "opening";
    flap.classList.add("is-open");
    flap.style.transform = "";
    setHint("Ouverture…");

    const rect = stage.getBoundingClientRect();
    const envRect = envelope.getBoundingClientRect();
    if (window.Fireworks) {
      window.Fireworks.explode({
        x: envRect.left - rect.left + envRect.width / 2,
        y: envRect.top - rect.top + envRect.height * 0.18,
      });
    }

    // Après l'ouverture du rabat : glissement auto vers le bas
    revealTimer = setTimeout(revealLetter, 650);
  }

  function onPointerDown(e) {
    if (phase !== "closed") return;
    if (e.target.closest?.("[data-close-overlay]")) return;
    if (!e.target.closest?.("#envelope")) return;

    pointerId = e.pointerId;
    startY = e.clientY;
    lastY = e.clientY;
    openedViaGesture = false;
    tracking = true;

    try {
      stage.setPointerCapture(pointerId);
    } catch (_) {
      /* ignore */
    }
    envelope.style.cursor = "grabbing";
  }

  function onPointerMove(e) {
    if (!tracking || pointerId === null || e.pointerId !== pointerId) return;
    if (phase !== "closed") return;

    lastY = e.clientY;
    const dy = e.clientY - startY;

    // Feedback live du rabat pendant le swipe haut
    const progress = Math.min(1, Math.max(0, -dy / 110));
    flap.style.transform = `rotateX(${-progress * 155}deg)`;

    if (-dy >= SWIPE_UP_THRESHOLD) {
      openedViaGesture = true;
      clearPointer(e);
      openFlap();
    }
  }

  function clearPointer(e) {
    if (pointerId === null) return;
    if (e && e.pointerId !== undefined && e.pointerId !== pointerId) return;

    try {
      stage.releasePointerCapture(pointerId);
    } catch (_) {
      /* ignore */
    }

    pointerId = null;
    tracking = false;
    envelope.style.cursor = "";
  }

  function endPointer(e) {
    if (!tracking || pointerId === null) return;
    if (e && e.pointerId !== undefined && e.pointerId !== pointerId) return;

    clearPointer(e);

    if (phase === "closed" && !openedViaGesture) {
      flap.style.transform = "";
    }
  }

  function bind() {
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);
    stage.addEventListener("lostpointercapture", () => {
      pointerId = null;
      tracking = false;
    });

    envelope.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " " || e.key === "ArrowUp") && phase === "closed") {
        e.preventDefault();
        openFlap();
      }
    });
  }

  function fillLetter(card) {
    document.getElementById("letter-month").textContent = card.monthLabel;
    document.getElementById("letter-title").textContent = card.title;
    document.getElementById("letter-body").textContent = card.body;
  }

  function init(options) {
    stage = document.getElementById("envelope-stage");
    envelope = document.getElementById("envelope");
    flap = document.getElementById("envelope-flap");
    letter = document.getElementById("letter");
    hint = document.getElementById("overlay-hint");
    onOpened = options?.onOpened;

    if (!stage || !envelope || !flap || !letter) return;

    const canvas = document.getElementById("fireworks");
    if (canvas && window.Fireworks) window.Fireworks.init(canvas);

    bind();
  }

  function play(card) {
    fillLetter(card);
    resetVisual();
  }

  return { init, play, resetVisual };
})();
