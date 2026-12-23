(function () {
  const TARGET = new Date(2027, 6, 3, 16, 0, 0); // 3 juillet 2027, 16h00

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function updateCountdown() {
    const root = document.getElementById("countdown");
    const done = document.getElementById("countdown-done");
    if (!root) return;

    const now = new Date();
    let diff = TARGET.getTime() - now.getTime();

    if (diff <= 0) {
      root.hidden = true;
      if (done) done.hidden = false;
      root.querySelectorAll(".countdown-value").forEach((el) => {
        el.textContent = "00";
      });
      return;
    }

    if (done) done.hidden = true;
    root.hidden = false;

    const seconds = Math.floor(diff / 1000);
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const map = { days, hours, minutes, seconds: secs };
    Object.keys(map).forEach((unit) => {
      const el = root.querySelector(`[data-unit="${unit}"]`);
      if (el) el.textContent = pad(map[unit]);
    });
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
