# ASR Computing Open House - Memory Match Game

A Flask-based memory match game deployed on Vercel.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run locally:
```bash
python api/app.py
```

## Deployment to Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

The app is configured with `vercel.json` for proper Flask routing.

## Project Structure

- `api/app.py` - Flask application (Vercel serverless function)
- `static/style.css` - Styling
- `templates/` - HTML templates
- `requirements.txt` - Python dependencies
- `vercel.json` - Vercel configuration
