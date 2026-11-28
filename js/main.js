// Homepage: render every project, in the order of window.PROJECTS.
Site.renderCards(document.getElementById("projectGrid"), window.PROJECTS);

// Scroll reveal: sections and list items fade up as they enter the viewport.
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const els = document.querySelectorAll(".section__title, .about__body > *, .skills > div, .timeline > li, .project-grid > *, .contact > *");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el) => {
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.transitionDelay = Math.min(sib, 5) * 70 + "ms";
    el.classList.add("reveal");
    io.observe(el);
  });
})();

// Coming back from a project page (index.html#p-<slug>): centre that project's card.
(function () {
  if (!location.hash.startsWith("#p-")) return;
  const card = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!card) return;
  const go = () => card.scrollIntoView({ block: "center", behavior: "instant" });
  go();
  addEventListener("load", go, { once: true });
})();
