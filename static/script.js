const images = [
    "ASR ARTEMIS LOGO.jpg", 
    "ASR ATHENA LOGO.jpg",
    "ASR GUITAR ENSEMBLE LOGO.jpg",
    "ASR HELIOS LOGO.jpg",
    "ASR OPEN HOUSE LOGO.png",
    "ASR POSEIDON LOGO.jpg",
    "ASR STEM LOGO.jpg",
    "ASR TAEKWONDO LOGO.jpg"
];

class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.isLocked = false;
        
        this.boardElement = document.getElementById('game-board');
        this.movesElement = document.getElementById('moves');
        this.modalElement = document.getElementById('win-modal');
        this.finalMovesElement = document.getElementById('final-moves');
        
        document.getElementById('restart-btn').addEventListener('click', () => this.initGame());
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.modalElement.classList.add('hidden');
            this.initGame();
        });

        this.initGame();
    }

    initGame() {
        this.cards = [...images, ...images];
        this.shuffleCards();
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.isLocked = false;
        this.updateStats();
        this.renderBoard();
        this.modalElement.classList.add('hidden');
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
    }

    handleWin() {
        this.finalMovesElement.textContent = this.moves;
        this.modalElement.classList.remove('hidden');
        this.confettiEffect();
    }
    
    confettiEffect() {
        // Simple manual confetti or just reliance on the modal for now.
        // If we wanted to add a library we could, but let's stick to pure CSS/JS for simplicity unless requested.
        console.log("Win!"); 
    }
}

// Start the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});
