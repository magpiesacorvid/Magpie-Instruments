// Country music player. If country-music/<CODE>/ has audio files, they play
// automatically while this country's page is open. Hover the little music-
// note tab in the top right to open the controls. Add files to that folder;
// nothing here needs editing.
//
// Album art: an image in the same folder whose name (minus extension)
// matches a track's name is used as that track's cover. A file named
// "cover.*" is used as a fallback cover for every track in the folder.
(() => {
  const REPO = "magpiesacorvid/Magpie-Instruments";
  const AUDIO_EXT = /\.(mp3|ogg|wav|m4a)$/i;
  const IMAGE_EXT = /\.(png|jpe?g|webp|gif)$/i;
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
      const all = Array.isArray(files) ? files : [];
      const tracks = all
        .filter(f => f.type === "file" && AUDIO_EXT.test(f.name))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
      const images = all.filter(f => f.type === "file" && IMAGE_EXT.test(f.name));
      if (tracks.length) buildPlayer(tracks, images);
    })
    .catch(err => console.error("Country player:", err));

  function baseName(name) {
    return name.replace(/\.[^.]+$/, "").toLowerCase();
  }

  function niceName(name) {
    return name.replace(/\.[^.]+$/, "").replace(/^[0-9]+[-_. ]*/, "").replace(/[_-]+/g, " ");
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  function buildPlayer(tracks, images) {
    const folderCover = images.find(f => /^cover\./i.test(f.name));

    function coverFor(track) {
      const match = images.find(img => baseName(img.name) === baseName(track.name));
      return match || folderCover || null;
    }

    let index = 0;
    const audio = new Audio();
    audio.volume = prefs.volume;
    audio.muted = prefs.muted;

    // --- UI scaffolding ---
    const wrap = document.createElement("div");
    wrap.className = "country-player";

    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "cp-tab";
    tab.textContent = "Music";
    tab.setAttribute("aria-label", "Music player");
    tab.setAttribute("aria-expanded", "false");

    const panel = document.createElement("div");
    panel.className = "cp-panel";
    const inner = document.createElement("div");
    inner.className = "cp-panel-inner";
    panel.append(inner);

    // now playing: art + title
    const nowPlaying = document.createElement("div");
    nowPlaying.className = "cp-now-playing";
    const art = document.createElement("div");
    art.className = "cp-art";
    art.textContent = "No cover";
    const textCol = document.createElement("div");
    textCol.className = "cp-text";
    const trackName = document.createElement("div");
    trackName.className = "cp-track-name";
    const trackCount = document.createElement("div");
    trackCount.className = "cp-track-count";
    textCol.append(trackName, trackCount);
    nowPlaying.append(art, textCol);

    // seek bar
    const seekRow = document.createElement("div");
    seekRow.className = "cp-seek-row";
    const timeNow = document.createElement("span");
    timeNow.className = "cp-time";
    timeNow.textContent = "0:00";
    const seek = document.createElement("input");
    seek.type = "range";
    seek.min = "0";
    seek.max = "1000";
    seek.value = "0";
    seek.className = "cp-seek";
    seek.setAttribute("aria-label", "Seek");
    const timeEnd = document.createElement("span");
    timeEnd.className = "cp-time cp-time-end";
    timeEnd.textContent = "0:00";
    seekRow.append(timeNow, seek, timeEnd);

    // transport controls
    const controlsRow = document.createElement("div");
    controlsRow.className = "cp-controls";

    function iconButton(symbol, label, extraClass) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cp-btn" + (extraClass ? " " + extraClass : "");
      b.textContent = symbol;
      b.setAttribute("aria-label", label);
      return b;
    }

    const prevBtn = iconButton("⏮", "Previous track");
    const playBtn = iconButton("▶", "Play", "cp-btn-play");
    const nextBtn = iconButton("⏭", "Next track");
    const muteBtn = iconButton(prefs.muted ? "Muted" : "Sound", "Toggle sound");
    const loopBtn = iconButton("Loop", "Loop playlist");
    loopBtn.classList.toggle("on", prefs.loop);

    controlsRow.append(prevBtn, playBtn, nextBtn, muteBtn, loopBtn);
    if (tracks.length < 2) {
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      prevBtn.style.visibility = "hidden";
      nextBtn.style.visibility = "hidden";
    }

    // volume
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

    inner.append(nowPlaying, seekRow, controlsRow, volumeRow);
    wrap.append(tab, panel);
    document.body.append(wrap);

    // --- open/close (hover does it via CSS; this covers touch + keyboard) ---
    function setOpen(open) {
      wrap.classList.toggle("cp-open", open);
      tab.setAttribute("aria-expanded", String(open));
    }
    tab.addEventListener("click", () => setOpen(!wrap.classList.contains("cp-open")));
    document.addEventListener("click", e => {
      if (!wrap.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") setOpen(false);
    });

    // --- track loading / playback ---
    function updateArt(track) {
      const cover = coverFor(track);
      if (cover) {
        art.textContent = "";
        const img = document.createElement("img");
        img.src = cover.download_url;
        img.alt = "";
        art.append(img);
      } else {
        art.replaceChildren();
        art.textContent = "No cover";
      }
    }

    function loadTrack(i, autoplay) {
      index = (i + tracks.length) % tracks.length;
      const track = tracks[index];
      audio.src = track.download_url;
      trackName.textContent = niceName(track.name);
      trackCount.textContent = tracks.length > 1 ? "Track " + (index + 1) + " of " + tracks.length : "";
      updateArt(track);
      seek.value = "0";
      timeNow.textContent = "0:00";
      timeEnd.textContent = "0:00";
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

    audio.addEventListener("timeupdate", () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        seek.value = String((audio.currentTime / audio.duration) * 1000);
      }
      timeNow.textContent = formatTime(audio.currentTime);
    });
    audio.addEventListener("loadedmetadata", () => {
      timeEnd.textContent = formatTime(audio.duration);
    });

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

    nextBtn.addEventListener("click", () => loadTrack(index + 1, true));
    // Previous-track button: restart this track if more than 3 seconds in;
    // otherwise move to the previous track.
    prevBtn.addEventListener("click", () => {
      if (audio.currentTime <= 3 && tracks.length > 1) {
        loadTrack(index - 1, true);
      } else {
        audio.currentTime = 0;
      }
    });

    muteBtn.addEventListener("click", () => {
      audio.muted = !audio.muted;
      prefs.muted = audio.muted;
      muteBtn.textContent = audio.muted ? "Muted" : "Sound";
      savePrefs();
    });

    loopBtn.addEventListener("click", () => {
      prefs.loop = !prefs.loop;
      loopBtn.classList.toggle("on", prefs.loop);
      savePrefs();
    });

    seek.addEventListener("input", () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
      }
    });

    volume.addEventListener("input", () => {
      audio.volume = Number(volume.value);
      prefs.volume = audio.volume;
      if (audio.volume > 0 && audio.muted) {
        audio.muted = false;
        prefs.muted = false;
        muteBtn.textContent = "Sound";
      }
      savePrefs();
    });

    loadTrack(0, true);
  }
})();
