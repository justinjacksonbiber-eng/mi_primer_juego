/**
 * Lógica pura del juego 2048.
 * Expuesta en window.Game2048Logic para funcionar tanto vía file:// como por HTTP.
 */
(function initGame2048Logic(globalScope) {
  'use strict';

  const BOARD_SIZE = 4;
  const WIN_VALUE = 2048;

  /**
   * Crea una matriz 4x4 inicializada con ceros.
   * @returns {number[][]}
   */
  function createEmptyBoard() {
    return Array.from({ length: BOARD_SIZE }, () =>
      Array.from({ length: BOARD_SIZE }, () => 0),
    );
  }

  /**
   * Devuelve una copia profunda del tablero.
   * @param {number[][]} board
   * @returns {number[][]}
   */
  function cloneBoard(board) {
    return board.map((row) => row.slice());
  }

  /**
   * Obtiene todas las coordenadas vacías del tablero.
   * @param {number[][]} board
   * @returns {{ row: number, col: number }[]}
   */
  function getEmptyCells(board) {
    const empty = [];
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        if (board[row][col] === 0) {
          empty.push({ row, col });
        }
      }
    }
    return empty;
  }

  /**
   * Inserta una ficha aleatoria (90% valor 2, 10% valor 4) en una celda libre.
   * @param {number[][]} board
   * @returns {{ board: number[][], spawnedCell: { row: number, col: number } | null }}
   */
  function addRandomTile(board) {
    const emptyCells = getEmptyCells(board);
    if (emptyCells.length === 0) {
      return { board: cloneBoard(board), spawnedCell: null };
    }

    const nextBoard = cloneBoard(board);
    const chosen = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    nextBoard[chosen.row][chosen.col] = Math.random() < 0.9 ? 2 : 4;

    return { board: nextBoard, spawnedCell: chosen };
  }

  /**
   * Desliza y fusiona una fila de longitud 4 hacia el índice 0 (izquierda).
   * @param {number[]} line
   * @returns {{ line: number[], points: number, mergedIndices: number[] }}
   */
  function slideAndMergeLine(line) {
    const compact = line.filter((value) => value !== 0);
    const result = [];
    const mergedIndices = [];
    let points = 0;

    for (let index = 0; index < compact.length; index += 1) {
      const current = compact[index];
      const next = compact[index + 1];

      if (current === next) {
        const mergedValue = current * 2;
        mergedIndices.push(result.length);
        result.push(mergedValue);
        points += mergedValue;
        index += 1;
      } else {
        result.push(current);
      }
    }

    while (result.length < BOARD_SIZE) {
      result.push(0);
    }

    return { line: result, points, mergedIndices };
  }

  /**
   * Extrae una línea (fila o columna) en el sentido del movimiento.
   * @param {number[][]} board
   * @param {'left'|'right'|'up'|'down'} direction
   * @param {number} index
   * @returns {number[]}
   */
  function extractLine(board, direction, index) {
    const line = [];
    for (let step = 0; step < BOARD_SIZE; step += 1) {
      if (direction === 'left') line.push(board[index][step]);
      else if (direction === 'right') line.push(board[index][BOARD_SIZE - 1 - step]);
      else if (direction === 'up') line.push(board[step][index]);
      else line.push(board[BOARD_SIZE - 1 - step][index]);
    }
    return line;
  }

  /**
   * Mapea un índice de línea al par { row, col } del tablero según la dirección.
   * @param {'left'|'right'|'up'|'down'} direction
   * @param {number} lineIndex
   * @param {number} step
   * @returns {{ row: number, col: number }}
   */
  function mapLineCoord(direction, lineIndex, step) {
    if (direction === 'left') return { row: lineIndex, col: step };
    if (direction === 'right') return { row: lineIndex, col: BOARD_SIZE - 1 - step };
    if (direction === 'up') return { row: step, col: lineIndex };
    return { row: BOARD_SIZE - 1 - step, col: lineIndex };
  }

  /**
   * Aplica un movimiento completo en la dirección indicada.
   * @param {number[][]} board
   * @param {'left'|'right'|'up'|'down'} direction
   * @returns {{ board: number[][], moved: boolean, points: number, mergedCells: { row: number, col: number }[] }}
   */
  function moveBoard(board, direction) {
    const nextBoard = createEmptyBoard();
    const mergedCells = [];
    let totalPoints = 0;
    let moved = false;

    for (let lineIndex = 0; lineIndex < BOARD_SIZE; lineIndex += 1) {
      const originalLine = extractLine(board, direction, lineIndex);
      const { line: mergedLine, points, mergedIndices } = slideAndMergeLine(originalLine);
      totalPoints += points;

      for (let step = 0; step < BOARD_SIZE; step += 1) {
        if (originalLine[step] !== mergedLine[step]) {
          moved = true;
        }
        const { row, col } = mapLineCoord(direction, lineIndex, step);
        nextBoard[row][col] = mergedLine[step];
      }

      for (const mergedStep of mergedIndices) {
        mergedCells.push(mapLineCoord(direction, lineIndex, mergedStep));
      }
    }

    return { board: nextBoard, moved, points: totalPoints, mergedCells };
  }

  /**
   * Verifica si existe al menos un movimiento legal disponible.
   * @param {number[][]} board
   * @returns {boolean}
   */
  function hasAvailableMoves(board) {
    if (getEmptyCells(board).length > 0) {
      return true;
    }

    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        const value = board[row][col];
        if (row + 1 < BOARD_SIZE && board[row + 1][col] === value) return true;
        if (col + 1 < BOARD_SIZE && board[row][col + 1] === value) return true;
      }
    }

    return false;
  }

  /**
   * Verifica si alguna ficha alcanzó el valor objetivo.
   * @param {number[][]} board
   * @param {number} [target=2048]
   * @returns {boolean}
   */
  function hasReachedTarget(board, target = WIN_VALUE) {
    return board.some((row) => row.some((value) => value >= target));
  }

  /**
   * Genera el estado inicial de una partida nueva con 2 fichas.
   */
  function createInitialState() {
    const first = addRandomTile(createEmptyBoard());
    const second = addRandomTile(first.board);

    return {
      board: second.board,
      score: 0,
      hasWon: false,
      keepPlaying: false,
      isGameOver: false,
      spawnedCell: second.spawnedCell,
      mergedCells: [],
    };
  }

  globalScope.Game2048Logic = {
    BOARD_SIZE,
    WIN_VALUE,
    createInitialState,
    moveBoard,
    addRandomTile,
    hasAvailableMoves,
    hasReachedTarget,
  };
})(window);
