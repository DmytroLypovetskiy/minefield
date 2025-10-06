const fieldX = 7;
const fieldY = 7;
// Make board available to module-level functions (like revealCell)
let board = [];
let gameOver = false;

const coordsToCheck = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [1, 0],
  [1, -1],
  [0, -1],
];

const minesRevealed = [];

/**
 * Generates a random number between start and end (inclusive)
 * @param {number} start - The minimum number in the range
 * @param {number} end - The maximum number in the range
 * @returns {number} A random integer between start and end 
 */
const randomNum = (start, end) => {
  return Math.floor(Math.random() * (end - start + 1)) + start;
};

/** Creates a 2D array (board) with specified dimensions initialized to 0
 * @param {number} fieldX - The number of columns in the board
 * @param {number} fieldY - The number of rows in the board
 * @returns {Array<Array<number>>} A 2D array representing the board
 * @throws Will throw an error if fieldX or fieldY is 0
 */
const createBoard = (fieldX = 0, fieldY = 0) => {
  if (fieldX === 0 || fieldY === 0) {
    throw new Error("Cannot initialize the game without board size");
  }
  const board = [];

  for (let r = 0; r < fieldY; r++) {
    board[r] = [];

    for (let c = 0; c < fieldX; c++) {
      board[r][c] = 0;
    }
  }

  return board;
};

/** Reveals the entire board and adds a restart button
 */
const revealBoard = () => {
  const table = document.querySelector("table");

  for (let r = 0; r < board.length; r++) {
    const row = table.rows[r];
    for (let c = 0; c < board[0].length; c++) {
      const cell = row.cells[c];
      cell.textContent = board[r][c];
    }
  }

  const button = document.createElement("button");
  button.textContent = "Restart";
  button.classList.add('restart');
  button.onclick = () => location.reload();
  document.body.appendChild(button);

  gameOver = true;
}

/** Checks if the given coordinates are within the bounds of the board
 * @param {number} r - The row index
 * @param {number} c - The column index
 * @param {number} y - The row offset
 * @param {number} x - The column offset
 * @returns {boolean} True if the new coordinates are valid, false otherwise
 */
const isValidCheck = (r, c, y, x) => {
  const isInvalid = (r + y < 0 || r + y >= fieldY || c + x < 0 || c + x >= fieldX)

  return !isInvalid;
};

/** Updates the board with numbers indicating the count of adjacent mines
 * @param {Array<Array<number|string>>} board - The game board with mines
 * @returns {Array<Array<number|string>>} The updated board with numbers
 */
const renderNumbers = (board = []) => {
  for (let r = 0; r < fieldY; r++) {
    for (let c = 0; c < fieldX; c++) {
      if (board[r][c] === "X") continue;
      let num = 0;
      for (let [y, x] of coordsToCheck) {
        if (isValidCheck(r, c, y, x) && board[r + y][c + x] === "X") {
          num++;
          board[r][c] = num;
        }
      }
    }
  }

  return board;
};

/** Creates and appends an HTML table representation of the board to the document body
 * @param {Array<Array<number|string>>} board - The game board to be rendered
 */
const createBoardHTML = (board) => {
  const table = document.createElement("table");

  for (let r = 0; r < board.length; r++) {
    const row = document.createElement("tr");

    for (let c = 0; c < board[0].length; c++) {
      const cell = document.createElement("td");
      //cell.textContent = board[r][c];
      cell.dataset.coords = [r, c];
      row.appendChild(cell);
    }

    table.appendChild(row);
  }

  document.body.appendChild(table);
}

/** Displays a losing message and reveals the entire board
 */
const lostGame = () => {
  const header = document.createElement("h1");
  header.textContent = "You lost!";
  document.body.appendChild(header);

  revealBoard();
}

/** Reveals the content of a cell at the given coordinates
 * @param {number|string} y - The row index of the cell
 * @param {number|string} x - The column index of the cell
 */
const revealCell = (y, x) => {
  const yy = Number(y);
  const xx = Number(x);
  const cell = document.querySelector(`td[data-coords='${yy},${xx}']`);

  if (!cell || cell.classList.contains('revealed')) return;

  if (board[yy][xx] === 'X') {
    cell.classList.add('red');
    lostGame();
  }

  cell.classList.add('revealed');
  cell.textContent = board[yy][xx];

  if (board[yy][xx] === 0) {
    cell.textContent = '';
    for (let [yOffset, xOffset] of coordsToCheck) {
      if (isValidCheck(yy, xx, yOffset, xOffset)) {
        revealCell(yy + yOffset, xx + xOffset);
      }
    }
  }
}

/** Updates the list of revealed mines based on the given coordinates
 * @param {number} x - The column index of the cell
 * @param {number} y - The row index of the cell
 */
const updateRevealedMines = (x, y) => {
  const index = minesRevealed.findIndex(coords => coords[0] === x && coords[1] === y);

  if (index > -1) {
    minesRevealed.splice(index, 1);
  } else {
    minesRevealed.push([x, y]);
  }
}

/** Checks if all revealed mines are correctly marked
 * @param {Array<Array<number>>} minesRevealed - The list of revealed mine coordinates
 * @returns {boolean} True if all revealed mines are correct, false otherwise
 */
const checkCorrectMines = (minesRevealed) => {
  let allMinesCorrect = true;

  for (let [x, y] of minesRevealed) {
    if (board[y][x] !== 'X') {
      allMinesCorrect = false;
      break;
    }
  }

  return allMinesCorrect;
}

/** Displays a winning message on the document
 */
const winGame = () => {
  const header = document.createElement("h1");
  header.textContent = "You win!";
  document.body.appendChild(header);

  revealBoard();
}

/** Marks or unmarks a cell as a potential mine at the given coordinates
 * @param {number|string} y - The row index of the cell
 * @param {number|string} x - The column index of the cell
 */
const markMine = (y, x) => {
  const yy = Number(y);
  const xx = Number(x);
  const cell = document.querySelector(`td[data-coords='${yy},${xx}']`);

  if (!cell || cell.classList.contains('revealed')) return;
  if (cell.classList.contains('marked')) {
    cell.textContent = '';
    cell.classList.remove('marked');
  } else {
    cell.textContent = '⚑';
    cell.classList.add('marked');
  }
  updateRevealedMines(xx, yy)

  if (minesRevealed.length === fieldX && checkCorrectMines(minesRevealed)) {
    winGame()
  }
}

/** Adds a click event listener to the document to handle cell clicks
 */
document.addEventListener('click', (event) => {
  event.preventDefault();
  
  if (event.target.tagName === 'TD' && !gameOver) {
    const [y, x] = event.target.dataset.coords.split(',');

    revealCell(y, x);
  }
  event.stopImmediatePropagation();
});

/** Adds a contextmenu event listener to the document to handle right-clicks for marking mines
 */
document.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  
  if (event.target.tagName === 'TD' && !gameOver) {
    const [y, x] = event.target.dataset.coords.split(',');

    markMine(y, x)
  }
  event.stopImmediatePropagation();
});

/** Initializes the game by creating the board, placing mines, and rendering numbers
 */
const gameInit = () => {
  // initialize the module-level board so other functions can access it
  board = createBoard(fieldX, fieldY);
  let mineLength = 0;

  while (mineLength < fieldX) {
    let [y, x] = [randomNum(0, fieldY - 1), randomNum(0, fieldX - 1)];

    if (board[y][x] !== "X") {
      mineLength++;
      board[y][x] = "X";
    }
  }
  const boardWithNumsAndMines = renderNumbers(board);

  // console.table(boardWithNumsAndMines);

  createBoardHTML(boardWithNumsAndMines);
};

gameInit();
