/**
 * 乐乐拼音机 - 标准普通话语音与音效引擎（移动端高可靠版）
 * 采用 Web Audio API (decodeAudioData + AudioBufferSourceNode) 播放单包 .m4a 音频，
 * 彻底解决 iOS Safari / 微信 / Android 浏览器中 HTMLAudioElement 偶发无声、连读被拦截与快速连点卡顿问题。
 */

window.AudioEngine = (function () {
  let volumeLevel = 4; // 1..5
  let playbackRate = 1.0; // 0.8 (慢速) | 1.0 (标准)
  let seqToken = 0;
  let audioCtx = null;
  let currentSource = null;
  let currentFallbackAudio = null;
  let musicTimer = null;
  let isPlayingMusic = false;
  let preferredVoice = null;

  // 单包音频库（audio-bundle.bin + audio-manifest.json）
  let bundleManifest = null;
  let bundleBuffer = null;
  let bundleLoadingPromise = null;
  const decodedCache = new Map(); // key -> AudioBuffer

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

  // iOS Safari / 微信 首次触摸解锁 AudioContext（播放 1 帧静音缓冲）
  let unlocked = false;
  function unlockMobileAudio() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!unlocked) {
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        unlocked = true;
      } catch (_) {}
    }
  }

  ['touchstart', 'pointerdown', 'mousedown', 'click'].forEach((evt) => {
    window.addEventListener(evt, unlockMobileAudio, { passive: true, capture: true });
  });

  // 带进度显示的音频包加载（自动重试一次）
  function loadAudioBundle() {
    if (window.location.protocol === 'file:') return Promise.resolve(false);
    if (bundleManifest && bundleBuffer) return Promise.resolve(true);
    if (bundleLoadingPromise) return bundleLoadingPromise;

    const badge = document.getElementById('audioEngineBadge');
    const setBadge = (txt) => {
      if (badge) badge.textContent = txt;
    };
    setBadge('⏳ 正在加载标准语音库...');

    bundleLoadingPromise = (async () => {
      try {
        const [mRes, bRes] = await Promise.all([
          fetch('audio-manifest.json', { cache: 'force-cache' }),
          fetch('audio-bundle.bin', { cache: 'force-cache' }),
        ]);
        if (!mRes.ok || !bRes.ok) throw new Error('HTTP error');

        const manifest = await mRes.json();
        const total = Number(bRes.headers.get('content-length')) || 0;
        let buf;

        if (bRes.body && total > 0 && typeof bRes.body.getReader === 'function') {
          const reader = bRes.body.getReader();
          const chunks = [];
          let received = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            received += value.length;
            const pct = Math.min(99, Math.round((received / total) * 100));
            setBadge(`⏳ 加载标准语音库 ${pct}%`);
          }
          const combined = new Uint8Array(received);
          let pos = 0;
          for (const chunk of chunks) {
            combined.set(chunk, pos);
            pos += chunk.length;
          }
          buf = combined.buffer;
        } else {
          buf = await bRes.arrayBuffer();
        }

        bundleManifest = manifest;
        bundleBuffer = buf;
        setBadge('🎙️ 标准普通话语音库已就绪');
        return true;
      } catch (_) {
        bundleLoadingPromise = null;
        setBadge('🎙️ 语音库加载中(可先点读)');
        return false;
      }
    })();

    return bundleLoadingPromise;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAudioBundle);
  } else {
    loadAudioBundle();
  }

  // 选择最标准的中文普通话 TTS 音色（用于古诗、国学、识字与兜底）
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

  // 停止当前语音播放（不影响音乐）
  function stopSpeech() {
    seqToken++;
    if (currentSource) {
      try {
        currentSource.onended = null;
        currentSource.stop(0);
        currentSource.disconnect();
      } catch (_) {}
      currentSource = null;
    }
    if (currentFallbackAudio) {
      try {
        currentFallbackAudio.onended = null;
        currentFallbackAudio.onerror = null;
        currentFallbackAudio.pause();
        currentFallbackAudio.currentTime = 0;
      } catch (_) {}
      currentFallbackAudio = null;
    }
    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
  }

  // 解码并缓存单条音频为 Web Audio AudioBuffer
  async function getDecodedClip(clipKey) {
    if (decodedCache.has(clipKey)) return decodedCache.get(clipKey);
    if (!bundleManifest || !bundleBuffer) return null;
    const entry = bundleManifest[clipKey];
    if (!entry) return null;

    const ctx = ensureAudioCtx();
    if (!ctx) return null;

    const [offset, length] = entry;
    // slice() 复制独立字节段，避免 decodeAudioData detach 原始大 buffer
    const slice = bundleBuffer.slice(offset, offset + length);
    const audioBuf = await new Promise((resolve, reject) => {
      const p = ctx.decodeAudioData(slice, resolve, reject);
      if (p && typeof p.then === 'function') {
        p.then(resolve, reject);
      }
    });
    decodedCache.set(clipKey, audioBuf);
    return audioBuf;
  }

  // 使用 Web Audio API 播放单个音频片段（移动端最稳定，无 blob URL / 静音竞态）
  async function playWebAudioClip(clipKey, token) {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try { await ctx.resume(); } catch (_) {}
    }
    if (token !== seqToken) return false;

    const audioBuf = await getDecodedClip(clipKey);
    if (!audioBuf || token !== seqToken) return false;

    return new Promise((resolve) => {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = audioBuf;
      src.playbackRate.value = playbackRate;
      gain.gain.value = getVolume();

      src.connect(gain);
      gain.connect(ctx.destination);
      currentSource = src;

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (currentSource === src) currentSource = null;
        resolve(true);
      };

      src.onended = done;
      try {
        src.start(0);
      } catch (_) {
        done();
      }
    });
  }

  // 本地 file:// 兜底播放单个 .m4a 文件
  function playRawFile(url, fallbackText, token) {
    return new Promise((resolve) => {
      if (token !== seqToken) return resolve(false);
      const audio = new Audio(url);
      audio.volume = getVolume();
      audio.playbackRate = playbackRate;
      currentFallbackAudio = audio;

      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        if (currentFallbackAudio === audio) currentFallbackAudio = null;
        resolve(ok);
      };

      const fallbackSpeak = () => {
        if (fallbackText && token === seqToken) {
          speakText(fallbackText, { keepToken: true, token }).then(() => done(true));
        } else {
          done(false);
        }
      };

      audio.onended = () => done(true);
      audio.onerror = fallbackSpeak;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(fallbackSpeak);
    });
  }

  // 播放单条音频：优先 Web Audio 单包 -> 未加载完则先试等或回退 TTS
  async function playClip(url, fallbackText, token) {
    if (token !== seqToken) return false;
    unlockMobileAudio();

    const m = url.match(/^audio\/(.+)\.m4a$/);
    const clipKey = m ? m[1] : null;

    // HTTP/HTTPS 环境：优先走 Web Audio 单包（移动端 100% 稳定）
    if (window.location.protocol !== 'file:' && clipKey) {
      if (!bundleBuffer && !bundleLoadingPromise) {
        loadAudioBundle();
      }
      if (bundleManifest && bundleBuffer) {
        try {
          const ok = await playWebAudioClip(clipKey, token);
          if (ok) return true;
        } catch (_) {}
      }
      // 如果单包还在下载中，用 TTS 立刻发声，避免用户等待无声
      if (fallbackText && token === seqToken) {
        await speakText(fallbackText, { keepToken: true, token });
        return true;
      }
      return false;
    }

    // 本地 file:// 环境：直接播放本地 audio/*.m4a
    return playRawFile(url, fallbackText, token);
  }

  // 按顺序播放多个音频（用于自由双拼 / 自由三拼连读）
  async function playSequence(items, gapMs = 110) {
    stopSpeech();
    unlockMobileAudio();
    const myToken = seqToken;
    for (let i = 0; i < items.length; i++) {
      if (myToken !== seqToken) return;
      const item = items[i];
      await playClip(item.url, item.fallback, myToken);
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

      const doSpeak = () => {
        if (myToken !== seqToken) return resolve(false);
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-CN';
        utter.volume = getVolume();
        utter.rate = opts.rate || (playbackRate < 1 ? 0.78 : 0.94);
        utter.pitch = 1.05;

        if (!preferredVoice) preferredVoice = pickBestZhVoice();
        if (preferredVoice) utter.voice = preferredVoice;

        utter.onend = () => resolve(true);
        utter.onerror = () => resolve(false);

        try {
          window.speechSynthesis.speak(utter);
        } catch (_) {
          resolve(false);
        }
      };

      // iOS Safari 在 cancel() 后立即 speak() 偶尔会吞掉新语音，延迟 30ms 可规避
      if (!opts.keepToken && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
        setTimeout(doSpeak, 30);
      } else {
        doSpeak();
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
    unlockMobileAudio();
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
    unlockMobileAudio();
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
