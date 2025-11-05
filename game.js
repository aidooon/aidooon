// Game state
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X'; // Player is always X
let gameActive = true;
let scores = {
    player: 0,
    bot: 0,
    draw: 0
};

// DOM elements
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const playerScoreDisplay = document.getElementById('playerScore');
const botScoreDisplay = document.getElementById('botScore');
const drawScoreDisplay = document.getElementById('drawScore');

// Winning combinations
const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Initialize game
function init() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });
    resetBtn.addEventListener('click', resetGame);
    updateScoreDisplay();
}

// Handle cell click
function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== '' || !gameActive || currentPlayer !== 'X') {
        return;
    }

    makeMove(clickedCellIndex, 'X');

    if (gameActive) {
        // Delay bot move for better UX
        statusDisplay.textContent = 'Bot is thinking...';
        setTimeout(() => {
            if (gameActive) {
                botMove();
            }
        }, 500);
    }
}

// Make a move
function makeMove(index, player) {
    board[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add('taken');
    cell.classList.add(player === 'X' ? 'player-x' : 'player-o');

    checkResult();
}

// Check game result
function checkResult() {
    let roundWon = false;
    let winningCombination = null;

    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningCombination = [a, b, c];
            break;
        }
    }

    if (roundWon) {
        const winner = board[winningCombination[0]];
        gameActive = false;

        // Highlight winning cells
        winningCombination.forEach(index => {
            cells[index].classList.add('winning');
        });

        if (winner === 'X') {
            statusDisplay.textContent = 'You win!';
            scores.player++;
        } else {
            statusDisplay.textContent = 'Bot wins!';
            scores.bot++;
        }
        updateScoreDisplay();
        return;
    }

    // Check for draw
    if (!board.includes('')) {
        gameActive = false;
        statusDisplay.textContent = "It's a draw!";
        scores.draw++;
        updateScoreDisplay();
        return;
    }

    // Switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    if (currentPlayer === 'X' && gameActive) {
        statusDisplay.textContent = 'Your turn (X)';
    }
}

// Bot move using minimax algorithm
function botMove() {
    const bestMove = getBestMove();
    makeMove(bestMove, 'O');
}

// Minimax algorithm for bot AI
function minimax(newBoard, player) {
    const availableSpots = newBoard.reduce((acc, cell, index) => {
        if (cell === '') acc.push(index);
        return acc;
    }, []);

    // Check for terminal states
    const winner = checkWinner(newBoard);
    if (winner === 'X') return { score: -10 };
    if (winner === 'O') return { score: 10 };
    if (availableSpots.length === 0) return { score: 0 };

    const moves = [];

    for (let i = 0; i < availableSpots.length; i++) {
        const move = {};
        move.index = availableSpots[i];
        newBoard[availableSpots[i]] = player;

        if (player === 'O') {
            const result = minimax(newBoard, 'X');
            move.score = result.score;
        } else {
            const result = minimax(newBoard, 'O');
            move.score = result.score;
        }

        newBoard[availableSpots[i]] = '';
        moves.push(move);
    }

    let bestMove;
    if (player === 'O') {
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }

    return moves[bestMove];
}

// Get best move for bot
function getBestMove() {
    const result = minimax([...board], 'O');
    return result.index;
}

// Check winner for minimax
function checkWinner(board) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

// Reset game
function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    statusDisplay.textContent = 'Your turn (X)';

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('taken', 'player-x', 'player-o', 'winning');
    });
}

// Update score display
function updateScoreDisplay() {
    playerScoreDisplay.textContent = scores.player;
    botScoreDisplay.textContent = scores.bot;
    drawScoreDisplay.textContent = scores.draw;
}

// Start the game
init();
