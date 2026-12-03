const toast = document.createElement('div');
toast.className = 'toast';
toast.setAttribute('role', 'status');
toast.setAttribute('aria-live', 'polite');
document.body.append(toast);
let toastTimer;
function announce(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300);
}

document.querySelectorAll('.topnav-menu,.profile-menu').forEach(menu => menu.addEventListener('click', event => {
  if (event.target.closest('.nav-popover a')) menu.open = false;
}));

// Home: make the practice chart answer a small, human question.
const practiceDays = [
  ['Monday', 18], ['Tuesday', 42], ['Wednesday', 30], ['Thursday', 10],
  ['Friday', 51], ['Saturday', 26], ['Today', 38],
];
document.querySelectorAll('.bar-col').forEach((column, index) => {
  column.tabIndex = 0;
  column.setAttribute('role', 'button');
  column.setAttribute('aria-label', `${practiceDays[index][0]}: ${practiceDays[index][1]} minutes`);
  const chooseDay = () => {
    const [day, minutes] = practiceDays[index];
    const summary = document.querySelector('.activity .section-head .subtle');
    if (summary) summary.textContent = `${day} · ${minutes} min practiced`;
    document.querySelectorAll('.bar-col').forEach(item => item.classList.remove('selected'));
    column.classList.add('selected');
  };
  column.addEventListener('click', chooseDay);
  column.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseDay(); } });
});
document.querySelectorAll('.achievement-strip .text-link').forEach(link => link.addEventListener('click', event => {
  if (link.textContent.includes('96')) { event.preventDefault(); announce('Achievement shelf · 14 of 96 earned so far.'); }
}));
document.querySelectorAll('.home-side .text-link').forEach(link => link.addEventListener('click', event => {
  if (link.textContent.includes('trainer')) { event.preventDefault(); announce('Opening review is ready: Italian Game, then Queen’s Gambit.'); }
  if (link.textContent.includes('Change')) { event.preventDefault(); const username = document.querySelector('.username b'); username.contentEditable = 'true'; username.focus(); username.addEventListener('blur', () => { username.contentEditable = 'false'; announce('Chess.com username saved.'); }, { once: true }); }
}));
const streak = document.querySelector('.streak-line');
if (streak) {
  streak.tabIndex = 0;
  streak.setAttribute('role', 'button');
  const celebrateStreak = () => { const flame = streak.querySelector('.flame'); flame.classList.remove('warm'); requestAnimationFrame(() => flame.classList.add('warm')); announce('Six-day streak kept. A little practice adds up.'); };
  streak.addEventListener('click', celebrateStreak);
  streak.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); celebrateStreak(); } });
}
const earnedRow = document.querySelector('.achievement-row');
if (earnedRow) {
  earnedRow.tabIndex = 0;
  earnedRow.setAttribute('role', 'button');
  const replayMedal = () => { const medal = earnedRow.querySelector('.medal'); medal.classList.remove('earned-again'); requestAnimationFrame(() => medal.classList.add('earned-again')); announce('Good habits · reviewed ten openings.'); };
  earnedRow.addEventListener('click', replayMedal);
  earnedRow.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); replayMedal(); } });
}

// Play: controls act around the reserved board, never on it.
const playScreen = /play\.html$/.test(location.pathname);
if (playScreen) {
  const focusButton = document.querySelector('.page-title .btn.secondary');
  focusButton?.addEventListener('click', () => {
    const focused = document.body.classList.toggle('focus-mode');
    focusButton.innerHTML = `<span data-icon="${focused ? 'close' : 'expand'}"></span>${focused ? 'Exit focus' : 'Focus'}`;
    const icon = focusButton.querySelector('[data-icon]');
    const paths = { close: '<path d="m6 6 12 12M18 6 6 18"/>', expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>' };
    icon.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[focused ? 'close' : 'expand']}</svg>`;
    announce(focused ? 'Focus mode on. The board and move controls stay in view.' : 'Focus mode off.');
  });

  const faces = document.querySelectorAll('.sev-face');
  const moodText = {
    calm: ['Calm', '“Your move.”', 'Sev is ready when you are.'],
    thinking: ['Thinking', '“I’ll take my time.”', 'Sev is weighing the position.'],
    smug: ['Smug', '“I saw that coming.”', 'A little tactic is taking shape.'],
    worried: ['Worried', '“You found a threat.”', 'Sev has to solve a problem now.'],
  };
  const mouths = {
    calm: 'M25 43c4 3 10 3 14 0', thinking: 'M26 44q6-5 12 0',
    smug: 'M25 44q8 2 14-2', worried: 'M25 46q7-6 14 0',
  };
  const setMood = mood => {
    const [label, quote, caption] = moodText[mood];
    document.querySelector('.opponent-strip .tag').textContent = label;
    document.querySelector('.opponent-strip small').textContent = mood === 'calm' ? 'Playing at 1,100 Elo · White to move' : `Playing at 1,100 Elo · ${label.toLowerCase()}`;
    const note = document.querySelector('.thinking-note p');
    if (note) note.innerHTML = `<strong>${quote}</strong><span class="turn-line">${caption}</span>`;
    faces.forEach(face => {
      face.dataset.mood = mood;
      const mouth = face.querySelector('.sev-mouth');
      if (mouth) mouth.setAttribute('d', mouths[mood]);
      face.classList.remove('reacting');
      requestAnimationFrame(() => face.classList.add('reacting'));
    });
  };
  const actionButtons = [...document.querySelectorAll('.board-tools .icon-btn')];
  actionButtons[0]?.addEventListener('click', () => { setMood('worried'); announce('Takeback ready. Think through the position again.'); });
  actionButtons[1]?.addEventListener('click', () => {
    const button = actionButtons[1];
    if (button.dataset.confirm === 'true') { button.dataset.confirm = 'false'; button.classList.remove('confirming'); button.setAttribute('aria-label', 'Resign'); announce('Game ended. Start another whenever you like.'); }
    else { button.dataset.confirm = 'true'; button.classList.add('confirming'); button.setAttribute('aria-label', 'Confirm resign'); announce('Tap the flag again to resign this game.'); }
  });
  actionButtons[2]?.addEventListener('click', () => { setMood('thinking'); announce('Draw offer sent to Sev.'); });
  actionButtons[3]?.addEventListener('click', () => {
    const queue = document.querySelector('.premove b');
    const ready = Math.min(5, Number(queue.textContent.match(/\d+/)?.[0] || 0) + 1);
    queue.textContent = `${ready} ready`;
    announce(`Premove ${ready} added to the queue.`);
  });
  let gameStarted = false;
  const startButton = document.querySelector('.side-actions .btn:not(.secondary)');
  startButton?.addEventListener('click', event => {
    if (!gameStarted) {
      gameStarted = true;
      event.currentTarget.textContent = 'Finish demo game';
      document.querySelector('.opponent-strip small').textContent = 'Demo game · your move';
      setMood('thinking');
      announce('Game started. Take your time with the opening.');
    } else {
      gameStarted = false;
      event.currentTarget.textContent = 'Start another game';
      const title = document.querySelector('.page-title h1');
      title.textContent = 'You outplayed Sev.';
      title.classList.remove('game-won'); requestAnimationFrame(() => title.classList.add('game-won'));
      document.querySelector('.page-title .eyebrow').textContent = 'Game complete · +22 XP';
      document.querySelector('.opponent-strip small').textContent = 'Demo game complete · well played';
      setMood('smug');
      announce('Demo game won. Your review is ready.');
    }
  });
  document.querySelector('.side-actions .btn.secondary')?.addEventListener('click', () => { setMood('smug'); announce('Sev looks for checks, captures and threats before every reply.'); });
  document.querySelectorAll('.bot-settings select').forEach(select => select.addEventListener('change', () => {
    document.querySelector('.opponent-strip small').textContent = `Playing at ${document.querySelector('.bot-settings select').value.split(' ')[0]} Elo · White to move`;
    announce('Game settings updated.');
  }));
}

// Review: move buttons, rows and graph share one current move.
if (/review\.html$/.test(location.pathname)) {
  const rows = [...document.querySelectorAll('.move-row')];
  const counter = document.querySelector('.move-counter b');
  const coach = document.querySelector('.coach p');
  const score = document.querySelector('.evalbar span');
  const lessons = [
    'A book move gets the pieces moving toward the centre.',
    'The knight comes out and asks Black to make a choice.',
    'This trade opens the d-file for your rook.',
    'Your knight recaptures and keeps the centre balanced.',
    'Develop the other knight before starting an attack.',
    'The bishop joins the pressure on the centre.',
    'Your queen and bishop begin to share a useful diagonal.',
    'You found a good square for the knight. It attacks the queen and keeps your e-pawn safe.',
    'Castling long puts your king somewhere quieter and brings a rook into play.',
    'The capture looks tempting, but Black has a reply in the centre.',
    'This is the moment to pause and count the attackers again.',
    'The final exchange leaves Black with the advantage. Try the safer rook move next time.',
  ];
  let current = Math.max(0, rows.findIndex(row => row.classList.contains('current')));
  const selectMove = index => {
    current = Math.max(0, Math.min(rows.length - 1, index));
    rows.forEach((row, i) => row.classList.toggle('current', i === current));
    if (counter) counter.textContent = String(current + 1);
    if (coach) { const title = coach.querySelector('strong'); coach.replaceChildren(title, document.createTextNode(lessons[current])); }
    if (score) score.textContent = ['+0.3','+0.5','+0.8','+0.4','+0.9','+1.1','+1.8','+2.4','+2.0','+0.7','−0.4','−2.1'][current];
    const bubble = document.querySelector('.coach');
    bubble.classList.remove('coach-updated');
    requestAnimationFrame(() => bubble.classList.add('coach-updated'));
  };
  rows.forEach((row, index) => { row.tabIndex = 0; row.addEventListener('click', () => selectMove(index)); row.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectMove(index); } }); });
  const [previous, next] = document.querySelectorAll('.review-controls .icon-btn');
  previous?.addEventListener('click', () => selectMove(current - 1));
  next?.addEventListener('click', () => selectMove(current + 1));
}

// Courses: the four level tabs switch the sample syllabus in place.
if (/courses\.html$/.test(location.pathname)) {
  const tracks = {
    Beginner: [
      ['Meet the pieces','Movement, value and the first few rules','6 lessons · 4 done'],
      ['Make a safe home','Castle early, connect your rooks','5 lessons · 2 done'],
      ['Spot the loose piece',"Notice what's undefended before you move",'Next up'],
      ['Simple checkmates','Turn an advantage into a finish','4 lessons'],
      ['Trade with a plan','Choose the exchanges that help you','5 lessons'],
      ['Think two moves ahead','Build a simple candidate-move habit','5 lessons'],
    ],
    Intermediate: [
      ['Use the open file','Bring a rook to the work','6 lessons'],['Build a kingside attack','Make threats that arrive together','5 lessons'],['Pawn majorities','Create a passer and escort it','4 lessons'],['Defend under pressure','Trade attackers and find breathing room','5 lessons'],['Make a useful exchange','Keep the pieces that fit the position','6 lessons'],['Rook endings','Activate the king and cut theirs off','5 lessons'],['Build an opening repertoire','Choose lines that fit your kind of game','5 lessons'],
    ],
    Skilled: [
      ['Positional sacrifices','Give material for squares and time','5 lessons'],['The isolated pawn','Play around a fixed weakness','6 lessons'],['Prophylaxis','Notice the plan before it lands','4 lessons'],['Minor-piece endings','Find the better piece and improve it','5 lessons'],['Opposite-side castling','Choose when to attack and when to defend','6 lessons'],['Convert an advantage','Simplify without giving the game back','5 lessons'],
    ],
    Master: [
      ['Candidate moves','Compare plans before calculating','5 lessons'],['The exchange sacrifice','Read the compensation on the board','4 lessons'],['Fortress or breakthrough','Know when the position will not yield','5 lessons'],['Practical preparation','Build a repertoire around your style','6 lessons'],
    ],
  };
  const tabs = [...document.querySelectorAll('.course-levels .level')];
  const list = document.querySelector('.course-list');
  const heading = document.querySelector('.course-layout h2');
  tabs.forEach(tab => { tab.setAttribute('role', 'tab'); tab.tabIndex = 0; tab.setAttribute('aria-selected', tab.classList.contains('active')); });
  const renderTrack = level => {
    tabs.forEach(tab => { const selected = tab.textContent.trim() === level; tab.classList.toggle('active', selected); tab.setAttribute('aria-selected', selected); });
    heading.textContent = `${level} courses`;
    document.querySelector('.course-layout .section-head .subtle').textContent = `${tracks[level].length} of 23 courses`;
    list.replaceChildren(...tracks[level].map(([title, detail, status], index) => {
      const row = document.createElement('a'); row.className = 'course-item'; row.href = 'lesson.html';
      const number = document.createElement('span'); number.className = 'course-number'; number.textContent = String(index + 1).padStart(2, '0');
      const copy = document.createElement('span'); const name = document.createElement('strong'); name.textContent = title; const note = document.createElement('p'); note.textContent = detail; copy.append(name, note);
      const trailing = status === 'Next up' ? document.createElement('span') : document.createElement('small');
      if (status === 'Next up') { trailing.className = 'tag gold'; trailing.textContent = status; } else trailing.textContent = status;
      row.append(number, copy, trailing); return row;
    }));
    document.querySelector('.course-aside h2').textContent = level === 'Beginner' ? 'A steady start.' : 'Keep climbing.';
    document.querySelector('.course-aside .subtle').textContent = `${level} level · choose a course for your next study session.`;
    announce(`${level} syllabus selected.`);
  };
  tabs.forEach(tab => { const choose = () => renderTrack(tab.textContent.trim()); tab.addEventListener('click', event => { event.preventDefault(); choose(); }); tab.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(); } }); });
}

// Lesson: the four learning steps and video controls are usable in the prototype.
if (/lesson\.html$/.test(location.pathname)) {
  const steps = [...document.querySelectorAll('.lesson-step')];
  steps.forEach((step, index) => { step.tabIndex = 0; step.setAttribute('role', 'button'); step.setAttribute('aria-pressed', step.classList.contains('active')); step.addEventListener('click', () => chooseStage(index)); step.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseStage(index); } }); });
  let completedPractice = false;
  let practiceCount = 0;
  function chooseStage(index) {
    steps.forEach((step, i) => { step.classList.toggle('active', index === i); step.setAttribute('aria-pressed', index === i); });
    if (index === 1) document.querySelector('.lesson-title').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
    if (index === 2) announce('Practice: check who is defending the rook before you move.');
    if (index === 3) {
      if (completedPractice) { renderExam(); announce('Exam ready · five questions.'); }
      else announce('Finish the three practice positions to unlock the exam.');
    }
  }
  function renderExam() {
    if (document.querySelector('.exam-card')) return;
    const exam = document.createElement('section'); exam.className = 'exam-card';
    const title = document.createElement('h3'); title.textContent = 'Quick check · question 1 of 5';
    const prompt = document.createElement('p'); prompt.textContent = 'Before moving, what should you scan for?';
    const choices = document.createElement('div'); choices.className = 'exam-choices';
    ['Pieces without a defender','An early pawn break','The safest square for your king'].forEach((label, index) => {
      const option = document.createElement('button'); option.className = 'exam-option'; option.type = 'button'; option.textContent = label;
      option.addEventListener('click', () => {
        if (index !== 0) { option.classList.add('incorrect'); announce('Not quite. Look for the piece no one is protecting.'); return; }
        exam.classList.add('passed'); exam.replaceChildren();
        const medal = document.createElement('span'); medal.className = 'medal exam-medal'; medal.textContent = '♔';
        const copy = document.createElement('div'); const heading = document.createElement('h3'); heading.textContent = 'Exam passed'; const note = document.createElement('p'); note.textContent = 'You spotted the loose piece. +18 XP'; copy.append(heading, note); exam.append(medal, copy);
        steps[3].classList.add('unlocked'); announce('Exam passed. That habit is yours now.');
      });
      choices.append(option);
    });
    exam.append(title, prompt, choices);
    document.querySelector('.lesson-aside').append(exam);
  }
  const video = document.querySelector('.video-placeholder');
  const videoButton = document.querySelector('.video-play');
  videoButton?.addEventListener('click', () => {
    const playing = video.classList.toggle('playing');
    videoButton.setAttribute('aria-label', playing ? 'Pause lesson video' : 'Play lesson video');
    announce(playing ? 'Lesson playing · 01:24 of 04:00.' : 'Lesson paused.');
  });
  document.querySelector('.feature-foot .btn')?.addEventListener('click', event => {
    chooseStage(2); practiceCount++;
    if (practiceCount >= 3) {
      completedPractice = true;
      event.currentTarget.textContent = 'Practice complete · review answers';
      steps[3].classList.add('unlocked');
      announce('All three positions complete. The exam is ready when you are.');
    } else {
      event.currentTarget.textContent = `Position ${practiceCount} of 3 · try the next`;
      announce(`Practice position ${practiceCount} complete. Two moves, one quick scan.`);
    }
  });
}

// Puzzles: selectable themes, a nudge, a retry, an answer, and a live Rush timer.
if (/puzzles\.html$/.test(location.pathname)) {
  const themeCopy = { 'All puzzles':'Find the move that wins the exchange.', Fork:'Look for one move that attacks two pieces.', Pin:'Find the piece that cannot move without losing more.', Mate:'Search for a forcing check and the king’s escape squares.', Endgame:'Improve your king before pushing a pawn.' };
  const chips = [...document.querySelectorAll('.theme-select .control-chip')];
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(item => item.classList.toggle('selected', item === chip));
    document.querySelector('.page-title p').textContent = themeCopy[chip.textContent.trim()];
    document.querySelector('.puzzle-meta .rating-line').textContent = `${chip.textContent.trim()} · +8 rating`;
    announce(`${chip.textContent.trim()} puzzles selected.`);
  }));
  const hint = document.querySelector('.hint-line');
  const [hintButton, retryButton, answerButton] = document.querySelectorAll('.puzzle-actions .btn');
  hintButton?.addEventListener('click', () => { hint.textContent = 'Hint: the rook on f7 is pinned to the king.'; hint.classList.add('revealed'); announce('A small hint, with the position still yours to solve.'); });
  retryButton?.addEventListener('click', () => { hint.textContent = 'Try again from the starting position.'; hint.classList.remove('revealed'); announce('Puzzle reset. Take another look.'); });
  answerButton?.addEventListener('click', () => { hint.textContent = 'Answer: Nxf7+ wins the exchange. The king has to move first.'; hint.classList.add('revealed'); announce('Answer shown. Follow the forcing move before taking the material.'); });
  const foundButton = document.querySelector('.puzzle-actions .found-it');
  foundButton?.addEventListener('click', () => {
    foundButton.disabled = true;
    foundButton.textContent = 'Solved · +8 rating';
    document.querySelector('.puzzle-side h2').textContent = 'Nice find.';
    hint.textContent = 'Nxf7+ wins the exchange. The forcing check comes first.';
    hint.classList.add('revealed');
    document.querySelector('.puzzle-side').classList.add('solved');
    const rating = document.querySelector('.page-title .tag.gold');
    const icon = rating.querySelector('svg'); rating.replaceChildren(icon, document.createTextNode('Rating 1,128'));
    announce('Puzzle solved. Eight rating points earned.');
  });
  let rushTimer = null;
  let rushSeconds = 180;
  const rushButton = document.querySelector('.rush-row .text-link');
  const rushClock = document.querySelector('.rush-clock');
  rushButton?.addEventListener('click', event => {
    event.preventDefault();
    if (rushTimer) { clearInterval(rushTimer); rushTimer = null; rushButton.textContent = 'Resume run →'; announce('Puzzle Rush paused.'); return; }
    announce(rushSeconds === 180 ? 'Puzzle Rush started. Three minutes on the clock.' : 'Puzzle Rush resumed.');
    rushButton.textContent = 'Pause run';
    rushTimer = setInterval(() => {
      rushSeconds = Math.max(0, rushSeconds - 1);
      rushClock.textContent = `${Math.floor(rushSeconds / 60)}:${String(rushSeconds % 60).padStart(2, '0')}`;
      if (!rushSeconds) { clearInterval(rushTimer); rushTimer = null; rushButton.textContent = 'Start another run'; announce('Time. Your Rush score is ready to review.'); }
    }, 1000);
  });
}

// Settings: controls give immediate feedback and remember their state locally.
if (/settings\.html$/.test(location.pathname)) {
  document.querySelectorAll('.toggle[role="switch"]').forEach(toggle => toggle.addEventListener('click', () => {
    const on = toggle.getAttribute('aria-checked') !== 'true';
    toggle.setAttribute('aria-checked', String(on));
    announce(`${toggle.closest('.setting-row').querySelector('strong').textContent} ${on ? 'on' : 'off'}.`);
  }));
  document.querySelectorAll('.swatch').forEach(swatch => swatch.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach(item => item.classList.toggle('selected', item === swatch));
    announce(`${swatch.getAttribute('aria-label')} board colour selected.`);
  }));
  document.querySelectorAll('.setting-control select:not([data-theme-select])').forEach(select => select.addEventListener('change', () => announce(`${select.value} saved.`)));
  const controls = [...document.querySelectorAll('.setting-control .btn')];
  controls[0]?.addEventListener('click', () => {
    const data = JSON.stringify({ app: 'Chess 67', exportedAt: new Date().toISOString(), sample: true, elo: 1086, xp: 1240 }, null, 2);
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); link.download = 'chess67-progress.json'; link.click(); URL.revokeObjectURL(link.href);
    announce('Progress export downloaded.');
  });
  controls[1]?.addEventListener('click', () => {
    const picker = document.createElement('input'); picker.type = 'file'; picker.accept = '.pgn,.json,text/plain,application/json';
    picker.addEventListener('change', () => { if (picker.files[0]) announce(`${picker.files[0].name} selected for import.`); }); picker.click();
  });
}

// Keep secondary destinations discoverable in a shareable mockup.
document.querySelectorAll('.nav-popover a[href^="#"]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  announce(`${link.textContent.trim()} is ready in the Chess 67 prototype.`);
}));
