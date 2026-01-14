const playArea = document.getElementById("playArea");
const circle = document.getElementById("circle");
const scoreDisplay = document.getElementById("scoreDisplay");
const startOverlay = document.getElementById("startOverlay");


const gameOverModal = document.getElementById("gameOverModal");
const leaderboardModal = document.getElementById("leaderboardModal");


const leaderboardBtn = document.getElementById("leaderboardBtn");
const closeLeaderboardBtn = document.getElementById("closeLeaderboard");
const leaderboardList = document.getElementById("leaderboardList");


const saveScoreBtn = document.getElementById("saveScore");
const tryAgainBtn = document.getElementById("tryAgain");


const playerNameInput = document.getElementById("playerName");
const finalScoreText = document.getElementById("finalScore");


let score = 0;
let radius = 50;
let shrinkingInterval = null;
let gameActive = false;


/* ---------- Utility ---------- */


function randomPosition(size) {
  const maxX = playArea.clientWidth - size;
  const maxY = playArea.clientHeight - size;
  return {
    x: Math.random() * maxX,
    y: Math.random() * maxY
  };
}


/* ---------- Game Logic ---------- */


function spawnCircle() {
  radius = 50;
  const pos = randomPosition(radius * 2);


  circle.style.width = circle.style.height = radius * 2 + "px";
  circle.style.left = pos.x + "px";
  circle.style.top = pos.y + "px";
  circle.style.display = "block";


  shrinkingInterval = setInterval(() => {
    radius -= 1;
    if (radius <= 0) {
      endGame();
    }
    circle.style.width = circle.style.height = radius * 2 + "px";
  }, 30);
}


function hideCircle() {
  clearInterval(shrinkingInterval);
  circle.style.display = "none";
  setTimeout(spawnCircle, 500 + Math.random() * 1000);
}


function startGame() {
  score = 0;
  gameActive = true;
  scoreDisplay.textContent = "Score: 0";
  startOverlay.style.display = "none";
  spawnCircle();
}


function endGame() {
  gameActive = false;
  clearInterval(shrinkingInterval);
  circle.style.display = "none";


  finalScoreText.textContent = `Final Score: ${score}`;
  gameOverModal.classList.remove("hidden");
}


/* ---------- Click Handling ---------- */


circle.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!gameActive) return;


  score++;
  scoreDisplay.textContent = `Score: ${score}`;
  hideCircle();
});


playArea.addEventListener("click", () => {
  if (!gameActive) {
    startGame();
  } else if (circle.style.display === "block") {
    score--;
    scoreDisplay.textContent = `Score: ${score}`;
  }
});


/* ---------- Game Over Buttons ---------- */


tryAgainBtn.addEventListener("click", () => {
  gameOverModal.classList.add("hidden");
  startOverlay.style.display = "flex";
});


saveScoreBtn.addEventListener("click", async () => {
  const name = playerNameInput.value.trim();
  if (!name) {
    alert("Please enter a name");
    return;
  }


  await fetch("/score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, score })
  });


  playerNameInput.value = "";
  alert("Score saved!");
});


/* ---------- Leaderboard ---------- */


leaderboardBtn.addEventListener("click", async () => {
  leaderboardModal.classList.remove("hidden");
  leaderboardList.innerHTML = "";


  const res = await fetch("/leaderboard");
  const data = await res.json();


  data.forEach(([name, score], index) => {
    const li = document.createElement("li");
    li.textContent = `${index + 1}. ${name} — ${score}`;
    leaderboardList.appendChild(li);
  });
});


closeLeaderboardBtn.addEventListener("click", () => {
  leaderboardModal.classList.add("hidden");
});
