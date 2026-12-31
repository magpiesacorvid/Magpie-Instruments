// Random picture banners down the left and right edges, reshuffled on every page load.
(() => {
  // To add or remove a border picture, edit this list (files live in images/).
  let pool = [
    "ferret1", "ferret2", "ferret3", "ferret4",
    "fennec1", "fennec2", "fennec3", "fennec4",
    "sheep1", "sheep2", "sheep3", "sheep4", "sheep5",
    "magpie1", "magpie2", "magpie3", "magpie4",
    "puffin1", "puffin2", "puffin3", "puffin4", "puffin5"
  ];

  // Cards are dealt from one shuffled deck shared by both sides, so nothing
  // repeats until every picture has been used.
  let deck = [];
  function nextName() {
    if (!deck.length) {
      deck = [...pool];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
    }
    return deck.pop();
  }

  const stacks = ["left", "right"].map(side => {
    const banner = document.createElement("div");
    banner.className = "banner banner-" + side;
    banner.setAttribute("aria-hidden", "true");
    const stack = document.createElement("div");
    banner.append(stack);
    document.body.append(banner);
    return stack;
  });

  // Add pictures until both sides reach the bottom of the page. The banners
  // clip the overflow, so they never make the page any longer.
  function fill() {
    const pageHeight = document.body.offsetHeight;
    let added = true;
    while (added && pool.length) {
      added = false;
      for (const stack of stacks) {
        if (!stack.offsetWidth || stack.offsetHeight >= pageHeight) continue;
        const name = nextName();
        const img = new Image();
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => {
          pool = pool.filter(n => n !== name);
          deck = deck.filter(n => n !== name);
          img.remove();
        };
        img.src = "images/" + name + ".jpg";
        stack.append(img);
        added = true;
      }
    }
  }

  // Run again whenever the page or a banner changes height.
  const watcher = new ResizeObserver(fill);
  [document.body, ...stacks].forEach(el => watcher.observe(el));
})();


// Accessibility controls: font, dark mode, dyslexia font, size
(() => {
  // Load Lexend for dyslexia option
  if (!document.querySelector('link[href*="Lexend"]')) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;500&display=swap";
    document.head.append(link);
  }

  const bar = document.createElement("div");
  bar.className = "a11y-bar";
  bar.innerHTML = `
    <div class="a11y-row">
      Accessibility
      <button type="button" id="a11y-font-btn">Times New Roman</button>
      <button type="button" id="a11y-dys-btn">Dyslexia font</button>
      <button type="button" id="a11y-dark-btn">Dark mode</button>
    </div>
    <div class="a11y-row">
      Font size
      <span class="a11y-size">
        <button type="button" id="a11y-smaller">−</button>
        <span id="a11y-size-label">100%</span>
        <button type="button" id="a11y-larger">+</button>
      </span>
    </div>
  `;
  const page = document.querySelector(".page") || document.body;
  page.append(bar);

  // Font toggle (Times New Roman)
  const fontBtn = document.getElementById("a11y-font-btn");
  function setFont(on) {
    document.body.classList.toggle("a11y-tnr", on);
    document.body.classList.remove("a11y-dyslexia");
    fontBtn.classList.toggle("on", on);
    document.getElementById("a11y-dys-btn").classList.remove("on");
    localStorage.setItem("a11y-tnr", on ? "1" : "0");
    localStorage.setItem("a11y-dyslexia", "0");
  }
  if (localStorage.getItem("a11y-tnr") === "1") setFont(true);
  fontBtn.addEventListener("click", () => setFont(!document.body.classList.contains("a11y-tnr")));

  // Dyslexia font
  const dysBtn = document.getElementById("a11y-dys-btn");
  function setDys(on) {
    document.body.classList.toggle("a11y-dyslexia", on);
    document.body.classList.remove("a11y-tnr");
    dysBtn.classList.toggle("on", on);
    fontBtn.classList.remove("on");
    localStorage.setItem("a11y-dyslexia", on ? "1" : "0");
    localStorage.setItem("a11y-tnr", "0");
  }
  if (localStorage.getItem("a11y-dyslexia") === "1") setDys(true);
  dysBtn.addEventListener("click", () => setDys(!document.body.classList.contains("a11y-dyslexia")));

  // Dark mode
  const darkBtn = document.getElementById("a11y-dark-btn");
  function setDark(on) {
    document.body.classList.toggle("dark-mode", on);
    darkBtn.classList.toggle("on", on);
    localStorage.setItem("a11y-dark", on ? "1" : "0");
  }
  if (localStorage.getItem("a11y-dark") === "1") setDark(true);
  darkBtn.addEventListener("click", () => setDark(!document.body.classList.contains("dark-mode")));

  // Font size
  let size = parseInt(localStorage.getItem("a11y-size") || "100", 10);
  const label = document.getElementById("a11y-size-label");
  function applySize() {
    document.documentElement.style.fontSize = size + "%";
    label.textContent = size + "%";
    localStorage.setItem("a11y-size", String(size));
  }
  applySize();
  document.getElementById("a11y-smaller").addEventListener("click", () => {
    size = Math.max(80, size - 10);
    applySize();
  });
  document.getElementById("a11y-larger").addEventListener("click", () => {
    size = Math.min(160, size + 10);
    applySize();
  });
})();
