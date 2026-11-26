// Homepage: render featured projects.
Site.renderCards(
  document.getElementById("projectGrid"),
  window.PROJECTS.filter((p) => p.featured)
);
