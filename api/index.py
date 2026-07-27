import sys
import os

# Add root directory to sys.path for Vercel serverless functions
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.main import app

# Vercel entrypoint
