import csv
import json
import pathlib
import yaml

ROOT_DIR = pathlib.Path(__file__).resolve().parents[1]
DATA_DIR = ROOT_DIR / 'data'
PROMPT_DIR = DATA_DIR / 'prompt_collection'
OUTPUT = DATA_DIR / 'player_profiles.json'

if not PROMPT_DIR.exists():
    raise SystemExit('prompt_collection directory missing')

with open(DATA_DIR / 'final_standings.csv') as f:
    rows = list(csv.DictReader(f))

prompt_lookup = {}
for path in PROMPT_DIR.glob('*.yml'):
    key = path.stem.split('_')[0].lower()
    prompt_lookup.setdefault(key, path)

player_profiles = []
for row in rows:
    player = row['Player']
    key = player.lower()
    prompt_path = prompt_lookup.get(key)
    if prompt_path is None:
        print(f'Warning: no prompt file for {player}')
        continue
    with open(prompt_path, 'r') as handle:
        config = yaml.safe_load(handle)
    agent = config.get('agent0') or {}
    model = agent.get('model') or {}
    prompts = agent.get('prompts') or {}

    profile = {
        'rank': int(row['Rank']),
        'player': player,
        'rating_mu': float(row['Rating_Mu']),
        'rating_sigma': float(row['Rating_Sigma']),
        'wins': int(row['Wins']),
        'draws': int(row['Draws']),
        'losses': int(row['Losses']),
        'games': int(row['Games']),
        'win_rate': float(row['Win_Rate']),
        'model': {
            'provider': model.get('provider'),
            'name': model.get('name'),
            'params': model.get('params', {}),
        },
        'prompts': {
            'system_prompt': prompts.get('system_prompt', '').strip(),
            'step_wise_prompt': prompts.get('step_wise_prompt', '').strip(),
        },
        'prompt_file': str(prompt_path.relative_to(ROOT_DIR)) if prompt_path.is_relative_to(ROOT_DIR) else str(prompt_path)
    }
    player_profiles.append(profile)

player_profiles.sort(key=lambda x: x['rank'])
OUTPUT.write_text(json.dumps(player_profiles, indent=2))
print(f'Wrote {len(player_profiles)} player profiles to {OUTPUT}')
