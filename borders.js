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
