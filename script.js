const cells = document.querySelectorAll('.cell');
const statusText = document.querySelector('#status');
const restartButton = document.querySelector('#restart');
const changeModeButton = document.querySelector('#change-mode');
const gameAction = document.querySelector('#game-action');
const playButton = document.querySelector('#play');
const modeOptions = document.querySelector('#mode-options');
const playerModeButton = document.querySelector('#player-mode');
const computerModeButton = document.querySelector('#computer-mode');
const papanElement = document.querySelector('.papan');

const winningCombinations = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let papan = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameIsActive = false;
let gameMode = '';
let computerTurnTimeout;

function hasWon(position, player) {
  return winningCombinations.some((combination) =>
    combination.every((index) => position[index] === player)
  );
}

function finishTurn(player) {
  if (hasWon(papan, player)) {
    statusText.textContent = gameMode === 'computer' && player === 'O'
      ? 'Komputer menang!'
      : `Pemain ${player} menang!`;
    gameIsActive = false;
  } else if (papan.every((value) => value !== '')) {
    statusText.textContent = 'Permainan seri!';
    gameIsActive = false;
  } else {
    return false;
  }

  cells.forEach((cell) => {
    cell.disabled = true;
  });
  return true;
}

function placeMove(index) {
  const player = currentPlayer;
  papan[index] = player;
  cells[index].textContent = player;
  cells[index].disabled = true;

  if (!finishTurn(player)) {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    if (gameMode === 'computer' && currentPlayer === 'O') {
      statusText.textContent = 'Giliran Komputer...';
      computerTurnTimeout = setTimeout(playComputerTurn, 350);
    } else {
      statusText.textContent = `Giliran Pemain ${currentPlayer}`;
    }
  }
}

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.index);
  if (!gameIsActive || papan[index] !== '' ||
      (gameMode === 'computer' && currentPlayer === 'O')) {
    return;
  }
  placeMove(index);
}

function minimax(position, player, depth) {
  if (hasWon(position, 'O')) {
    return 10 - depth;
  }
  if (hasWon(position, 'X')) {
    return depth - 10;
  }
  if (position.every((value) => value !== '')) {
    return 0;
  }

  const isMaximizing = player === 'O';
  let bestScore = isMaximizing ? -Infinity : Infinity;
  position.forEach((value, index) => {
    if (value !== '') {
      return;
    }
    position[index] = player;
    const score = minimax(position, player === 'O' ? 'X' : 'O', depth + 1);
    position[index] = '';
    bestScore = isMaximizing
      ? Math.max(score, bestScore)
      : Math.min(score, bestScore);
  });
  return bestScore;
}

function findBestMove() {
  let bestScore = -Infinity;
  let bestMove = -1;
  papan.forEach((value, index) => {
    if (value !== '') {
      return;
    }
    papan[index] = 'O';
    const score = minimax(papan, 'X', 0);
    papan[index] = '';
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  });
  return bestMove;
}

function playComputerTurn() {
  if (!gameIsActive || gameMode !== 'computer' || currentPlayer !== 'O') {
    return;
  }
  const move = findBestMove();
  if (move !== -1) {
    placeMove(move);
  }
}

function startGame(mode) {
  gameMode = mode;
  modeOptions.hidden = true;
  playButton.hidden = true;
  papanElement.hidden = false;
  gameAction.hidden = false;
  restartGame();
}

function restartGame() {
  clearTimeout(computerTurnTimeout);
  papan = ['', '', '', '', '', '', '', '', ''];
  currentPlayer = 'X';
  gameIsActive = true;
  statusText.textContent = 'Giliran Pemain X';

  cells.forEach((cell) => {
    cell.textContent = '';
    cell.disabled = false;
  });
}

cells.forEach((cell, index) => {
  cell.dataset.index = index;
  cell.addEventListener('click', handleCellClick);
});

restartButton.addEventListener('click', restartGame);
changeModeButton.addEventListener('click', () => {
  clearTimeout(computerTurnTimeout);
  gameIsActive = false;
  gameMode = '';
  papanElement.hidden = true;
  gameAction.hidden = true;
  playButton.hidden = true;
  modeOptions.hidden = false;
  statusText.textContent = 'Pilih Mode Permainan.';
});
playButton.addEventListener('click', () => {
  playButton.hidden = true;
  modeOptions.hidden = false;
  statusText.textContent = 'Pilih Mode Permainan.';
});
playerModeButton.addEventListener('click', () => startGame('players'));
computerModeButton.addEventListener('click', () => startGame('computer'));
