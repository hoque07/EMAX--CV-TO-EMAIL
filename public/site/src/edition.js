(() => {
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const preferenceKey = "emax-edition";

  function showEdition(edition) {
    root.dataset.edition = edition;
    themeColor.content = edition === "paper" ? "#f5f0e6" : "#232622";
  }

  try {
    showEdition(localStorage.getItem(preferenceKey) === "paper" ? "paper" : "ink");
  } catch {
    showEdition("ink");
  }

  document.addEventListener("click", event => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-edition-toggle]")) return;
    const edition = root.dataset.edition === "ink" ? "paper" : "ink";
    showEdition(edition);
    try {
      localStorage.setItem(preferenceKey, edition);
    } catch { /* The theme still works when storage is unavailable. */ }
  });
})();
