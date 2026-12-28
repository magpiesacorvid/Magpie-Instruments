// Country music player. If country-music/<CODE>/ has audio files, they play
// automatically while this country's page is open, with a small dropdown of
// controls in the top right corner. Add files to that folder; nothing here
// needs editing.
(() => {
  const REPO = "magpiesacorvid/Magpie-Instruments";
  const AUDIO_EXT = /\.(mp3|ogg|wav|m4a)$/i;
  const STORAGE_KEY = "magpie-country-player";

  const code = new URLSearchParams(location.search).get("c");
  if (!code) return;

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }
  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // storage unavailable (private browsing etc.) - just don't persist
    }
  }
  const prefs = Object.assign({ volume: 0.7, muted: false, loop: true }, loadPrefs());

  const apiUrl = "https://api.github.com/repos/" + REPO + "/contents/country-music/" +
    encodeURIComponent(code) + "?ref=main";

  fetch(apiUrl, { headers: { Accept: "application/vnd.github+json" } })
    .then(res => {
      if (res.status === 404) return [];
      if (!res.ok) throw new Error("GitHub returned " + res.status);
      return res.json();
    })
    .then(files => {
      const tracks = Array.isArray(files)
        ? files.filter(f => f.type === "file" && AUDIO_EXT.test(f.name))
            .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }))
        : [];
      if (tracks.length) buildPlayer(tracks);
    })
    .catch(err => console.error("Country player:", err));

  function niceName(name) {
    return name.replace(/\.[^.]+$/, "").replace(/^[0-9]+[-_. ]*/, "").replace(/[_-]+/g, " ");
  }

  function buildPlayer(tracks) {
    let index = 0;
    const audio = new Audio();
    audio.volume = prefs.volume;
    audio.muted = prefs.muted;

    // --- UI scaffolding ---
    const wrap = document.createElement("div");
    wrap.className = "country-player";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "cp-toggle";
    toggleBtn.textContent = "♪";
    toggleBtn.setAttribute("aria-label", "Music controls");
    toggleBtn.setAttribute("aria-expanded", "false");

    const panel = document.createElement("div");
    panel.className = "cp-panel";
    panel.hidden = true;

    const titleEl = document.createElement("div");
    titleEl.className = "cp-title";

    const controlsRow = document.createElement("div");
    controlsRow.className = "cp-controls";

    function iconButton(symbol, label) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cp-btn";
      b.textContent = symbol;
      b.setAttribute("aria-label", label);
      return b;
    }

    const playBtn = iconButton("▶", "Play");
    const rewindBtn = iconButton("⏮", "Rewind to start");
    const muteBtn = iconButton(prefs.muted ? "🔇" : "🔊", "Mute");
    const loopBtn = iconButton("🔁", "Loop playlist");
    loopBtn.classList.toggle("on", prefs.loop);

    controlsRow.append(rewindBtn, playBtn, muteBtn, loopBtn);

    const volumeRow = document.createElement("label");
    volumeRow.className = "cp-volume-row";
    const volumeLabel = document.createElement("span");
    volumeLabel.textContent = "Volume";
    const volume = document.createElement("input");
    volume.type = "range";
    volume.min = "0";
    volume.max = "1";
    volume.step = "0.05";
    volume.value = String(prefs.volume);
    volume.className = "cp-volume";
    volume.setAttribute("aria-label", "Volume");
    volumeRow.append(volumeLabel, volume);

    panel.append(titleEl, controlsRow, volumeRow);
    wrap.append(toggleBtn, panel);
    document.body.append(wrap);

    // --- panel open/close ---
    function setPanelOpen(open) {
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
    }
    toggleBtn.addEventListener("click", () => setPanelOpen(panel.hidden));
    document.addEventListener("click", e => {
      if (!wrap.contains(e.target)) setPanelOpen(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") setPanelOpen(false);
    });

    // --- track loading / playback ---
    function trackLabel() {
      const base = niceName(tracks[index].name);
      return tracks.length > 1 ? (index + 1) + " / " + tracks.length + " — " + base : base;
    }

    function loadTrack(i, autoplay) {
      index = (i + tracks.length) % tracks.length;
      audio.src = tracks[index].download_url;
      titleEl.textContent = trackLabel();
      if (autoplay) attemptPlay();
    }

    function setPlayState(playing) {
      playBtn.textContent = playing ? "⏸" : "▶";
      playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function attemptPlay() {
      const p = audio.play();
      if (p && p.then) {
        p.then(() => setPlayState(true)).catch(() => {
          // Autoplay blocked - wait for the first click/key/tap anywhere and try again.
          setPlayState(false);
          const unlock = () => attemptPlay();
          document.addEventListener("click", unlock, { once: true });
          document.addEventListener("keydown", unlock, { once: true });
          document.addEventListener("touchstart", unlock, { once: true });
        });
      } else {
        setPlayState(true);
      }
    }

    audio.addEventListener("ended", () => {
      if (index < tracks.length - 1) {
        loadTrack(index + 1, true);
      } else if (prefs.loop) {
        loadTrack(0, true);
      } else {
        setPlayState(false);
      }
    });

    playBtn.addEventListener("click", () => {
      if (audio.paused) attemptPlay();
      else {
        audio.pause();
        setPlayState(false);
      }
    });

    rewindBtn.addEventListener("click", () => {
      audio.currentTime = 0;
    });

    muteBtn.addEventListener("click", () => {
      audio.muted = !audio.muted;
      prefs.muted = audio.muted;
      muteBtn.textContent = audio.muted ? "🔇" : "🔊";
      savePrefs();
    });

    loopBtn.addEventListener("click", () => {
      prefs.loop = !prefs.loop;
      loopBtn.classList.toggle("on", prefs.loop);
      savePrefs();
    });

    volume.addEventListener("input", () => {
      audio.volume = Number(volume.value);
      prefs.volume = audio.volume;
      if (audio.volume > 0 && audio.muted) {
        audio.muted = false;
        prefs.muted = false;
        muteBtn.textContent = "🔊";
      }
      savePrefs();
    });

    loadTrack(0, true);
  }
})();
