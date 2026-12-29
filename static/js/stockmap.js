// Stock map: dim every sector but the chosen one
"use strict";
(() => {
  const pick = document.getElementById("sm-sector");
  const fig = document.querySelector("[data-stockmap]");
  if (!pick || !fig) return;
  pick.addEventListener("change", () => {
    for (const g of fig.querySelectorAll("g[data-s]")) g.classList.toggle("dim", Boolean(pick.value) && g.dataset.s !== pick.value);
  });
})();
