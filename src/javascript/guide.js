const menu = document.querySelector(".guide-menu");
const header = document.querySelector(".guide .header");

if (menu) {
  const links = [...menu.querySelectorAll(".menu-link")];

  const items = links.map((link, index) => {
    const section = document.getElementById(link.hash.slice(1));

    if (!section) {
      link.setAttribute("aria-disabled", "true");
      link.addEventListener("click", (event) => event.preventDefault());
    }

    return { link, section, index };
  });

  const sections = items.filter((item) => item.section);

  function updateMenu() {
    const headerHeight = header ? header.offsetHeight : 0;
    document.body.style.setProperty("--guide-header", `${headerHeight}px`);

    if (!sections.length) return;

    const line = Math.max(headerHeight + 32, window.innerHeight * 0.3);
    let current = sections[0];
    let next = sections[1];

    for (let i = 1; i < sections.length; i++) {
      if (sections[i].section.getBoundingClientRect().top > line) break;
      current = sections[i];
      next = sections[i + 1];
    }

    const start = current.section.getBoundingClientRect().top;
    const end = next ? next.section.getBoundingClientRect().top : start;
    const fraction = next
      ? Math.min(1, Math.max(0, (line - start) / Math.max(1, end - start)))
      : 0;

    const nextIndex = next ? next.index : current.index;
    const progress = current.index + (nextIndex - current.index) * fraction;
    menu.style.setProperty("--progress", progress / Math.max(1, links.length - 1));

    for (const { link, section, index } of items) {
      link.classList.toggle("passed", Boolean(section) && index <= current.index);

      if (index === current.index) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  window.addEventListener("scroll", updateMenu, { passive: true });
  window.addEventListener("resize", updateMenu);

  if (header) new ResizeObserver(updateMenu).observe(header);
  updateMenu();
}