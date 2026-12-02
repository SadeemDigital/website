const gamePanel = document.getElementById("game-panel");
const finishPanel = document.getElementById("finish-panel");
const gamesSection = document.getElementById("games");
const questionTitle = document.getElementById("question-title");
const questionVisual = document.getElementById("question-visual");
const questionText = document.getElementById("question-text");
const answersBox = document.getElementById("answers");
const feedback = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const roundLabel = document.getElementById("round-label");

const gameNames = {
  counting: "مغامرة عدّ الأعداد",
  addition: "مملكة الجمع",
  subtraction: "كهف الطرح",
  shapes: "مدينة الأشكال"
};
const shapeData = [
  {name:"دائرة", emoji:"🔵"}, {name:"مربع", emoji:"🟩"},
  {name:"مثلث", emoji:"🔺"}, {name:"مستطيل", emoji:"🟦"}
];

let activeGame = "counting";
let questions = [];
let questionIndex = 0;
let roundCorrect = 0;
let answered = false;
let stats = loadStats();

function loadStats() {
  try {
    return JSON.parse(localStorage.getItem("mathAdventureStats")) ||
      {stars:0, correct:0, played:0};
  } catch {
    return {stars:0, correct:0, played:0};
  }
}
function saveStats() {
  localStorage.setItem("mathAdventureStats", JSON.stringify(stats));
  updateStats();
}
function updateStats() {
  document.getElementById("total-stars").textContent = stats.stars;
  document.getElementById("correct-count").textContent = stats.correct;
  document.getElementById("played-count").textContent = stats.played;
}
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function shuffled(array) {
  return [...array].sort(() => Math.random() - 0.5);
}
function makeChoices(correct, min = 0, max = 20) {
  const values = new Set([correct]);
  while (values.size < 4) values.add(randomInt(min, max));
  return shuffled([...values]);
}
function createQuestion(game) {
  if (game === "counting") {
    const n = randomInt(1, 10);
    const objects = ["🍎", "⭐", "🐠", "🍓", "🦋"];
    const emoji = objects[randomInt(0, objects.length - 1)];
    return {visual: Array(n).fill(emoji).join(" "), text:"كم عدد الأشياء؟", answer:n,
      choices:makeChoices(n, 1, 10), title:"عدّ واختر", mascot:"🐰"};
  }
  if (game === "addition") {
    const a = randomInt(1, 9), b = randomInt(1, 10-a), answer = a+b;
    return {visual:`${a} + ${b} = ؟`, text:"كم يساوي الجمع؟", answer,
      choices:makeChoices(answer, 0, 10), title:"اجمع الأعداد", mascot:"🦊"};
  }
  if (game === "subtraction") {
    const a = randomInt(2, 10), b = randomInt(1, a-1), answer = a-b;
    return {visual:`${a} − ${b} = ؟`, text:"كم بقي؟", answer,
      choices:makeChoices(answer, 0, 10), title:"اطرح واكتشف", mascot:"🐯"};
  }
  const shape = shapeData[randomInt(0, shapeData.length - 1)];
  return {visual:shape.emoji, text:"ما اسم هذا الشكل؟", answer:shape.name,
    choices:shuffled([shape.name, ...shapeData.filter(s=>s.name!==shape.name).slice(0,3).map(s=>s.name)]),
    title:"تعرّف على الأشكال", mascot:"🐼"};
}
function startGame(game) {
  activeGame = game;
  questionIndex = 0;
  roundCorrect = 0;
  questions = Array.from({length:5}, () => createQuestion(game));
  finishPanel.classList.add("hidden");
  gamesSection.classList.add("hidden");
  document.querySelector(".progress-section").classList.add("hidden");
  document.querySelector(".hero").classList.add("hidden");
  gamePanel.classList.remove("hidden");
  renderQuestion();
  gamePanel.scrollIntoView({behavior:"smooth", block:"start"});
}
function renderQuestion() {
  answered = false;
  const q = questions[questionIndex];
  roundLabel.textContent = `السؤال ${questionIndex+1} من ${questions.length}`;
  questionTitle.textContent = q.title;
  questionVisual.textContent = q.visual;
  questionText.textContent = q.text;
  document.getElementById("mascot").textContent = q.mascot;
  feedback.textContent = "";
  feedback.className = "feedback";
  nextBtn.classList.add("hidden");
  answersBox.innerHTML = "";
  q.choices.forEach(choice => {
    const button = document.createElement("button");
    button.className = "answer-btn";
    button.textContent = choice;
    button.addEventListener("click", () => chooseAnswer(button, choice, q.answer));
    answersBox.appendChild(button);
  });
}
function chooseAnswer(button, choice, answer) {
  if (answered) return;
  answered = true;
  const buttons = [...answersBox.querySelectorAll("button")];
  buttons.forEach(b => {
    b.disabled = true;
    if (String(b.textContent) === String(answer)) b.classList.add("correct");
  });
  if (String(choice) === String(answer)) {
    roundCorrect++;
    stats.correct++;
    stats.stars++;
    feedback.textContent = "رائع! إجابة صحيحة ⭐🎉";
    feedback.classList.add("good");
  } else {
    button.classList.add("wrong");
    feedback.textContent = `محاولة جميلة! الإجابة الصحيحة هي: ${answer} 💛`;
    feedback.classList.add("bad");
  }
  saveStats();
  nextBtn.textContent = questionIndex === questions.length - 1 ? "عرض النتيجة 🏆" : "السؤال التالي ⭐";
  nextBtn.classList.remove("hidden");
}
function nextQuestion() {
  if (questionIndex < questions.length - 1) {
    questionIndex++;
    renderQuestion();
  } else {
    finishGame();
  }
}
function finishGame() {
  stats.played++;
  saveStats();
  gamePanel.classList.add("hidden");
  finishPanel.classList.remove("hidden");
  document.getElementById("finish-message").textContent =
    roundCorrect === 5 ? "مذهل! أجبت عن جميع الأسئلة بشكل صحيح!" :
    roundCorrect >= 3 ? "أحسنت! أنت تتقدم خطوة بخطوة، واصل المحاولة!" :
    "بداية رائعة! جرّب مرة أخرى وستصبح أقوى.";
  document.getElementById("finish-score").textContent = `⭐ ${roundCorrect} من 5 إجابات صحيحة`;
  finishPanel.scrollIntoView({behavior:"smooth", block:"center"});
}
function showGames() {
  gamePanel.classList.add("hidden");
  finishPanel.classList.add("hidden");
  gamesSection.classList.remove("hidden");
  document.querySelector(".progress-section").classList.remove("hidden");
  document.querySelector(".hero").classList.remove("hidden");
  gamesSection.scrollIntoView({behavior:"smooth", block:"start"});
}

document.querySelectorAll("[data-game]").forEach(card => {
  card.addEventListener("click", () => startGame(card.dataset.game));
});
nextBtn.addEventListener("click", nextQuestion);
document.getElementById("back-btn").addEventListener("click", showGames);
document.getElementById("choose-game-btn").addEventListener("click", showGames);
document.getElementById("replay-btn").addEventListener("click", () => startGame(activeGame));
updateStats();
