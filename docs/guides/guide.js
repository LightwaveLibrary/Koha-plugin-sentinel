{
  const box = document.getElementById("inst");
  const names = [...document.querySelectorAll("main .inst, .end .inst")];
  const fill = () => {
    const name = box.value.trim(), ok = /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(name);
    names.forEach((el) => (el.textContent = ok ? name : "INSTANCE"));
    document.getElementById("instmsg").textContent = name && !ok ? "Use only letters, numbers, - and _."
      : ok ? "The commands below now use " + name + "." : "Run koha-list on the server if you don't know it.";
  };
  box.addEventListener("input", fill);
  fill();

  document.addEventListener("click", async (e) => {
    const button = e.target.closest(".cmd button");
    if (!button) return;
    const pre = button.nextElementSibling;
    try {
      await navigator.clipboard.writeText(pre.textContent);
      button.textContent = "Copied";
    } catch {   // no clipboard access without https: select the text instead
      const range = document.createRange(), selection = getSelection();
      range.selectNodeContents(pre);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Press Ctrl+C";
    }
    setTimeout(() => (button.textContent = "Copy"), 2000);
  });

  // Marks the chapter being read in the contents list.
  const links = [...document.querySelectorAll(".side a")];
  if (links.length) {
    const chapters = links.map((a) => document.querySelector(a.getAttribute("href")));
    const mark = () => {
      let current = 0;
      chapters.forEach((c, i) => { if (c.getBoundingClientRect().top < 140) current = i; });
      links.forEach((a, i) => a.classList.toggle("on", i === current));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
  }
}
