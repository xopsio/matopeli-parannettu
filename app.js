document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector(".grid");
  const width = 10;
  for (let i = 0; i < width * width; i++) {
    const div = document.createElement("div");
    grid.appendChild(div);
  }
  const squares = document.querySelectorAll(".grid div");
  const scoreDisplay = document.querySelector(".score span");
  const startBtn = document.querySelector(".start");
  const pauseBtn = document.querySelector(".pause");
  const highScoreDisplay = document.querySelector(".high-score span");
  const levelDisplay = document.getElementById("level");

  let appleIndex = 0;
  let goldenAppleIndex = -1;
  let poisonAppleIndex = -1;
  let currentSnake = [2, 1, 0];
  let direction = 1;
  let score = 0;
  let speed = 0.9;
  let intervalTime = 0;
  let interval = 0;
  let isPaused = false;
  let highScore = localStorage.getItem("snakeHighScore") || 0;
  let level = 1;
  let obstacles = [];

  highScoreDisplay.textContent = highScore;

  function startGame() {
    currentSnake.forEach((index) => squares[index].classList.remove("snake", "snake-head"));
    squares[appleIndex].classList.remove("apple");
    if (goldenAppleIndex >= 0) squares[goldenAppleIndex].classList.remove("golden-apple");
    if (poisonAppleIndex >= 0) squares[poisonAppleIndex].classList.remove("poison-apple");
    clearObstacles();
    clearInterval(interval);
    score = 0;
    level = 1;
    obstacles = [];
    scoreDisplay.innerText = score;
    levelDisplay.textContent = level;
    randomApple();
    direction = 1;
    intervalTime = 1000;
    currentSnake = [2, 1, 0];
    currentSnake.forEach((index) => squares[index].classList.add("snake"));
    squares[currentSnake[0]].classList.add("snake-head");
    interval = setInterval(moveOutcomes, intervalTime);
  }

  function clearObstacles() {
    obstacles.forEach(index => squares[index].classList.remove("obstacle"));
    obstacles = [];
  }

  function generateObstacles() {
    const obstacleCount = Math.min(level * 2, 15);
    let placed = 0;
    while (placed < obstacleCount) {
      const index = Math.floor(Math.random() * squares.length);
      if (!squares[index].classList.contains("snake") &&
          !squares[index].classList.contains("apple") &&
          !squares[index].classList.contains("golden-apple") &&
          !squares[index].classList.contains("poison-apple") &&
          !obstacles.includes(index) &&
          index !== currentSnake[0]) {
        obstacles.push(index);
        squares[index].classList.add("obstacle");
        placed++;
      }
    }
  }

  function moveOutcomes() {
    const head = currentSnake[0];
    const newHead = head + direction;

    if (
      (head + width >= width * width && direction === width) ||
      (head % width === width - 1 && direction === 1) ||
      (head % width === 0 && direction === -1) ||
      (head - width < 0 && direction === -width) ||
      squares[newHead].classList.contains("snake") ||
      squares[newHead].classList.contains("obstacle")
    ) {
      clearInterval(interval);
      if (score > highScore) {
        highScore = score;
        highScoreDisplay.textContent = highScore;
        localStorage.setItem("snakeHighScore", highScore);
      }
      return alert("Peli ohi! Pisteesi: " + score);
    }

    const tail = currentSnake.pop();
    squares[tail].classList.remove("snake");
    squares[head].classList.remove("snake-head");
    currentSnake.unshift(newHead);
    squares[newHead].classList.add("snake", "snake-head");

    // Check for apple
    if (squares[newHead].classList.contains("apple")) {
      squares[newHead].classList.remove("apple");
      squares[tail].classList.add("snake");
      currentSnake.push(tail);
      score++;
      scoreDisplay.textContent = score;
      checkLevelUp();
      randomApple();
      clearInterval(interval);
      intervalTime = intervalTime * speed;
      interval = setInterval(moveOutcomes, intervalTime);
    }

    // Check for golden apple
    if (squares[newHead].classList.contains("golden-apple")) {
      squares[newHead].classList.remove("golden-apple");
      squares[tail].classList.add("snake");
      currentSnake.push(tail);
      score += 3;
      scoreDisplay.textContent = score;
      goldenAppleIndex = -1;
      checkLevelUp();
    }

    // Check for poison apple
    if (squares[newHead].classList.contains("poison-apple")) {
      squares[newHead].classList.remove("poison-apple");
      score = Math.max(0, score - 1);
      scoreDisplay.textContent = score;
      poisonAppleIndex = -1;
      // Slow down temporarily
      clearInterval(interval);
      intervalTime = Math.min(intervalTime * 1.2, 1000);
      interval = setInterval(moveOutcomes, intervalTime);
    }
  }

  function checkLevelUp() {
    const newLevel = Math.floor(score / 5) + 1;
    if (newLevel > level) {
      level = newLevel;
      levelDisplay.textContent = level;
      generateObstacles();
    }
  }

  function randomApple() {
    do {
      appleIndex = Math.floor(Math.random() * squares.length);
    } while (squares[appleIndex].classList.contains("snake") ||
             squares[appleIndex].classList.contains("obstacle") ||
             obstacles.includes(appleIndex));
    squares[appleIndex].classList.add("apple");

    // Chance for golden apple (20%)
    if (Math.random() < 0.2) {
      do {
        goldenAppleIndex = Math.floor(Math.random() * squares.length);
      } while (squares[goldenAppleIndex].classList.contains("snake") ||
               squares[goldenAppleIndex].classList.contains("apple") ||
               squares[goldenAppleIndex].classList.contains("obstacle") ||
               obstacles.includes(goldenAppleIndex));
      squares[goldenAppleIndex].classList.add("golden-apple");
    }

    // Chance for poison apple (15%)
    if (Math.random() < 0.15) {
      do {
        poisonAppleIndex = Math.floor(Math.random() * squares.length);
      } while (squares[poisonAppleIndex].classList.contains("snake") ||
               squares[poisonAppleIndex].classList.contains("apple") ||
               squares[poisonAppleIndex].classList.contains("golden-apple") ||
               squares[poisonAppleIndex].classList.contains("obstacle") ||
               obstacles.includes(poisonAppleIndex));
      squares[poisonAppleIndex].classList.add("poison-apple");
    }
  }

  function control(e) {
    // Arrow keys and WASD
    if ((e.key === "ArrowRight" || e.key === "d" || e.key === "D") && direction !== -1) {
      direction = 1;
    } else if ((e.key === "ArrowUp" || e.key === "w" || e.key === "W") && direction !== width) {
      direction = -width;
    } else if ((e.key === "ArrowLeft" || e.key === "a" || e.key === "A") && direction !== 1) {
      direction = -1;
    } else if ((e.key === "ArrowDown" || e.key === "s" || e.key === "S") && direction !== -width) {
      direction = +width;
    }
  }

  function togglePause() {
    if (isPaused) {
      interval = setInterval(moveOutcomes, intervalTime);
      isPaused = false;
      pauseBtn.textContent = "Tauko";
    } else {
      clearInterval(interval);
      isPaused = true;
      pauseBtn.textContent = "Jatka";
    }
  }

  document.addEventListener("keyup", control);
  startBtn.addEventListener("click", startGame);
  pauseBtn.addEventListener("click", togglePause);
});
