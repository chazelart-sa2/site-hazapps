(function () {
  const statusEl = document.getElementById("presents-status");
  const groupsEl = document.getElementById("presents-groups");
  const countsEl = document.getElementById("presents-counts");

  const GROUPS = [
    { choix: 1, title: "Nous serons présents", hint: "Présents le 3 juillet 2027" },
    { choix: 2, title: "Présents + nuitée", hint: "Nous voudrions dormir sur place" },
    { choix: 3, title: "Nous ne serons pas là", hint: "Ils nous manqueront" },
  ];

  function renderCounts(list) {
    const totals = { 1: 0, 2: 0, 3: 0 };
    list.forEach((item) => {
      if (totals[item.choix] !== undefined) totals[item.choix] += 1;
    });

    countsEl.innerHTML = GROUPS.map(
      (g) => `
        <div class="count-card">
          <span class="count-value">${totals[g.choix]}</span>
          <span class="count-label">${g.title}</span>
        </div>
      `
    ).join("");
  }

  function renderGroups(list) {
    groupsEl.innerHTML = GROUPS.map((g) => {
      const people = list.filter((item) => item.choix === g.choix);
      const items = people.length
        ? people
            .map(
              (p) => `
              <li class="present-item">
                <span class="present-name">${escapeHtml(p.prenom)}</span>
                <span class="present-choix">${escapeHtml(p.choixLabel)}</span>
              </li>`
            )
            .join("")
        : `<li class="present-empty">Aucune réponse pour l’instant</li>`;

      return `
        <section class="presents-group" aria-labelledby="group-${g.choix}">
          <header class="presents-group-head">
            <h2 id="group-${g.choix}">${g.title}</h2>
            <p>${g.hint} · ${people.length}</p>
          </header>
          <ul class="presents-list">${items}</ul>
        </section>
      `;
    }).join("");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function load() {
    statusEl.hidden = false;
    statusEl.textContent = "Chargement des réponses…";
    groupsEl.innerHTML = "";
    countsEl.innerHTML = "";

    try {
      const list = await window.MariageAPI.listPresents();
      renderCounts(list);
      renderGroups(list);
      statusEl.hidden = true;
    } catch (err) {
      console.error(err);
      statusEl.hidden = false;
      statusEl.textContent = "Impossible de charger la liste pour le moment.";
    }
  }

  load();
})();
