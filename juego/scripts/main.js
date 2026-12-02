/**
 * Controlador de interfaz, eventos y persistencia del juego 2048.
 */
(function initGame2048UI() {
  'use strict';

  const BEST_SCORE_STORAGE_KEY = 'juego_2048_best_score';
  const SWIPE_THRESHOLD = 24;

  const KEY_TO_DIRECTION = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
  };

  const logic = window.Game2048Logic;
  if (!logic) {
    return;
  }

  const boardElement = document.getElementById('game-board');
  const scoreElement = document.getElementById('score-value');
  const bestScoreElement = document.getElementById('best-score-value');
  const statusTextElement = document.getElementById('status-text');
  const newGameBtn = document.getElementById('new-game-btn');
  const overlayElement = document.getElementById('game-overlay');
  const overlayTitleElement = document.getElementById('overlay-title');
  const overlayMessageElement = document.getElementById('overlay-message');
  const continueBtn = document.getElementById('continue-btn');
  const overlayRestartBtn = document.getElementById('overlay-restart-btn');
  const padButtons = document.querySelectorAll('[data-direction]');

  let gameState = logic.createInitialState();
  let bestScore = readBestScore();
  let touchStartX = 0;
  let touchStartY = 0;

  /**
   * Lee la mejor puntuación guardada en localStorage de forma segura.
   * @returns {number}
   */
  function readBestScore() {
    try {
      const saved = Number(window.localStorage.getItem(BEST_SCORE_STORAGE_KEY));
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Guarda la mejor puntuación en localStorage de forma segura.
   * @param {number} value
   */
  function saveBestScore(value) {
    try {
      window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(value));
    } catch {
      // Ignora restricciones de almacenamiento local en contextos privados o file://
    }
  }

  /**
   * Determina si una coordenada coincide con la lista indicada.
   */
  function matchesCoord(cells, row, col) {
    return cells.some((cell) => cell && cell.row === row && cell.col === col);
  }

  /**
   * Renderiza el tablero 4x4, marcadores y estado del overlay.
   */
  function render() {
    const fragment = document.createDocumentFragment();

    for (let row = 0; row < logic.BOARD_SIZE; row += 1) {
      for (let col = 0; col < logic.BOARD_SIZE; col += 1) {
        const value = gameState.board[row][col];
        const cell = document.createElement('div');
        cell.className = 'tile';
        cell.setAttribute('role', 'gridcell');

        if (value > 0) {
          cell.textContent = String(value);
          cell.dataset.value = value > 2048 ? 'super' : String(value);
          cell.setAttribute('aria-label', `Ficha ${value}`);

          if (value >= 100 && value < 1000) {
            cell.classList.add('tile--3digits');
          } else if (value >= 1000) {
            cell.classList.add('tile--4digits');
          }

          if (matchesCoord([gameState.spawnedCell], row, col)) {
            cell.classList.add('tile--new');
          }
          if (matchesCoord(gameState.mergedCells, row, col)) {
            cell.classList.add('tile--merged');
          }
        } else {
          cell.setAttribute('aria-label', 'Celda vacía');
        }

        fragment.appendChild(cell);
      }
    }

    boardElement.replaceChildren(fragment);
    scoreElement.textContent = String(gameState.score);
    bestScoreElement.textContent = String(bestScore);

    renderOverlay();
  }

  /**
   * Muestra u oculta el overlay de victoria o fin de juego.
   */
  function renderOverlay() {
    if (gameState.hasWon && !gameState.keepPlaying) {
      overlayTitleElement.textContent = '¡Ganaste!';
      overlayMessageElement.textContent = `Llegaste a 2048 con ${gameState.score} puntos.`;
      continueBtn.hidden = false;
      overlayElement.hidden = false;
      return;
    }

    if (gameState.isGameOver) {
      overlayTitleElement.textContent = 'Fin del juego';
      overlayMessageElement.textContent = `Puntuación final: ${gameState.score} puntos.`;
      continueBtn.hidden = true;
      overlayElement.hidden = false;
      return;
    }

    overlayElement.hidden = true;
  }

  /**
   * Ejecuta un movimiento en la dirección solicitada y actualiza el estado.
   * @param {'left'|'right'|'up'|'down'} direction
   */
  function handleMove(direction) {
    const showingWinOverlay = gameState.hasWon && !gameState.keepPlaying;
    if (gameState.isGameOver || showingWinOverlay) {
      return;
    }

    const moveResult = logic.moveBoard(gameState.board, direction);
    if (!moveResult.moved) {
      return;
    }

    const spawned = logic.addRandomTile(moveResult.board);
    const nextScore = gameState.score + moveResult.points;
    const reachedWin =
      gameState.hasWon || logic.hasReachedTarget(spawned.board, logic.WIN_VALUE);
    const gameOver = !logic.hasAvailableMoves(spawned.board);

    gameState = {
      board: spawned.board,
      score: nextScore,
      hasWon: reachedWin,
      keepPlaying: gameState.keepPlaying,
      isGameOver: gameOver,
      spawnedCell: spawned.spawnedCell,
      mergedCells: moveResult.mergedCells,
    };

    if (nextScore > bestScore) {
      bestScore = nextScore;
      saveBestScore(bestScore);
    }

    if (moveResult.points > 0) {
      statusTextElement.textContent = `+${moveResult.points} puntos (Total: ${nextScore})`;
    } else {
      statusTextElement.textContent = `Puntuación actual: ${nextScore}`;
    }

    render();
  }

  /**
   * Reinicia la partida por completo.
   */
  function startNewGame() {
    gameState = logic.createInitialState();
    statusTextElement.textContent = 'Nueva partida iniciada. ¡Buena suerte!';
    render();
  }

  /**
   * Permite continuar jugando después de alcanzar 2048.
   */
  function continuePlaying() {
    gameState = {
      ...gameState,
      keepPlaying: true,
    };
    statusTextElement.textContent = 'Modo infinito activo. ¡Supera tu récord!';
    render();
  }

  function handleKeyDown(event) {
    const direction = KEY_TO_DIRECTION[event.code] || KEY_TO_DIRECTION[event.key];
    if (!direction) {
      return;
    }
    event.preventDefault();
    handleMove(direction);
  }

  function handleTouchStart(event) {
    if (event.touches.length !== 1) return;
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }

  function handleTouchEnd(event) {
    if (event.changedTouches.length !== 1) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    const deltaY = event.changedTouches[0].clientY - touchStartY;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD && Math.abs(deltaY) < SWIPE_THRESHOLD) {
      return;
    }

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      handleMove(deltaX > 0 ? 'right' : 'left');
    } else {
      handleMove(deltaY > 0 ? 'down' : 'up');
    }
  }

  document.addEventListener('keydown', handleKeyDown);
  boardElement.addEventListener('touchstart', handleTouchStart, { passive: true });
  boardElement.addEventListener('touchend', handleTouchEnd, { passive: true });
  newGameBtn.addEventListener('click', startNewGame);
  overlayRestartBtn.addEventListener('click', startNewGame);
  continueBtn.addEventListener('click', continuePlaying);

  padButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const direction = button.getAttribute('data-direction');
      if (direction) {
        handleMove(direction);
      }
    });
  });

  render();
})();
