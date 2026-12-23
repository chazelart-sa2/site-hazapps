/**
 * Formulaire RSVP.
 * Enregistre 1 document Firestore mariage_presents par personne :
 *   { prenom, choix: 1 | 2 | 3 }
 */
(function () {
  const form = document.getElementById("rsvp-form");
  const guestsList = document.getElementById("guests-list");
  const btnAdd = document.getElementById("btn-add-guest");
  const formError = document.getElementById("form-error");
  const success = document.getElementById("rsvp-success");
  const successMessage = document.getElementById("success-message");

  if (!form || !guestsList) return;

  let guestCount = 1;

  function showError(msg) {
    formError.hidden = false;
    formError.textContent = msg;
  }

  function clearError() {
    formError.hidden = true;
    formError.textContent = "";
  }

  function reindexGuests() {
    const rows = [...guestsList.querySelectorAll(".guest-row")];
    rows.forEach((row, i) => {
      const input = row.querySelector(".guest-input");
      const label = row.querySelector("label");
      const id = `guest-${i}`;
      input.id = id;
      if (label) {
        label.setAttribute("for", id);
        label.textContent = `Prénom ${i + 1}`;
      }
      const removeBtn = row.querySelector(".guest-remove");
      if (removeBtn) removeBtn.hidden = rows.length === 1;
    });
    guestCount = rows.length;
  }

  function addGuestRow(focus = true) {
    const index = guestCount;
    const row = document.createElement("div");
    row.className = "guest-row";
    row.innerHTML = `
      <label class="sr-only" for="guest-${index}">Prénom ${index + 1}</label>
      <input
        type="text"
        id="guest-${index}"
        name="guests[]"
        class="guest-input"
        placeholder="Prénom"
        autocomplete="given-name"
        required
      />
      <button type="button" class="guest-remove" aria-label="Retirer ce prénom">×</button>
    `;
    guestsList.appendChild(row);
    reindexGuests();
    if (focus) row.querySelector(".guest-input").focus();
  }

  btnAdd?.addEventListener("click", () => addGuestRow(true));

  guestsList.addEventListener("click", (e) => {
    const btn = e.target.closest(".guest-remove");
    if (!btn) return;
    const rows = guestsList.querySelectorAll(".guest-row");
    if (rows.length <= 1) return;
    btn.closest(".guest-row")?.remove();
    reindexGuests();
  });

  function buildPayload() {
    const response = form.querySelector('input[name="response"]:checked')?.value;
    const guests = [...form.querySelectorAll(".guest-input")]
      .map((input) => input.value.trim())
      .filter(Boolean);

    const choix = window.MariageAPI?.RESPONSE_TO_CHOIX?.[response] || null;
    return { response, choix, guests };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const payload = buildPayload();

    if (!payload.choix) {
      showError("Merci de choisir une réponse à l’invitation.");
      return;
    }

    if (!payload.guests.length) {
      showError("Ajoutez au moins un prénom.");
      return;
    }

    const submitBtn = document.getElementById("btn-submit");
    submitBtn.disabled = true;
    submitBtn.textContent = "Envoi…";

    try {
      await window.MariageAPI.savePresents({
        choix: payload.choix,
        personnes: payload.guests,
      });

      form.hidden = true;
      success.hidden = false;

      const names = payload.guests.join(", ");
      const label = window.MariageAPI.CHOIX_LABELS[payload.choix];
      successMessage.textContent = `${label}. Réponse enregistrée pour : ${names}.`;
    } catch (err) {
      console.error(err);
      showError("Une erreur est survenue. Réessayez dans un instant.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Envoyer ma réponse";
    }
  });

  reindexGuests();
})();
