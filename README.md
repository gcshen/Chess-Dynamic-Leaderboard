# Prompt Game Tournament Results - Web Display Exercise

## Exercise Description

This repository contains tournament results data from a prompt-based game competition. Your task is to create a website that displays these results in an engaging and informative way.

## Data Structure

The `data/` folder contains:
- **`final_standings.csv`**: Tournament standings with player rankings, ratings, and game statistics
  - Columns: `Rank`, `Player`, `Rating_Mu`, `Rating_Sigma`, `Wins`, `Draws`, `Losses`, `Games`, `Win_Rate`
- **`prompt_collection/`**: Individual player configuration files (YAML format)

## Your Task

Create a website that displays the tournament results with the following requirements:

### Minimum Requirements
1. **Display the leaderboard** - Show all players ranked by their final standings
2. **Visualize statistics** - Include charts or graphs showing:
   - Win rates
   - Rating distributions
   - Game statistics (wins, draws, losses)
3. **Player details** - Allow users to view individual player statistics
4. **Responsive design** - The website should work on desktop and mobile devices

### Suggested Features (Optional)
- Interactive filtering and sorting
- Search functionality for players
- Comparison view between players
- Export functionality
- Dark/light theme toggle

## Getting Started

1. Clone this repository
2. Run `python scripts/build_player_profiles.py` to generate `data/player_profiles.json` (model + prompt metadata extracted from each YAML config)
3. Serve the project root with any static web server (e.g., `python -m http.server 8000`) and open `http://localhost:8000`
4. Use `index.html` to explore the interactive leaderboard

## Data Preview

The tournament includes multiple players with their game statistics. Each player has:
- A ranking position
- Rating metrics (Mu and Sigma)
- Win/Draw/Loss record
- Total games played
- Win rate percentage

## Submission

Include:
- Your source code
- A brief README explaining your approach
- Screenshots or a demo link (if hosted)

## License
MIT License
