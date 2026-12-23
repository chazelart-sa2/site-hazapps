/**
 * Client API SA2 — collection mariage_presents.
 * Utilise le catch-all déjà en ligne (/mariage_presents) tant que les routes
 * dédiées /MARIAGE_presents ne sont pas déployées.
 * Après `firebase deploy --only functions`, les routes dédiées sont préférées.
 */
window.MariageAPI = (function () {
  const API_URL = "https://api-xmix2k2dma-uc.a.run.app";

  const CHOIX_LABELS = {
    1: "Nous serons présents",
    2: "Nous serons présents et nous voulons dormir sur place",
    3: "Nous ne serons pas là",
  };

  const RESPONSE_TO_CHOIX = {
    present: 1,
    present_sleep: 2,
    absent: 3,
  };

  function normalizeChoix(value) {
    const n = Number(value);
    return n === 1 || n === 2 || n === 3 ? n : null;
  }

  function mapRecord(raw) {
    const choix = normalizeChoix(raw?.choix);
    return {
      id: raw?.id || "",
      prenom: String(raw?.prenom || "").trim() || "Invité",
      choix,
      choixLabel: (choix && CHOIX_LABELS[choix]) || "Réponse inconnue",
    };
  }

  async function request(path, options) {
    const res = await fetch(`${API_URL}${path}`, options);
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { error: text || "Réponse invalide" };
    }
    return { ok: res.ok, status: res.status, data };
  }

  function isDedicatedList(data) {
    return (
      Array.isArray(data) &&
      data.length > 0 &&
      data.every((item) => item && "choixLabel" in item)
    );
  }

  async function dedicatedReady() {
    const dedicated = await request("/MARIAGE_presents");
    return dedicated.ok && isDedicatedList(dedicated.data);
  }

  async function listPresents() {
    const dedicated = await request("/MARIAGE_presents");
    if (dedicated.ok && isDedicatedList(dedicated.data)) {
      return dedicated.data.map(mapRecord).sort((a, b) =>
        a.prenom.localeCompare(b.prenom, "fr", { sensitivity: "base" })
      );
    }

    const generic = await request("/mariage_presents");
    if (!generic.ok) {
      throw new Error(generic.data?.error || "Impossible de charger les réponses.");
    }
    const list = Array.isArray(generic.data) ? generic.data : [];
    return list
      .map(mapRecord)
      .sort((a, b) => a.prenom.localeCompare(b.prenom, "fr", { sensitivity: "base" }));
  }

  async function saveWithGeneric(choix, personnes) {
    const created = [];
    for (const prenom of personnes) {
      const one = await request("/mariage_presents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prenom, choix }),
      });
      if (!one.ok) {
        throw new Error(one.data?.error || "Impossible d’enregistrer une personne.");
      }
      created.push({ prenom, choix });
    }
    return { ok: true, count: created.length, records: created, fallback: true };
  }

  async function savePresents({ choix, personnes }) {
    const payload = {
      choix: Number(choix),
      personnes: (personnes || []).map((p) => String(p).trim()).filter(Boolean),
    };

    if (await dedicatedReady()) {
      const dedicated = await request("/MARIAGE_presents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (dedicated.ok && dedicated.data?.ok && Array.isArray(dedicated.data.records)) {
        return dedicated.data;
      }
    }

    // Routes dédiées pas encore déployées : 1 enregistrement par personne
    // via le catch-all SA2 déjà en ligne.
    return saveWithGeneric(payload.choix, payload.personnes);
  }

  return {
    API_URL,
    CHOIX_LABELS,
    RESPONSE_TO_CHOIX,
    listPresents,
    savePresents,
  };
})();
