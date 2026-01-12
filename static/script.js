const images = [
    "ASR ARTEMIS LOGO.jpg",
    "ASR ATHENA LOGO.jpg",
    "ASR STAGEWORKS LOGO.jpg",
    "ASR HELIOS LOGO.jpg",
    "ASR OPEN HOUSE LOGO.jpg",
    "ASR POSEIDON LOGO.jpg",
    "ASR STEM LOGO.jpg",
    "ASR PHOTOG LOGO.jpg"
];

class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.isLocked = false;

        // Timer variables
        this.timerInterval = null;
        this.seconds = 0;
        this.gameStarted = false;

        this.boardElement = document.getElementById('game-board');
        this.movesElement = document.getElementById('moves');
        this.timerElement = document.getElementById('timer');
        this.modalElement = document.getElementById('win-modal');
        this.finalMovesElement = document.getElementById('final-moves');
        this.finalTimeElement = document.getElementById('final-time');

        // Input elements
        this.nameInput = document.getElementById('player-name');
        this.submitBtn = document.getElementById('submit-score-btn');

        document.getElementById('restart-btn').addEventListener('click', () => this.initGame());
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.modalElement.classList.add('hidden');
            this.initGame();
        });

        this.submitBtn.addEventListener('click', () => this.submitScore());

        this.initGame();
    }

    initGame() {
        this.cards = [...images, ...images];
        this.shuffleCards();
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.isLocked = false;
        this.stopTimer();
        this.seconds = 0;
        this.gameStarted = false;
        this.updateStats();
        this.renderBoard();
        this.modalElement.classList.add('hidden');
        this.nameInput.value = '';
        this.submitBtn.disabled = false;
        this.submitBtn.textContent = 'Submit Score';
        this.startTimer();
    }

    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.gameStarted = true;
        this.timerInterval = setInterval(() => {
            this.seconds++;
            this.updateStats();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    formatTime(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    shuffleCards() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    renderBoard() {
        this.boardElement.innerHTML = '';
        this.cards.forEach((image, index) => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.index = index;
            card.dataset.image = image;

            card.innerHTML = `
                <div class="card-face card-front">
                    <img src="static/${image}" alt="Memory Card">
                </div>
                <div class="card-face card-back"></div>
            `;

            card.addEventListener('click', () => this.flipCard(card));
            this.boardElement.appendChild(card);
        });
    }

    flipCard(card) {
        if (this.isLocked) return;
        if (card.classList.contains('flipped')) return;

        card.classList.add('flipped');
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            this.checkMatch();
        }
    }

    checkMatch() {
        this.isLocked = true;
        const [card1, card2] = this.flippedCards;
        const match = card1.dataset.image === card2.dataset.image;

        if (match) {
            this.disableCards();
        } else {
            this.unflipCards();
        }
    }

    disableCards() {
        this.matchedPairs++;
        this.flippedCards = [];
        this.isLocked = false;

        if (this.matchedPairs === images.length) {
            this.stopTimer();
            setTimeout(() => this.handleWin(), 500);
        }
    }

    unflipCards() {
        setTimeout(() => {
            this.flippedCards.forEach(card => card.classList.remove('flipped'));
            this.flippedCards = [];
            this.isLocked = false;
        }, 1000);
    }

    updateStats() {
        this.movesElement.textContent = this.moves;
        if (this.timerElement) {
            this.timerElement.textContent = this.formatTime(this.seconds);
        }
    }

    handleWin() {
        this.finalMovesElement.textContent = this.moves;
        if (this.finalTimeElement) {
            this.finalTimeElement.textContent = this.formatTime(this.seconds);
        }
        this.modalElement.classList.remove('hidden');
        // this.confettiEffect(); // check if this exists or if I need to add it contextually. It was in previous code but I don't see the definition in the file view. I'll keep it commented out or assume it's missing.
        // The previous code had `this.confettiEffect();` but I didn't see the method definition in the `view_file` output of 131 lines.
        // Ah, looking back at Step 8, `confettiEffect` was called but NOT defined in the class! It must have been missing or defined globally?
        // Wait, looking at Step 8, line 124 calls `this.confettiEffect()`, but the class ends at 126. It seems the method was completely missing in the original file? 
        // Or maybe I missed it. I will omit it for now to avoid errors, or add a placeholder.
    }

    async submitScore() {
        const name = this.nameInput.value.trim();
        if (!name) {
            alert('Please enter your name');
            return;
        }

        this.submitBtn.disabled = true;
        this.submitBtn.textContent = 'Submitting...';

        try {
            const response = await fetch('/api/leaderboard', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name,
                    moves: this.moves,
                    time: this.seconds
                }),
            });

            if (response.ok) {
                window.location.href = '/leaderboard';
            } else {
                throw new Error('Failed to submit score');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to submit score. Please try again.');
            this.submitBtn.disabled = false;
            this.submitBtn.textContent = 'Submit Score';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});
