// Instrument photos live in instrument-photos/, named e.g. folkbalalaika1.jpg to folkbalalaika12.jpg.
// Each instrument's word is its "photos" entry in instruments.js.
const PHOTO_SLOTS = 12;
const PHOTO_TYPES = ["jpg", "jpeg", "png", "webp", "JPG"];

// Resolves to the file's address, or null if that number has no photo.
async function findPhoto(it, number) {
  for (const type of PHOTO_TYPES) {
    const src = "instrument-photos/" + (it.photos || it.id) + number + "." + type;
    const found = await new Promise(done => {
      const test = new Image();
      test.onload = () => done(true);
      test.onerror = () => done(false);
      test.src = src;
    });
    if (found) return src;
  }
  return null;
}

async function findAllPhotos(it) {
  const slots = Array.from({ length: PHOTO_SLOTS }, (_, i) => findPhoto(it, i + 1));
  return (await Promise.all(slots)).filter(Boolean);
}

// Small picture on the country pages: the lowest numbered photo.
async function addThumbnail(box, it) {
  const [first] = await findAllPhotos(it);
  if (!first) return;
  const img = new Image();
  img.alt = it.name;
  img.src = first;
  box.classList.remove("empty");
  box.append(img);
}

// Picture viewer with left and right arrows for the instrument pages.
function gallery(it) {
  const box = document.createElement("div");
  box.className = "photo gallery empty";
  findAllPhotos(it).then(photos => {
    if (!photos.length) return;
    box.classList.remove("empty");
    let current = 0;
    const img = new Image();
    const counter = document.createElement("span");
    counter.className = "gallery-count";
    const show = step => {
      current = (current + step + photos.length) % photos.length;
      img.src = photos[current];
      img.alt = it.name + ", photo " + (current + 1);
      counter.textContent = (current + 1) + " / " + photos.length;
    };
    box.append(img);
    show(0);
    if (photos.length < 2) return;
    const arrow = (side, symbol, label, step) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gallery-arrow " + side;
      b.textContent = symbol;
      b.setAttribute("aria-label", label);
      b.onclick = () => show(step);
      return b;
    };
    box.append(arrow("prev", "‹", "Previous photo", -1), arrow("next", "›", "Next photo", 1), counter);
    document.addEventListener("keydown", e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft") show(-1);
      if (e.key === "ArrowRight") show(1);
    });
  });
  return box;
}
