from flask import Flask, render_template, request, redirect, url_for
import random
import os

app = Flask(__name__, template_folder='../templates', static_folder='../static')
app.secret_key = os.environ.get('SECRET_KEY', 'dev-key-change-in-production')

# Game images
IMAGES = [
    "ASR ARTEMIS LOGO.jpg",
    "ASR ATHENA LOGO.jpg",
    "ASR GUITAR ENSEMBLE LOGO.jpg",
    "ASR HELIOS LOGO.jpg",
    "ASR OPEN HOUSE LOGO.png",
    "ASR POSEIDON LOGO.jpg",
    "ASR STEM LOGO.jpg",
    "ASR TAEKWONDO LOGO.jpg",
]

# Game state (in production, use Redis or database)
game_state = {
    'answer_table': [],
    'game_table': [],
    'tries': 0,
    'row_col': [],
}


def reset_game_state():
    """Reset game state to initial values."""
    game_state['tries'] = 0
    game_state['answer_table'] = []
    game_state['game_table'] = []
    game_state['row_col'] = []


@app.route('/')
def lobby():
    """Render the lobby/welcome page."""
    reset_game_state()
    return render_template('lobby.html')


@app.route('/game')
def game():
    """Render the game board."""
    return render_template(
        'game.html',
        game_table=game_state['game_table'],
        row_col=game_state['row_col'],
        tries=game_state['tries'],
    )


@app.route('/prep_game')
def prep_game():
    """Initialize a new game."""
    # Create shuffled list with 2 of each image
    shuffled_images = IMAGES.copy() + IMAGES.copy()
    random.shuffle(shuffled_images)

    # Fill answer table (4x4)
    game_state['answer_table'] = [
        shuffled_images[i * 4 : (i + 1) * 4] for i in range(4)
    ]

    # Initialize game table with None values
    game_state['game_table'] = [[None for _ in range(4)] for _ in range(4)]

    # Create list of coordinate pairs
    game_state['row_col'] = [
        f"{row}{col}" for row in 'ABCD' for col in range(1, 5)
    ]
    game_state['tries'] = 0

    return redirect('/game')


@app.route('/process_game', methods=['POST'])
def process_game():
    """Process a game guess."""
    guess1 = request.form.get('guess1')
    guess2 = request.form.get('guess2')

    # Validate guesses
    if guess1 == guess2:
        return redirect('/game')

    # Parse coordinates
    row1, col1 = 'ABCD'.index(guess1[0]), int(guess1[1]) - 1
    row2, col2 = 'ABCD'.index(guess2[0]), int(guess2[1]) - 1

    game_state['tries'] += 1

    # Check if guesses match
    if (game_state['answer_table'][row1][col1] ==
        game_state['answer_table'][row2][col2]):
        # Match found - reveal both cards
        game_state['game_table'][row1][col1] = game_state['answer_table'][row1][col1]
        game_state['game_table'][row2][col2] = game_state['answer_table'][row2][col2]

        # Remove from available guesses
        game_state['row_col'].remove(guess1)
        game_state['row_col'].remove(guess2)

        # Check if game is complete
        if len(game_state['row_col']) == 0:
            return redirect('/end_game')
    else:
        # No match - expose briefly then redirect
        return redirect(
            url_for('expose', row1=row1, col1=col1, row2=row2, col2=col2)
        )

    return redirect('/game')


@app.route('/expose')
def expose():
    """Show exposed cards briefly."""
    row1 = int(request.args.get('row1'))
    col1 = int(request.args.get('col1'))
    row2 = int(request.args.get('row2'))
    col2 = int(request.args.get('col2'))

    # Create temporary expose table
    expose_table = [row[:] for row in game_state['game_table']]
    expose_table[row1][col1] = game_state['answer_table'][row1][col1]
    expose_table[row2][col2] = game_state['answer_table'][row2][col2]

    return render_template('expose.html', expose_table=expose_table)


@app.route('/end_game')
def end_game():
    """Render the end game screen."""
    return render_template(
        'endgame.html',
        answer_table=game_state['answer_table'],
        tries=game_state['tries'],
    )
