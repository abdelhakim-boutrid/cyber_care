// ===== QUIZ.JS - Logique du quiz interactif =====

let currentQuiz = [];
let currentIndex = 0;
let score = 0;
let correctCount = 0;
let wrongCount = 0;
let answered = false;
let timerInterval = null;
let timeLeft = 0;
let currentModuleId = '';
let currentUser = null;

const TIME_PER_QUESTION = 30; // secondes

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  currentUser = window.CyberCare.requireAuth();
  if (!currentUser) return;

  window.CyberCare.initSidebar('quiz');
  fillUserNav();

  // Récupère le module depuis l'URL (?module=phishing)
  const params = new URLSearchParams(window.location.search);
  const moduleId = params.get('module');

  if (moduleId && window.CyberCare.QUIZ_QUESTIONS[moduleId]) {
    startQuiz(moduleId);
  } else {
    showModuleSelector();
  }
});

function fillUserNav() {
  document.querySelectorAll('[data-user-name]').forEach(el =>
    el.textContent = `${currentUser.prenom} ${currentUser.nom}`
  );
  document.querySelectorAll('[data-user-avatar]').forEach(el =>
    el.textContent = currentUser.avatar
  );
  document.querySelectorAll('[data-user-role]').forEach(el =>
    el.textContent = window.CyberCare.ROLE_LABELS[currentUser.role] || currentUser.role
  );
}

// ===== SÉLECTEUR DE MODULE =====
function showModuleSelector() {
  const container = document.getElementById('quiz-main');
  if (!container) return;

  const modules = window.CyberCare.MODULES;

  container.innerHTML = `
    <div class="quiz-selector">
      <div class="page-header">
        <p class="page-header-label">Évaluation</p>
        <h1>Choisir un Quiz</h1>
        <p>Testez vos connaissances sur chaque module de formation.</p>
      </div>
      <div class="quiz-select-grid">
        ${modules.map(m => `
          <div class="quiz-select-card" onclick="startQuiz('${m.id}')">
            <div class="quiz-select-thumb" style="background:${m.gradient}">
              <span>${m.icon}</span>
            </div>
            <div class="quiz-select-info">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
                <h3 class="quiz-select-title">${m.titre}</h3>
                <span class="badge badge-blue">${window.CyberCare.QUIZ_QUESTIONS[m.id]?.length || 0} questions</span>
              </div>
              <p class="quiz-select-desc">${m.description}</p>
              <div style="display:flex;gap:12px;margin-top:12px">
                <span style="font-size:12px;color:var(--text-3)">⏱ ${TIME_PER_QUESTION}s/question</span>
                <span style="font-size:12px;color:var(--text-3)">🎯 ${m.niveau}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ===== DÉMARRER QUIZ =====
function startQuiz(moduleId) {
  currentModuleId = moduleId;
  const allQuestions = window.CyberCare.QUIZ_QUESTIONS[moduleId];
  if (!allQuestions) return;

  // Mélange et prend max 10 questions
  currentQuiz = shuffle([...allQuestions]).slice(0, Math.min(10, allQuestions.length));
  currentIndex = 0;
  score = 0;
  correctCount = 0;
  wrongCount = 0;
  answered = false;

  const module = window.CyberCare.MODULES.find(m => m.id === moduleId);

  const container = document.getElementById('quiz-main');
  container.innerHTML = `
    <div class="quiz-container fade-up">
      <!-- Header -->
      <div class="quiz-header-info">
        <div style="display:flex;align-items:center;gap:10px">
          <a href="quiz.html" class="btn btn-outline btn-sm">← Retour</a>
          <div>
            <div style="font-size:12px;color:var(--text-3);margin-bottom:2px">${module?.icon || '🧠'} ${module?.titre || moduleId}</div>
            <div class="quiz-counter" id="quiz-counter">Question 1 / ${currentQuiz.length}</div>
          </div>
        </div>
        <div class="quiz-timer" id="quiz-timer">⏱ ${TIME_PER_QUESTION}s</div>
      </div>

      <!-- Progress -->
      <div class="progress-bar" style="margin-bottom:28px">
        <div class="progress-fill" id="quiz-progress" style="width:0%"></div>
      </div>

      <!-- Question Card -->
      <div class="quiz-card" id="quiz-card">
        <div class="quiz-question-num" id="q-num">QUESTION 1</div>
        <div class="quiz-question" id="q-text"></div>
        <div class="quiz-options" id="q-options"></div>
        <div class="quiz-explanation" id="q-explanation"></div>
      </div>

      <!-- Actions -->
      <div class="quiz-actions" id="quiz-actions">
        <button class="btn btn-outline" id="btn-skip" onclick="skipQuestion()">Passer</button>
        <button class="btn btn-primary" id="btn-next" onclick="nextQuestion()" style="display:none">
          Question suivante →
        </button>
      </div>

      <!-- Résultat (caché au début) -->
      <div class="quiz-result" id="quiz-result"></div>
    </div>
  `;

  renderQuestion();
}

// ===== AFFICHER QUESTION =====
function renderQuestion() {
  answered = false;
  const q = currentQuiz[currentIndex];
  const total = currentQuiz.length;

  document.getElementById('quiz-counter').textContent = `Question ${currentIndex + 1} / ${total}`;
  document.getElementById('quiz-progress').style.width = `${(currentIndex / total) * 100}%`;
  document.getElementById('q-num').textContent = `QUESTION ${currentIndex + 1}`;
  document.getElementById('q-text').textContent = q.q;
  document.getElementById('q-explanation').classList.remove('show');
  document.getElementById('q-explanation').textContent = '';
  document.getElementById('btn-next').style.display = 'none';
  document.getElementById('btn-skip').style.display = 'inline-flex';

  const optionsEl = document.getElementById('q-options');
  const letters = ['A', 'B', 'C', 'D'];
  optionsEl.innerHTML = q.options.map((opt, i) => `
    <div class="quiz-option" data-index="${i}" onclick="selectOption(this, ${i})">
      <div class="quiz-option-letter">${letters[i]}</div>
      <span>${opt}</span>
    </div>
  `).join('');

  // Timer
  startTimer();
}

// ===== TIMER =====
function startTimer() {
  clearInterval(timerInterval);
  timeLeft = TIME_PER_QUESTION;
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      if (!answered) timeUp();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const el = document.getElementById('quiz-timer');
  if (!el) return;
  el.textContent = `⏱ ${timeLeft}s`;
  el.className = 'quiz-timer' + (timeLeft <= 8 ? ' danger' : '');
}

function timeUp() {
  answered = true;
  revealAnswer(-1); // -1 = temps écoulé, aucune option sélectionnée
}

// ===== SÉLECTIONNER OPTION =====
function selectOption(el, index) {
  if (answered) return;
  answered = true;
  clearInterval(timerInterval);

  document.querySelectorAll('.quiz-option').forEach(o => o.classList.add('disabled'));
  revealAnswer(index);
}

function revealAnswer(selectedIndex) {
  const q = currentQuiz[currentIndex];
  const options = document.querySelectorAll('.quiz-option');

  options.forEach((opt, i) => {
    opt.classList.add('disabled');
    if (i === q.correct) opt.classList.add('correct');
    if (i === selectedIndex && i !== q.correct) opt.classList.add('wrong');
    if (i === selectedIndex && i === q.correct) {
      // déjà ajouté correct ci-dessus
    }
  });

  const isCorrect = selectedIndex === q.correct;
  if (selectedIndex === -1) {
    wrongCount++;
    window.CyberCare.showToast('⏰ Temps écoulé !', 'error');
  } else if (isCorrect) {
    correctCount++;
    score += 10;
    window.CyberCare.showToast('✅ Bonne réponse !', 'success');
  } else {
    wrongCount++;
    window.CyberCare.showToast('❌ Mauvaise réponse', 'error');
  }

  // Explication
  const expl = document.getElementById('q-explanation');
  expl.textContent = `💡 ${q.expl}`;
  expl.classList.add('show');

  // Bouton suivant
  document.getElementById('btn-skip').style.display = 'none';
  document.getElementById('btn-next').style.display = 'inline-flex';
  const isLast = currentIndex === currentQuiz.length - 1;
  document.getElementById('btn-next').textContent = isLast ? 'Voir les résultats 🎯' : 'Question suivante →';
}

// ===== PASSER =====
function skipQuestion() {
  if (answered) return;
  answered = true;
  clearInterval(timerInterval);
  wrongCount++;
  revealAnswer(-1);
}

// ===== QUESTION SUIVANTE =====
function nextQuestion() {
  currentIndex++;
  if (currentIndex >= currentQuiz.length) {
    showResult();
  } else {
    // Animation
    const card = document.getElementById('quiz-card');
    card.style.opacity = '0';
    card.style.transform = 'translateY(8px)';
    setTimeout(() => {
      renderQuestion();
      card.style.transition = 'all 0.3s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 200);
  }
}

// ===== RÉSULTAT =====
function showResult() {
  clearInterval(timerInterval);

  const total = currentQuiz.length;
  const percentage = Math.round((correctCount / total) * 100);
  const skipped = total - correctCount - wrongCount;

  let emoji, mention, color;
  if (percentage >= 80) { emoji = '🏆'; mention = 'Excellent ! Maîtrise confirmée'; color = '#22C55E'; }
  else if (percentage >= 60) { emoji = '👍'; mention = 'Bien ! Quelques points à revoir'; color = '#F59E0B'; }
  else { emoji = '📚'; mention = 'À retravailler — consultez le cours'; color = '#EF4444'; }

  // Sauvegarde du score
  saveScore(percentage);

  // Mise à jour progression
  const progVal = window.CyberCare.updateProgress(currentUser.id, currentModuleId, Math.max(
    (currentUser.progression[currentModuleId] || 0),
    percentage
  ));

  document.getElementById('quiz-card').style.display = 'none';
  document.getElementById('quiz-actions').style.display = 'none';
  document.getElementById('quiz-header-info') && (document.getElementById('quiz-header-info').style.display = 'none');

  const result = document.getElementById('quiz-result');
  result.classList.add('show');
  result.innerHTML = `
    <div class="quiz-result-emoji">${emoji}</div>
    <div class="quiz-result-score" style="background:linear-gradient(90deg,${color},var(--teal));-webkit-background-clip:text;-webkit-text-fill-color:transparent">
      ${percentage}%
    </div>
    <div class="quiz-result-label">${mention}</div>

    <div class="quiz-result-breakdown">
      <div class="breakdown-item">
        <div class="breakdown-n" style="color:var(--green)">${correctCount}</div>
        <div class="breakdown-l">✅ Correctes</div>
      </div>
      <div class="breakdown-item">
        <div class="breakdown-n" style="color:var(--red)">${wrongCount}</div>
        <div class="breakdown-l">❌ Incorrectes</div>
      </div>
      <div class="breakdown-item">
        <div class="breakdown-n" style="color:var(--text-3)">${total}</div>
        <div class="breakdown-l">📋 Total</div>
      </div>
    </div>

    ${percentage >= 70 ? `
      <div class="alert alert-success show" style="margin-bottom:24px;justify-content:center">
        🎖️ Félicitations ! Vous avez obtenu la certification du module.
      </div>
    ` : ''}

    <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
      <button class="btn btn-outline" onclick="startQuiz('${currentModuleId}')">🔄 Recommencer</button>
      <a href="modules.html" class="btn btn-primary">📚 Retour aux modules</a>
      <a href="dashboard.html" class="btn btn-teal">🏠 Tableau de bord</a>
    </div>
  `;
}

function saveScore(percentage) {
  const users = window.CyberCare.getUsers();
  const idx = users.findIndex(u => u.id === currentUser.id);
  if (idx === -1) return;

  const scoreEntry = {
    module: currentModuleId,
    score: percentage,
    date: new Date().toISOString().split('T')[0],
    correct: correctCount,
    total: currentQuiz.length,
  };

  users[idx].quizScores = users[idx].quizScores || [];
  users[idx].quizScores.push(scoreEntry);

  // Certification si >= 70%
  if (percentage >= 70) {
    users[idx].certifications = users[idx].certifications || [];
    const certKey = `${currentModuleId}_basic`;
    if (!users[idx].certifications.includes(certKey)) {
      users[idx].certifications.push(certKey);
    }
  }

  // Mise à jour progression
  users[idx].progression[currentModuleId] = Math.max(
    users[idx].progression[currentModuleId] || 0,
    percentage
  );

  window.CyberCare.saveUsers(users);
  window.CyberCare.updateSessionUser(users[idx]);
  currentUser = users[idx];
}

// ===== UTILS =====
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Expose functions globalement
window.startQuiz = startQuiz;
window.selectOption = selectOption;
window.nextQuestion = nextQuestion;
window.skipQuestion = skipQuestion;
