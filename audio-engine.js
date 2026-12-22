/**
 * 乐乐拼音机 - 标准普通话语音与音效引擎
 * 优先播放本地预生成的标准普通话 .m4a 音频（零延迟、离线可用、发音精准），
 * 长句（口诀/古诗/国学/识字）与兜底使用浏览器中文普通话语音引擎（优先 Tingting / Xiaoxiao）。
 */

window.AudioEngine = (function () {
  let volumeLevel = 4; // 1..5
  let playbackRate = 1.0; // 0.8 (慢速) | 1.0 (标准)
  let sharedAudio = null;
  let seqToken = 0;
  let audioCtx = null;
  let musicTimer = null;
  let isPlayingMusic = false;
  let preferredVoice = null;

  // 单包音频库（audio-bundle.bin + audio-manifest.json）支持：移动端零延迟离线缓存
  let bundleManifest = null;
  let bundleBuffer = null;
  const blobUrlCache = new Map();

  function loadAudioBundle() {
    if (window.location.protocol === 'file:') return;
    const badge = document.getElementById('audioEngineBadge');
    if (badge) badge.textContent = '⏳ 正在加载标准语音库...';
    Promise.all([
      fetch('audio-manifest.json').then((r) => (r.ok ? r.json() : null)),
      fetch('audio-bundle.bin').then((r) => (r.ok ? r.arrayBuffer() : null)),
    ])
      .then(([manifest, buf]) => {
        if (manifest && buf) {
          bundleManifest = manifest;
          bundleBuffer = buf;
          if (badge) badge.textContent = '🎙️ 标准普通话语音库已就绪';
        } else if (badge) {
          badge.textContent = '🎙️ 标准普通话语音引擎';
        }
      })
      .catch(() => {
        if (badge) badge.textContent = '🎙️ 标准普通话语音引擎';
      });
  }

  function resolveAudioUrl(url) {
    // url 形如 "audio/keys/a_1.m4a" 或 "audio/syllables/ba_1.m4a"
    if (bundleManifest && bundleBuffer) {
      const m = url.match(/^audio\/(.+)\.m4a$/);
      if (m) {
        const key = m[1];
        if (blobUrlCache.has(key)) return blobUrlCache.get(key);
        const entry = bundleManifest[key];
        if (entry) {
          const [offset, length] = entry;
          const blob = new Blob([bundleBuffer.slice(offset, offset + length)], { type: 'audio/mp4' });
          const blobUrl = URL.createObjectURL(blob);
          blobUrlCache.set(key, blobUrl);
          return blobUrl;
        }
      }
    }
    return url;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAudioBundle);
  } else {
    loadAudioBundle();
  }

  function getSharedAudio() {
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.setAttribute('playsinline', '');
      sharedAudio.preload = 'auto';
    }
    return sharedAudio;
  }

  function getVolume() {
    return Math.max(0.15, Math.min(1.0, volumeLevel * 0.2));
  }

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // 选择最标准的中文普通话 TTS 音色（用于长句、古诗、国学、识字与兜底）
  function pickBestZhVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;

    const priorities = [
      (v) => /zh[-_]?CN/i.test(v.lang) && /Xiaoxiao|Xiaoyi|Yunxi/i.test(v.name),
      (v) => /zh[-_]?CN/i.test(v.lang) && /Tingting|Ting-Ting/i.test(v.name),
      (v) => /zh[-_]?CN/i.test(v.lang) && /Google/i.test(v.name),
      (v) => /zh[-_]?CN/i.test(v.lang),
      (v) => /^zh/i.test(v.lang),
    ];
    for (const pred of priorities) {
      const found = voices.find(pred);
      if (found) return found;
    }
    return null;
  }

  if ('speechSynthesis' in window) {
    preferredVoice = pickBestZhVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      preferredVoice = pickBestZhVoice();
    };
  }

  // 停止当前语音播放（不影响音乐，除非单独调用 stopMusic）
  function stopSpeech() {
    seqToken++;
    if (sharedAudio) {
      try {
        sharedAudio.onloadedmetadata = null;
        sharedAudio.onended = null;
        sharedAudio.onerror = null;
        sharedAudio.pause();
        sharedAudio.currentTime = 0;
      } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  // 播放单个音频文件（复用单一 Audio 元素以兼容 iOS Safari 连读），失败则回退到中文 TTS
  function playFile(url, fallbackText, token) {
    return new Promise((resolve) => {
      if (token !== seqToken) return resolve(false);

      const audio = getSharedAudio();
      audio.onloadedmetadata = null;
      audio.onended = null;
      audio.onerror = null;
      audio.src = resolveAudioUrl(url);
      audio.volume = getVolume();
      audio.playbackRate = playbackRate;

      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      const fallbackSpeak = () => {
        if (fallbackText && token === seqToken) {
          speakText(fallbackText, { keepToken: true, token }).then(() => done(true));
        } else {
          done(false);
        }
      };

      audio.onloadedmetadata = () => {
        if (token !== seqToken) return done(false);
        if (!audio.duration || audio.duration < 0.05) {
          try { audio.pause(); } catch (_) {}
          fallbackSpeak();
        }
      };
      audio.onended = () => done(true);
      audio.onerror = fallbackSpeak;

      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(fallbackSpeak);
      }
    });
  }

  // 按顺序播放多个音频（用于自由双拼 / 自由三拼连读）
  async function playSequence(items, gapMs = 130) {
    stopSpeech();
    const myToken = seqToken;
    for (let i = 0; i < items.length; i++) {
      if (myToken !== seqToken) return;
      const item = items[i];
      await playFile(item.url, item.fallback, myToken);
      if (i < items.length - 1 && myToken === seqToken) {
        await new Promise((r) => setTimeout(r, gapMs));
      }
    }
  }

  // 播放单键标准呼读音
  function playKey(keyId, toneNum = null, fallbackText = '') {
    const safeKey = window.PINYIN_DATA.toAudioKey(keyId);
    const url = toneNum
      ? `audio/keys/${safeKey}_${toneNum}.m4a`
      : `audio/keys/${safeKey}.m4a`;
    return playSequence([{ url, fallback: fallbackText }]);
  }

  // 播放完整音节+声调音频
  function playSyllable(syllable, toneNum, fallbackText = '') {
    const safeSyl = window.PINYIN_DATA.toAudioKey(syllable);
    const url = `audio/syllables/${safeSyl}_${toneNum}.m4a`;
    return playSequence([{ url, fallback: fallbackText }]);
  }

  // 朗读中文句子（拼音口诀、古诗、国学、识字讲解、测试提示）
  function speakText(text, opts = {}) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) return resolve(false);
      if (!opts.keepToken) {
        stopSpeech();
      }
      const myToken = opts.token !== undefined ? opts.token : seqToken;

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.volume = getVolume();
      utter.rate = opts.rate || (playbackRate < 1 ? 0.78 : 0.94);
      utter.pitch = 1.05;

      if (!preferredVoice) preferredVoice = pickBestZhVoice();
      if (preferredVoice) utter.voice = preferredVoice;

      utter.onend = () => resolve(true);
      utter.onerror = () => resolve(false);

      if (myToken !== seqToken) return resolve(false);
      try {
        window.speechSynthesis.speak(utter);
      } catch (_) {
        resolve(false);
      }
    });
  }

  // ================= Web Audio 触感按键音 & 奖励音效 =================
  function playToneBeep(freq, duration = 0.06, type = 'sine', gainScale = 0.16) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const vol = getVolume() * gainScale;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playToneBeep(680, 0.032, 'triangle', 0.12);
  }

  function playCorrect() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      setTimeout(() => playToneBeep(f, 0.14, 'triangle', 0.18), idx * 70);
    });
  }

  function playWrong() {
    playToneBeep(280, 0.12, 'sawtooth', 0.09);
    setTimeout(() => playToneBeep(210, 0.16, 'sawtooth', 0.09), 110);
  }

  // ================= 音乐盒儿歌播放 =================
  function stopMusic() {
    isPlayingMusic = false;
    if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
  }

  function playSong(song, onFinish) {
    stopMusic();
    stopSpeech();
    ensureAudioCtx();
    isPlayingMusic = true;

    const beatMs = (60 / song.tempo) * 1000;
    let idx = 0;

    function step() {
      if (!isPlayingMusic) return;
      if (idx >= song.notes.length) {
        isPlayingMusic = false;
        if (onFinish) onFinish();
        return;
      }
      const [freq, beats] = song.notes[idx++];
      const durMs = beats * beatMs;
      if (freq > 0) {
        playToneBeep(freq, Math.min(0.42, (durMs / 1000) * 0.85), 'triangle', 0.22);
      }
      musicTimer = setTimeout(step, durMs);
    }
    step();
  }

  return {
    playKey,
    playSyllable,
    playSequence,
    speakText,
    stopSpeech,
    playClick,
    playCorrect,
    playWrong,
    playSong,
    stopMusic,
    isMusicPlaying: () => isPlayingMusic,
    getVolumeLevel: () => volumeLevel,
    setVolumeLevel: (lvl) => {
      volumeLevel = Math.max(1, Math.min(5, lvl));
      playToneBeep(440 + volumeLevel * 70, 0.08, 'sine', 0.18);
      return volumeLevel;
    },
    getPlaybackRate: () => playbackRate,
    togglePlaybackRate: () => {
      playbackRate = playbackRate === 1.0 ? 0.8 : 1.0;
      return playbackRate;
    },
  };
})();
