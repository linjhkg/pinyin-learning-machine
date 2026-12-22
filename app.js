/**
 * 乐乐拼音点读机 - 核心交互逻辑与全功能学习模式
 */

(function () {
  const D = window.PINYIN_DATA;
  const A = window.AudioEngine;

  // ================= 全局状态 =================
  const state = {
    mode: 'learn', // learn | follow | quiz | rhyme | poem | classic | char | shuangpin | sanpin
    currentType: 'final', // initial | final | whole | syllable
    currentId: 'a',
    currentTone: 1, // 1..4 (声母为 null)
    lastReplayFn: null,

    // 双拼 / 三拼槽位
    spellInitial: null,
    spellMedial: null,
    spellFinal: null,
    spellResult: null, // { syllable, note }

    // 跟读模式
    followTimer: null,
    followActive: false,
    followGroup: 'initials', // initials | finals | wholes
    followIndex: 0,

    // 测试模式
    quizPool: 'all', // all | initials | finals | wholes
    quizTarget: null,
    quizScore: 0,
    quizStreak: 0,
    quizLocked: false,

    // 古诗 / 国学 / 识字 / 儿歌索引
    poemIdx: 0,
    classicIdx: 0,
    charIdx: 0,
    songIdx: -1,
  };

  // ================= DOM 引用 =================
  const el = {
    initialsGrid: document.getElementById('initialsGrid'),
    finalsGrid: document.getElementById('finalsGrid'),
    wholesGrid: document.getElementById('wholesGrid'),

    lcdScreen: document.getElementById('lcdScreen'),
    lcdModeBadge: document.getElementById('lcdModeBadge'),
    lcdToneBadge: document.getElementById('lcdToneBadge'),
    lcdVolBars: document.getElementById('lcdVolBars'),
    lcdPinyin: document.getElementById('lcdPinyin'),
    lcdSubInfo: document.getElementById('lcdSubInfo'),
    lcdFormula: document.getElementById('lcdFormula'),
    lcdScoreBadge: document.getElementById('lcdScoreBadge'),

    cardCategoryTag: document.getElementById('cardCategoryTag'),
    gridPinyin: document.getElementById('gridPinyin'),
    tonePills: document.getElementById('tonePills'),
    detailCard: document.getElementById('detailCard'),
    detailRhyme: document.getElementById('detailRhyme'),
    detailTip: document.getElementById('detailTip'),
    detailWord: document.getElementById('detailWord'),

    modeCardTitle: document.getElementById('modeCardTitle'),
    modeCardActions: document.getElementById('modeCardActions'),
    modeCardBody: document.getElementById('modeCardBody'),

    btnReplay: document.getElementById('btnReplay'),
    btnSpeed: document.getElementById('btnSpeed'),
    btnLcdStyle: document.getElementById('btnLcdStyle'),
  };

  const TONE_NAMES = ['', '第一声 ˉ', '第二声 ˊ', '第三声 ˇ', '第四声 ˋ'];
  const MODE_LABELS = {
    learn: '学习模式',
    follow: '跟读模式',
    quiz: '听音测试',
    rhyme: '拼音口诀',
    poem: '古诗朗诵',
    classic: '国学经典',
    char: '快乐识字',
    shuangpin: '自由双拼',
    sanpin: '自由三拼',
  };

  // ================= 渲染实体键盘 =================
  function buildKeyboard() {
    // 1. 声母 23个 + 音乐键（共24格，3×8）
    D.INITIALS.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'key key-initial';
      btn.dataset.key = item.id;
      btn.dataset.group = 'initial';
      btn.textContent = item.label;
      btn.addEventListener('click', () => onPinyinKeyPress(item.id, 'initial', btn));
      el.initialsGrid.appendChild(btn);
    });

    const musicBtn = document.createElement('button');
    musicBtn.className = 'key key-music';
    musicBtn.id = 'btn-music';
    musicBtn.textContent = '音乐';
    musicBtn.addEventListener('click', onMusicToggle);
    el.initialsGrid.appendChild(musicBtn);

    // 2. 韵母 24个（3×8，i/u/ü 标记介母）
    D.FINALS.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'key key-final' + (item.isMedial ? ' key-medial' : '') + (item.label.length >= 3 ? ' long-label' : '');
      btn.dataset.key = item.id;
      btn.dataset.group = 'final';
      if (item.isMedial) {
        btn.innerHTML = `<span>${item.label}</span><span class="medial-tag">介母</span>`;
      } else {
        btn.textContent = item.label;
      }
      btn.addEventListener('click', () => onPinyinKeyPress(item.id, 'final', btn));
      el.finalsGrid.appendChild(btn);
    });

    // 3. 整体认读音节 16个（2×8）
    D.WHOLES.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'key key-whole' + (item.label.length >= 4 ? ' long-label' : '');
      btn.dataset.key = item.id;
      btn.dataset.group = 'whole';
      btn.textContent = item.label;
      btn.addEventListener('click', () => onPinyinKeyPress(item.id, 'whole', btn));
      el.wholesGrid.appendChild(btn);
    });

    // 4. 功能键与声调键绑定
    document.querySelectorAll('[data-func]').forEach((btn) => {
      btn.addEventListener('click', () => onFuncPress(btn.dataset.func, btn));
    });
    document.querySelectorAll('[data-tone]').forEach((btn) => {
      btn.addEventListener('click', () => onTonePress(Number(btn.dataset.tone)));
    });
  }

  // ================= 视觉反馈辅助 =================
  function clearKeyHighlights() {
    document.querySelectorAll('.key.highlight, .key.quiz-correct, .key.quiz-wrong').forEach((k) => {
      k.classList.remove('highlight', 'quiz-correct', 'quiz-wrong');
    });
  }

  function highlightKey(keyId) {
    clearKeyHighlights();
    const btn = document.querySelector(`.key[data-key="${keyId}"]`);
    if (btn) btn.classList.add('highlight');
  }

  function pulseLcd() {
    el.lcdPinyin.classList.remove('pop');
    void el.lcdPinyin.offsetWidth;
    el.lcdPinyin.classList.add('pop');
  }

  function updateVolumeUI(lvl) {
    const bars = el.lcdVolBars.querySelectorAll('i');
    bars.forEach((b, idx) => b.classList.toggle('on', idx < lvl));
  }

  function updateActiveModeBtn() {
    document.querySelectorAll('.key-func').forEach((b) => b.classList.remove('active'));
    const active = document.getElementById(`btn-${state.mode}`);
    if (active) active.classList.add('active');
    el.lcdModeBadge.textContent = MODE_LABELS[state.mode] || '学习模式';
    el.lcdScoreBadge.classList.toggle('hidden', state.mode !== 'quiz');
    if (el.detailCard) {
      el.detailCard.classList.toggle('hidden', ['poem', 'classic', 'char'].includes(state.mode));
    }
  }

  function updateActiveToneBtn(toneNum) {
    document.querySelectorAll('.key-tone').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.tone) === toneNum);
    });
  }

  // ================= 显示单个拼音键（学习 / 口诀 / 跟读） =================
  function displaySingleKey(keyId, toneNum = null, playAudio = true) {
    const item = D.KEY_MAP[keyId];
    if (!item) return;

    state.currentType = item.group;
    state.currentId = keyId;
    state.currentTone = item.group === 'initial' ? null : (toneNum || 1);

    highlightKey(keyId);
    updateActiveToneBtn(state.currentTone);

    const marked = item.group === 'initial'
      ? item.label
      : (item.tones ? item.tones[state.currentTone - 1] : item.label);

    const exampleChar = (item.toneChars && state.currentTone && item.toneChars[state.currentTone - 1])
      ? item.toneChars[state.currentTone - 1]
      : item.exampleChar;

    // LCD 更新
    el.lcdPinyin.textContent = marked;
    el.lcdToneBadge.textContent = item.group === 'initial' ? '声母呼读' : TONE_NAMES[state.currentTone];
    el.lcdSubInfo.textContent = `${item.category || item.groupLabel} · ${exampleChar} · ${item.exampleWord}`;
    el.lcdFormula.textContent = item.rhyme;
    pulseLcd();

    // 四线三格与详情卡更新
    el.cardCategoryTag.textContent = item.category || item.groupLabel;
    el.gridPinyin.textContent = marked;
    el.detailRhyme.textContent = item.rhyme;
    el.detailTip.textContent = item.tip;
    el.detailWord.innerHTML = `<strong class="example-big">${exampleChar}</strong> · ${item.exampleWord} (${item.examplePinyin})`;

    // 渲染四声点读胶囊
    renderTonePills(item.group === 'initial' ? null : item.tones, item.toneChars, state.currentTone, (t) => {
      displaySingleKey(keyId, t, true);
    });

    // 播放语音
    const doSpeak = () => {
      if (state.mode === 'rhyme') {
        A.playKey(keyId, item.group === 'initial' ? null : state.currentTone, exampleChar).then(() => {
          A.speakText(item.rhyme);
        });
      } else if (item.group === 'initial') {
        A.playKey(keyId, null, item.speechChar);
      } else {
        A.playKey(keyId, state.currentTone, exampleChar);
      }
    };
    state.lastReplayFn = doSpeak;
    if (playAudio) doSpeak();
  }

  function renderTonePills(tones, toneChars, activeTone, onSelect) {
    el.tonePills.innerHTML = '';
    if (!tones) {
      el.tonePills.innerHTML = '<span style="font-size:12.5px;color:#667d75;">声母本身不标声调，请与韵母拼读后标调</span>';
      return;
    }
    tones.forEach((txt, idx) => {
      const t = idx + 1;
      const ch = toneChars && toneChars[idx] ? toneChars[idx] : '';
      const pill = document.createElement('button');
      pill.className = 'tone-pill' + (t === activeTone ? ' active' : '');
      pill.innerHTML = `<span>${txt}</span>${ch ? `<small>${ch}</small>` : ''}`;
      pill.addEventListener('click', () => {
        A.playClick();
        onSelect(t);
      });
      el.tonePills.appendChild(pill);
    });
  }

  // ================= 拼音键总入口 =================
  function onPinyinKeyPress(keyId, group, btnEl) {
    A.playClick();
    if (A.isMusicPlaying()) stopMusicUI();
    stopFollow();

    // 1. 测试模式
    if (state.mode === 'quiz') {
      handleQuizAnswer(keyId, btnEl);
      return;
    }

    // 2. 自由双拼模式
    if (state.mode === 'shuangpin') {
      handleShuangpinKey(keyId, group);
      return;
    }

    // 3. 自由三拼模式
    if (state.mode === 'sanpin') {
      handleSanpinKey(keyId, group);
      return;
    }

    // 4. 若当前在古诗/国学/识字，点击拼音键自动切回学习模式
    if (['poem', 'classic', 'char'].includes(state.mode)) {
      setMode('learn', true);
    }

    // 5. 学习 / 口诀模式
    displaySingleKey(keyId, group === 'initial' ? null : 1, true);
  }

  // ================= 声调键逻辑 =================
  function onTonePress(toneNum) {
    A.playClick();
    if (A.isMusicPlaying()) stopMusicUI();
    stopFollow();

    if (state.currentType === 'syllable' && state.spellResult) {
      playBlendedSyllable(state.spellResult.syllable, toneNum, state.spellResult.note);
      return;
    }
    if (state.currentType === 'final' || state.currentType === 'whole') {
      displaySingleKey(state.currentId, toneNum, true);
      return;
    }
    // 当前是声母，提示先选韵母
    el.lcdFormula.textContent = '声母不标声调，请先点一个韵母或整体认读音节';
    A.speakText('声母没有声调，请先点击一个韵母或整体认读音节。');
  }

  // ================= 自由双拼 (声母 + 韵母) =================
  function resetSpelling() {
    state.spellInitial = null;
    state.spellMedial = null;
    state.spellFinal = null;
    state.spellResult = null;
  }

  function renderSpellCard() {
    if (state.mode === 'shuangpin') {
      el.modeCardTitle.textContent = '🧩 自由双拼（声母 + 韵母）';
      el.modeCardActions.innerHTML = `<button class="mini-btn" id="btnResetSpell">清空重拼</button>`;
      const s1 = state.spellInitial || '声母';
      const s2 = state.spellFinal || '韵母';
      const res = state.spellResult ? D.applyTone(state.spellResult.syllable, state.currentTone) : '?';
      el.modeCardBody.innerHTML = `
        <div class="spell-slots">
          <div class="spell-slot ${state.spellInitial ? 'filled' : ''}">${s1}</div>
          <span class="spell-op">+</span>
          <div class="spell-slot ${state.spellFinal ? 'filled' : ''}">${s2}</div>
          <span class="spell-op">=</span>
          <div class="spell-slot ${state.spellResult ? 'result' : ''}">${res}</div>
        </div>
        <p style="text-align:center;color:#4f6b61;">先点一个橙色<strong>声母</strong>，再点一个蓝色<strong>韵母</strong>；拼好后可点下方声调切换四声！</p>
      `;
    } else if (state.mode === 'sanpin') {
      el.modeCardTitle.textContent = '🧩 自由三拼（声母 + 介母 i/u/ü + 韵母）';
      el.modeCardActions.innerHTML = `<button class="mini-btn" id="btnResetSpell">清空重拼</button>`;
      const s1 = state.spellInitial || '声母';
      const s2 = state.spellMedial || '介母';
      const s3 = state.spellFinal || '韵母';
      const res = state.spellResult ? D.applyTone(state.spellResult.syllable, state.currentTone) : '?';
      el.modeCardBody.innerHTML = `
        <div class="spell-slots">
          <div class="spell-slot ${state.spellInitial ? 'filled' : ''}">${s1}</div>
          <span class="spell-op">+</span>
          <div class="spell-slot ${state.spellMedial ? 'filled' : ''}">${s2}</div>
          <span class="spell-op">+</span>
          <div class="spell-slot ${state.spellFinal ? 'filled' : ''}">${s3}</div>
          <span class="spell-op">=</span>
          <div class="spell-slot ${state.spellResult ? 'result' : ''}">${res}</div>
        </div>
        <p style="text-align:center;color:#4f6b61;">依次点击：橙色<strong>声母</strong> → 浅蓝<strong>介母(i/u/ü)</strong> → 蓝色<strong>韵母</strong>（如 g + u + a = guā）。</p>
      `;
    }
    const resetBtn = document.getElementById('btnResetSpell');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetSpelling();
        renderSpellCard();
        el.lcdPinyin.textContent = state.mode === 'shuangpin' ? '双拼' : '三拼';
        el.lcdSubInfo.textContent = '请先选择一个橙色声母';
        el.lcdFormula.textContent = '已清空，请重新选择';
      });
    }
  }

  function handleShuangpinKey(keyId, group) {
    if (group === 'whole') {
      el.lcdFormula.textContent = '整体认读音节无需拼读，直接读即可';
      displaySingleKey(keyId, 1, true);
      return;
    }
    if (group === 'initial') {
      state.spellInitial = keyId;
      state.spellFinal = null;
      state.spellResult = null;
      highlightKey(keyId);
      el.lcdPinyin.textContent = `${keyId} + ?`;
      el.lcdToneBadge.textContent = '选择韵母';
      el.lcdSubInfo.textContent = `已选声母 ${keyId}，请再点一个蓝色韵母`;
      el.lcdFormula.textContent = '自由双拼：前音轻短后音重，两音相连猛一碰';
      pulseLcd();
      renderSpellCard();
      A.playKey(keyId, null, D.KEY_MAP[keyId].speechChar);
      return;
    }
    if (group === 'final') {
      if (!state.spellInitial) {
        el.lcdFormula.textContent = '请先点击一个橙色声母哦';
        A.speakText('请先选择一个声母，再选择韵母。');
        return;
      }
      state.spellFinal = keyId;
      const res = D.combineShuangpin(state.spellInitial, keyId);
      if (!res.valid) {
        A.playWrong();
        state.spellFinal = null;
        state.spellResult = null;
        el.lcdPinyin.textContent = `${state.spellInitial}+${keyId} ✕`;
        el.lcdSubInfo.textContent = res.note;
        el.lcdFormula.textContent = '请换一个可以相拼的韵母试试';
        renderSpellCard();
        A.speakText(res.note);
        return;
      }
      state.spellResult = res;
      const chars = D.SYLLABLE_CHARS[res.syllable];
      const defaultTone = chars.findIndex((c) => c !== '') + 1 || 1;
      playBlendedSyllable(res.syllable, defaultTone, res.note, [
        { url: `audio/keys/${D.toAudioKey(state.spellInitial)}.m4a`, fallback: D.KEY_MAP[state.spellInitial].speechChar },
        { url: `audio/keys/${D.toAudioKey(keyId)}_${defaultTone}.m4a`, fallback: D.KEY_MAP[keyId].toneChars[defaultTone - 1] || D.KEY_MAP[keyId].speechChar },
        { url: `audio/syllables/${D.toAudioKey(res.syllable)}_${defaultTone}.m4a`, fallback: chars[defaultTone - 1] || res.syllable },
      ]);
    }
  }

  // ================= 自由三拼 (声母 + 介母 + 韵母) =================
  function handleSanpinKey(keyId, group) {
    if (group === 'whole') {
      el.lcdFormula.textContent = '整体认读音节直接认读，不需要三拼哦';
      displaySingleKey(keyId, 1, true);
      return;
    }
    if (group === 'initial') {
      state.spellInitial = keyId;
      state.spellMedial = null;
      state.spellFinal = null;
      state.spellResult = null;
      highlightKey(keyId);
      el.lcdPinyin.textContent = `${keyId}+?+?`;
      el.lcdToneBadge.textContent = '选择介母';
      el.lcdSubInfo.textContent = `已选声母 ${keyId}，请点浅蓝介母 i / u / ü`;
      el.lcdFormula.textContent = '自由三拼：声轻介快韵母响，三音连读很顺当';
      pulseLcd();
      renderSpellCard();
      A.playKey(keyId, null, D.KEY_MAP[keyId].speechChar);
      return;
    }
    if (group === 'final') {
      if (!state.spellInitial) {
        el.lcdFormula.textContent = '请先点一个橙色声母';
        A.speakText('请先选择一个声母。');
        return;
      }
      if (!state.spellMedial) {
        if (!['i', 'u', 'ü'].includes(keyId)) {
          A.playWrong();
          el.lcdSubInfo.textContent = '第二步请先选择介母 i、u 或 ü';
          A.speakText('请先选择一个浅蓝色的介母，i、u 或 ü。');
          return;
        }
        state.spellMedial = keyId;
        highlightKey(keyId);
        el.lcdPinyin.textContent = `${state.spellInitial}+${keyId}+?`;
        el.lcdToneBadge.textContent = '选择韵母';
        el.lcdSubInfo.textContent = `已选 ${state.spellInitial} + ${keyId}，请点最后韵母`;
        pulseLcd();
        renderSpellCard();
        A.playKey(keyId, 1, D.KEY_MAP[keyId].speechChar);
        return;
      }
      state.spellFinal = keyId;
      const res = D.combineSanpin(state.spellInitial, state.spellMedial, keyId);
      if (!res.valid) {
        A.playWrong();
        state.spellFinal = null;
        state.spellResult = null;
        el.lcdPinyin.textContent = `${state.spellInitial}+${state.spellMedial}+${keyId} ✕`;
        el.lcdSubInfo.textContent = res.note;
        el.lcdFormula.textContent = '试试常用三拼：g+u+a、j+i+ang、x+ü+an';
        renderSpellCard();
        A.speakText(res.note);
        return;
      }
      state.spellResult = res;
      const chars = D.SYLLABLE_CHARS[res.syllable];
      const defaultTone = chars.findIndex((c) => c !== '') + 1 || 1;
      playBlendedSyllable(res.syllable, defaultTone, res.note, [
        { url: `audio/keys/${D.toAudioKey(state.spellInitial)}.m4a`, fallback: D.KEY_MAP[state.spellInitial].speechChar },
        { url: `audio/keys/${D.toAudioKey(state.spellMedial)}_1.m4a`, fallback: D.KEY_MAP[state.spellMedial].speechChar },
        { url: `audio/keys/${D.toAudioKey(keyId)}_${defaultTone}.m4a`, fallback: D.KEY_MAP[keyId].toneChars[defaultTone - 1] || D.KEY_MAP[keyId].speechChar },
        { url: `audio/syllables/${D.toAudioKey(res.syllable)}_${defaultTone}.m4a`, fallback: chars[defaultTone - 1] || res.syllable },
      ]);
    }
  }

  // 展示并播放拼读成功的音节
  function playBlendedSyllable(syllable, toneNum, note = '', customSequence = null) {
    const chars = D.SYLLABLE_CHARS[syllable] || ['', '', '', ''];
    // 如果所选声调在普通话中为空字，提示用户但仍展示标调
    const char = chars[toneNum - 1] || '';
    const marked = D.applyTone(syllable, toneNum);

    state.currentType = 'syllable';
    state.currentId = syllable;
    state.currentTone = toneNum;
    updateActiveToneBtn(toneNum);

    const formula = state.mode === 'sanpin' && state.spellMedial
      ? `${state.spellInitial} + ${state.spellMedial} + ${state.spellFinal} → ${marked}`
      : `${state.spellInitial} + ${state.spellFinal} → ${marked}`;

    el.lcdPinyin.textContent = marked;
    el.lcdToneBadge.textContent = TONE_NAMES[toneNum];
    el.lcdSubInfo.textContent = char ? `拼读成功！例字：${char}` : `普通话中 ${marked} 较少独立成字`;
    el.lcdFormula.textContent = note || formula;
    pulseLcd();

    el.cardCategoryTag.textContent = state.mode === 'sanpin' ? '三拼音节' : '双拼音节';
    el.gridPinyin.textContent = marked;
    el.detailRhyme.textContent = formula;
    el.detailTip.textContent = note || '拼读时声母轻短，韵母响亮，自然连成一体。';
    el.detailWord.innerHTML = char
      ? `<strong class="example-big">${char}</strong> · 标准读音 ${marked}`
      : `该声调在现代汉语中较少使用，可点击其他声调听读`;

    // 渲染该音节的四声胶囊（仅标出存在的声调，空白的置灰但可点）
    const tonesArr = [1, 2, 3, 4].map((t) => D.applyTone(syllable, t));
    renderTonePills(tonesArr, chars, toneNum, (t) => {
      playBlendedSyllable(syllable, t, note);
    });
    renderSpellCard();

    const doPlay = () => {
      if (customSequence) {
        A.playSequence(customSequence, 140);
      } else if (char) {
        A.playSyllable(syllable, toneNum, char);
      } else {
        A.speakText(`普通话中很少有 ${marked} 这个声调`);
      }
    };
    state.lastReplayFn = () => {
      if (char) A.playSyllable(syllable, toneNum, char);
      else doPlay();
    };
    doPlay();
  }

  // ================= 功能键总控 =================
  function onFuncPress(func) {
    A.playClick();
    if (func === 'vol-up') {
      const lvl = A.setVolumeLevel(A.getVolumeLevel() + 1);
      updateVolumeUI(lvl);
      el.lcdFormula.textContent = `音量已调高至 ${lvl * 20}%`;
      return;
    }
    if (func === 'vol-down') {
      const lvl = A.setVolumeLevel(A.getVolumeLevel() - 1);
      updateVolumeUI(lvl);
      el.lcdFormula.textContent = `音量已调低至 ${lvl * 20}%`;
      return;
    }
    if (func === 'tone-cycle') {
      const nextTone = state.currentTone ? ((state.currentTone % 4) + 1) : 1;
      onTonePress(nextTone);
      return;
    }

    if (A.isMusicPlaying()) stopMusicUI();
    stopFollow();

    if (func === 'poem' && state.mode === 'poem') {
      state.poemIdx = (state.poemIdx + 1) % D.POEMS.length;
      renderPoemMode();
      return;
    }
    if (func === 'classic' && state.mode === 'classic') {
      state.classicIdx = (state.classicIdx + 1) % D.CLASSICS.length;
      renderClassicMode();
      return;
    }
    if (func === 'char' && state.mode === 'char') {
      state.charIdx = (state.charIdx + 1) % D.CHARACTERS.length;
      renderCharMode();
      return;
    }

    setMode(func);
  }

  function setMode(newMode, silent = false) {
    stopFollow();
    state.mode = newMode;
    updateActiveModeBtn();
    clearKeyHighlights();

    if (newMode === 'learn') {
      el.modeCardTitle.textContent = '💡 学习模式';
      el.modeCardActions.innerHTML = '';
      el.modeCardBody.innerHTML = `
        <p>点击机器上任意<strong>声母 / 韵母 / 整体认读音节</strong>，聆听标准普通话呼读音。</p>
        <p>可随时点击底部<strong>第一声 ~ 第四声</strong>或四线三格下方胶囊，练习四声变化。</p>
      `;
      if (!silent) A.speakText('进入学习模式，点击拼音按键跟我一起读吧！');
      return;
    }

    if (newMode === 'rhyme') {
      el.modeCardTitle.textContent = '🎵 拼音口诀模式';
      el.modeCardActions.innerHTML = '';
      el.modeCardBody.innerHTML = `
        <p>点击任意拼音按键，点读机将先读<strong>标准发音</strong>，再朗读朗朗上口的<strong>记忆口诀</strong>！</p>
        <p>例如：b（右下半圆 b b b，听广播）、a（张大嘴巴 a a a，公鸡叫）。</p>
      `;
      if (!silent) A.speakText('拼音口诀模式，点击任意拼音听口诀。');
      return;
    }

    if (newMode === 'shuangpin' || newMode === 'sanpin') {
      resetSpelling();
      el.lcdPinyin.textContent = newMode === 'shuangpin' ? '双拼' : '三拼';
      el.lcdToneBadge.textContent = '等待拼读';
      el.lcdSubInfo.textContent = newMode === 'shuangpin' ? '先点声母，再点韵母' : '先点声母 → 介母 → 韵母';
      el.lcdFormula.textContent = newMode === 'shuangpin' ? '例如：b + a → bā' : '例如：g + u + a → guā';
      renderSpellCard();
      if (!silent) {
        A.speakText(newMode === 'shuangpin'
          ? '自由双拼模式，请先点一个声母，再点一个韵母。'
          : '自由三拼模式，请依次点击声母、介母和韵母。');
      }
      return;
    }

    if (newMode === 'follow') {
      startFollowMode('initials');
      return;
    }

    if (newMode === 'quiz') {
      state.quizScore = 0;
      state.quizStreak = 0;
      el.lcdScoreBadge.textContent = '★ 0';
      startQuizRound(true);
      return;
    }

    if (newMode === 'poem') {
      renderPoemMode();
      return;
    }

    if (newMode === 'classic') {
      renderClassicMode();
      return;
    }

    if (newMode === 'char') {
      renderCharMode();
      return;
    }
  }

  // ================= 跟读模式 =================
  function stopFollow() {
    state.followActive = false;
    if (state.followTimer) {
      clearTimeout(state.followTimer);
      state.followTimer = null;
    }
  }

  function startFollowMode(group) {
    stopFollow();
    state.followGroup = group;
    state.followIndex = 0;
    state.followActive = true;

    const list = group === 'initials' ? D.INITIALS : group === 'finals' ? D.FINALS : D.WHOLES;
    const labelMap = { initials: '声母 (23)', finals: '韵母 (24)', wholes: '整体认读 (16)' };

    el.modeCardTitle.textContent = `🗣️ 自动跟读 · ${labelMap[group]}`;
    el.modeCardActions.innerHTML = `
      <button class="mini-btn" data-fg="initials">声母</button>
      <button class="mini-btn" data-fg="finals">韵母</button>
      <button class="mini-btn" data-fg="wholes">整体认读</button>
      <button class="mini-btn" id="btnFollowToggle">⏸ 暂停</button>
    `;
    el.modeCardActions.querySelectorAll('[data-fg]').forEach((b) => {
      b.addEventListener('click', () => startFollowMode(b.dataset.fg));
    });
    const toggleBtn = document.getElementById('btnFollowToggle');
    toggleBtn.addEventListener('click', () => {
      if (state.followActive) {
        stopFollow();
        toggleBtn.textContent = '▶ 继续';
      } else {
        state.followActive = true;
        toggleBtn.textContent = '⏸ 暂停';
        followStep(list);
      }
    });

    el.modeCardBody.innerHTML = `<p>请大声跟着读哦！点读机每读完一个拼音，会留出 2 秒给你跟读。</p>`;
    followStep(list);
  }

  function followStep(list) {
    if (!state.followActive || state.mode !== 'follow') return;
    if (state.followIndex >= list.length) {
      state.followIndex = 0;
    }
    const item = list[state.followIndex];
    displaySingleKey(item.id, item.tones ? 1 : null, true);
    el.modeCardBody.innerHTML = `
      <p>正在领读第 <strong>${state.followIndex + 1} / ${list.length}</strong> 个：<strong>${item.label}</strong>（${item.rhyme}）</p>
      <p style="color:#1c7a5b;">🎤 请跟我大声读两遍…</p>
    `;
    state.followIndex++;
    state.followTimer = setTimeout(() => followStep(list), 2600);
  }

  // ================= 听音测试模式 =================
  function getQuizPoolList() {
    if (state.quizPool === 'initials') return D.INITIALS.map((x) => ({ ...x, group: 'initial' }));
    if (state.quizPool === 'finals') return D.FINALS.map((x) => ({ ...x, group: 'final' }));
    if (state.quizPool === 'wholes') return D.WHOLES.map((x) => ({ ...x, group: 'whole' }));
    return [
      ...D.INITIALS.map((x) => ({ ...x, group: 'initial' })),
      ...D.FINALS.map((x) => ({ ...x, group: 'final' })),
      ...D.WHOLES.map((x) => ({ ...x, group: 'whole' })),
    ];
  }

  function startQuizRound(announce = false) {
    clearKeyHighlights();
    state.quizLocked = false;
    const pool = getQuizPoolList();
    const target = pool[Math.floor(Math.random() * pool.length)];
    state.quizTarget = target;

    el.lcdPinyin.textContent = '?';
    el.lcdToneBadge.textContent = '请听音按键';
    el.lcdSubInfo.textContent = `范围：${target.group === 'initial' ? '声母' : target.group === 'final' ? '韵母' : '整体认读'}`;
    el.lcdFormula.textContent = '听一听，在机器上找到对应的拼音按键';
    el.gridPinyin.textContent = '?';
    el.cardCategoryTag.textContent = '听音找拼音';
    el.tonePills.innerHTML = '';

    renderQuizCard();

    const playTarget = () => {
      if (target.group === 'initial') {
        A.playKey(target.id, null, target.speechChar);
      } else {
        A.playKey(target.id, 1, target.toneChars ? target.toneChars[0] : target.speechChar);
      }
    };
    state.lastReplayFn = playTarget;

    if (announce) {
      A.speakText('听音测试开始！请听发音，找出对应的拼音。').then(() => {
        setTimeout(playTarget, 220);
      });
    } else {
      setTimeout(playTarget, 200);
    }
  }

  function renderQuizCard() {
    el.modeCardTitle.textContent = `🎯 听音找拼音 · 得分 ★ ${state.quizScore}`;
    el.modeCardActions.innerHTML = `
      <button class="mini-btn" id="btnQuizReplay">🔊 再听一遍</button>
      <button class="mini-btn" id="btnQuizSkip">⏭ 换一题</button>
    `;
    el.modeCardBody.innerHTML = `
      <p>当前连对：<strong>${state.quizStreak}</strong> 题 · 提示范围：<strong>${state.quizTarget.group === 'initial' ? '橙色声母区' : state.quizTarget.group === 'final' ? '蓝色韵母区' : '紫色整体认读区'}</strong></p>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
        <button class="mini-btn" data-qp="all">全部范围</button>
        <button class="mini-btn" data-qp="initials">只测声母</button>
        <button class="mini-btn" data-qp="finals">只测韵母</button>
        <button class="mini-btn" data-qp="wholes">只测整体认读</button>
      </div>
    `;
    document.getElementById('btnQuizReplay').addEventListener('click', () => {
      if (state.lastReplayFn) state.lastReplayFn();
    });
    document.getElementById('btnQuizSkip').addEventListener('click', () => startQuizRound(false));
    el.modeCardBody.querySelectorAll('[data-qp]').forEach((b) => {
      b.addEventListener('click', () => {
        state.quizPool = b.dataset.qp;
        startQuizRound(false);
      });
    });
  }

  function handleQuizAnswer(keyId, btnEl) {
    if (state.quizLocked || !state.quizTarget) return;
    if (keyId === state.quizTarget.id) {
      state.quizLocked = true;
      state.quizScore += 10;
      state.quizStreak += 1;
      el.lcdScoreBadge.textContent = `★ ${state.quizScore}`;
      btnEl.classList.add('quiz-correct');
      A.playCorrect();
      el.lcdPinyin.textContent = state.quizTarget.label;
      el.lcdSubInfo.textContent = `太棒了！答对了（连对 ${state.quizStreak} 题）`;
      el.gridPinyin.textContent = state.quizTarget.label;
      pulseLcd();
      renderQuizCard();
      setTimeout(() => {
        if (state.mode === 'quiz') startQuizRound(false);
      }, 1350);
    } else {
      state.quizStreak = 0;
      btnEl.classList.add('quiz-wrong');
      setTimeout(() => btnEl.classList.remove('quiz-wrong'), 450);
      A.playWrong();
      el.lcdSubInfo.textContent = '差一点点哦，再听一遍试试！';
      renderQuizCard();
      setTimeout(() => {
        if (state.mode === 'quiz' && state.lastReplayFn) state.lastReplayFn();
      }, 450);
    }
  }

  // ================= 古诗模式 =================
  function renderPoemMode() {
    const poem = D.POEMS[state.poemIdx];
    el.lcdPinyin.textContent = poem.title;
    el.lcdToneBadge.textContent = `${state.poemIdx + 1}/${D.POEMS.length}`;
    el.lcdSubInfo.textContent = poem.author;
    el.lcdFormula.textContent = '再按一次“古诗”键切换下一首';
    el.gridPinyin.textContent = poem.title;
    el.cardCategoryTag.textContent = '古诗朗诵';
    el.tonePills.innerHTML = '';

    el.modeCardTitle.textContent = `📜 ${poem.title}（${poem.author}）`;
    el.modeCardActions.innerHTML = `
      <button class="mini-btn" id="btnPoemPrev">上一首</button>
      <button class="mini-btn" id="btnPoemNext">下一首</button>
    `;
    el.modeCardBody.innerHTML = poem.lines.map((line, i) => `
      <div class="poem-line" data-line="${i}">
        <div class="poem-pinyin">${line.pinyin}</div>
        <div class="poem-text">${line.text}</div>
      </div>
    `).join('');

    document.getElementById('btnPoemPrev').addEventListener('click', () => {
      state.poemIdx = (state.poemIdx - 1 + D.POEMS.length) % D.POEMS.length;
      renderPoemMode();
    });
    document.getElementById('btnPoemNext').addEventListener('click', () => {
      state.poemIdx = (state.poemIdx + 1) % D.POEMS.length;
      renderPoemMode();
    });
    el.modeCardBody.querySelectorAll('.poem-line').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = Number(row.dataset.line);
        A.speakText(poem.lines[idx].text, { rate: 0.86 });
      });
    });

    const fullText = `${poem.title}，${poem.author}。` + poem.lines.map((l) => l.text).join('，');
    state.lastReplayFn = () => A.speakText(fullText, { rate: 0.85 });
    state.lastReplayFn();
  }

  // ================= 国学模式 =================
  function renderClassicMode() {
    const item = D.CLASSICS[state.classicIdx];
    el.lcdPinyin.textContent = item.title.split(' ')[0];
    el.lcdToneBadge.textContent = `${state.classicIdx + 1}/${D.CLASSICS.length}`;
    el.lcdSubInfo.textContent = item.title;
    el.lcdFormula.textContent = '再按一次“国学”键切换下一篇';
    el.gridPinyin.textContent = item.title.split(' ')[0];
    el.cardCategoryTag.textContent = '国学启蒙';
    el.tonePills.innerHTML = '';

    el.modeCardTitle.textContent = `🏮 ${item.title}`;
    el.modeCardActions.innerHTML = `
      <button class="mini-btn" id="btnClassicPrev">上一篇</button>
      <button class="mini-btn" id="btnClassicNext">下一篇</button>
    `;
    el.modeCardBody.innerHTML = item.lines.map((line, i) => `
      <div class="poem-line" data-line="${i}">
        <div class="poem-pinyin">${line.pinyin}</div>
        <div class="poem-text">${line.text}</div>
      </div>
    `).join('');

    document.getElementById('btnClassicPrev').addEventListener('click', () => {
      state.classicIdx = (state.classicIdx - 1 + D.CLASSICS.length) % D.CLASSICS.length;
      renderClassicMode();
    });
    document.getElementById('btnClassicNext').addEventListener('click', () => {
      state.classicIdx = (state.classicIdx + 1) % D.CLASSICS.length;
      renderClassicMode();
    });
    el.modeCardBody.querySelectorAll('.poem-line').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = Number(row.dataset.line);
        A.speakText(item.lines[idx].text, { rate: 0.86 });
      });
    });

    const fullText = `${item.title}。` + item.lines.map((l) => l.text).join('。');
    state.lastReplayFn = () => A.speakText(fullText, { rate: 0.86 });
    state.lastReplayFn();
  }

  // ================= 识字模式 =================
  function renderCharMode() {
    const item = D.CHARACTERS[state.charIdx];
    el.lcdPinyin.textContent = item.char;
    el.lcdToneBadge.textContent = item.pinyin;
    el.lcdSubInfo.textContent = `${item.word} (${state.charIdx + 1}/${D.CHARACTERS.length})`;
    el.lcdFormula.textContent = '再按一次“识字”键学习下一个汉字';
    el.gridPinyin.textContent = item.pinyin;
    el.cardCategoryTag.textContent = '快乐识字';
    el.tonePills.innerHTML = '';

    el.modeCardTitle.textContent = `✏️ 快乐识字（${state.charIdx + 1}/${D.CHARACTERS.length}）`;
    el.modeCardActions.innerHTML = `
      <button class="mini-btn" id="btnCharPrev">上一个</button>
      <button class="mini-btn" id="btnCharNext">下一个</button>
    `;
    el.modeCardBody.innerHTML = `
      <div class="char-showcase">
        <div class="char-box">${item.char}</div>
        <div>
          <div style="font-size:20px;font-weight:800;color:#1d6f54;">${item.pinyin}</div>
          <div style="font-size:15px;font-weight:700;margin:4px 0;">组词：${item.word}</div>
          <div style="font-size:13.5px;color:#4f6860;">造句：${item.sentence}</div>
        </div>
      </div>
    `;

    document.getElementById('btnCharPrev').addEventListener('click', () => {
      state.charIdx = (state.charIdx - 1 + D.CHARACTERS.length) % D.CHARACTERS.length;
      renderCharMode();
    });
    document.getElementById('btnCharNext').addEventListener('click', () => {
      state.charIdx = (state.charIdx + 1) % D.CHARACTERS.length;
      renderCharMode();
    });

    const fullText = `${item.char}，${item.word}。${item.sentence}`;
    state.lastReplayFn = () => A.speakText(fullText, { rate: 0.88 });
    state.lastReplayFn();
  }

  // ================= 音乐键 =================
  function stopMusicUI() {
    A.stopMusic();
    const btn = document.getElementById('btn-music');
    if (btn) btn.classList.remove('playing');
  }

  function onMusicToggle() {
    A.playClick();
    stopFollow();
    const btn = document.getElementById('btn-music');
    if (A.isMusicPlaying()) {
      // 如果已经在播，切到下一首，播完最后一首则停止
      if (state.songIdx >= D.SONGS.length - 1) {
        stopMusicUI();
        state.songIdx = -1;
        el.lcdFormula.textContent = '音乐已停止';
        return;
      }
    }
    state.songIdx = (state.songIdx + 1) % D.SONGS.length;
    const song = D.SONGS[state.songIdx];
    btn.classList.add('playing');

    el.lcdPinyin.textContent = '♪ ♫';
    el.lcdToneBadge.textContent = '音乐播放中';
    el.lcdSubInfo.textContent = song.title;
    el.lcdFormula.textContent = '再按“音乐”切歌或停止';
    el.modeCardTitle.textContent = `🎶 儿歌音乐盒 · ${song.title}`;
    el.modeCardActions.innerHTML = `<button class="mini-btn" id="btnStopMusic">⏹ 停止音乐</button>`;
    el.modeCardBody.innerHTML = `<p>${song.lyrics}</p><p style="color:#657d75;font-size:12.5px;">共内置 ${D.SONGS.length} 首经典儿歌，离线纯正八音盒音色。</p>`;
    document.getElementById('btnStopMusic').addEventListener('click', () => {
      stopMusicUI();
      el.lcdToneBadge.textContent = '已停止';
    });

    A.playSong(song, () => {
      btn.classList.remove('playing');
      el.lcdToneBadge.textContent = '播放完成';
    });
  }

  // ================= 右侧控制栏与键盘快捷键 =================
  function bindPanelControls() {
    el.btnReplay.addEventListener('click', () => {
      A.playClick();
      if (state.lastReplayFn) state.lastReplayFn();
    });

    el.btnSpeed.addEventListener('click', () => {
      A.playClick();
      const rate = A.togglePlaybackRate();
      el.btnSpeed.textContent = rate < 1 ? '🐢 语速: 慢速' : '🐰 语速: 标准';
      el.lcdFormula.textContent = rate < 1 ? '已切换为慢速清晰发音' : '已切换为标准语速';
    });

    el.btnLcdStyle.addEventListener('click', () => {
      A.playClick();
      const isClean = el.lcdScreen.classList.toggle('clean-font');
      el.btnLcdStyle.textContent = isClean ? '🔤 清晰屏' : '📟 点阵屏';
    });

    // 键盘快捷键：空格重读，1-4 切声调
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.lastReplayFn) state.lastReplayFn();
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        onTonePress(Number(e.key));
      }
    });
  }

  // ================= 初始化 =================
  function init() {
    buildKeyboard();
    bindPanelControls();
    updateVolumeUI(A.getVolumeLevel());
    updateActiveModeBtn();
    displaySingleKey('a', 1, false);
  }

  init();
})();
