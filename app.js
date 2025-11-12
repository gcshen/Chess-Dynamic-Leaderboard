const sortSelect = document.getElementById("sort-select");
const pinSelect = document.getElementById("pin-select");
const leaderboardEl = document.getElementById("leaderboard");
const pinnedSection = document.getElementById("pinned-player");
const pinnedContainer = document.getElementById("pinned-container");
const clearPinBtn = document.getElementById("clear-pin");
const sortLabel = document.getElementById("sort-label");
const playerCount = document.getElementById("player-count");
const winrateLeaders = document.getElementById("winrate-leaders");
const template = document.getElementById("player-card-template");

const prettySortLabel = {
  rank: "final standing",
  win_rate: "win rate",
  rating_mu: "mu rating",
};

const state = {
  players: [],
  sortKey: "rank",
  pinned: "",
};

async function loadData() {
  try {
    const res = await fetch("data/player_profiles.json");
    if (!res.ok) throw new Error("Unable to load player data");
    const players = await res.json();
    state.players = players;
    playerCount.textContent = players.length;
    winrateLeaders.textContent = players.filter((p) => p.win_rate >= 0.8).length;
    populatePinOptions(players);
    render();
  } catch (error) {
    leaderboardEl.innerHTML = `<p class="error">Failed to load data: ${error.message}</p>`;
  }
}

function populatePinOptions(players) {
  players.forEach((player) => {
    const opt = document.createElement("option");
    opt.value = player.player;
    opt.textContent = player.player;
    pinSelect.appendChild(opt);
  });
}

function sortPlayers(players, key) {
  const copy = [...players];
  copy.sort((a, b) => {
    if (key === "rank") return a.rank - b.rank;
    if (key === "win_rate") return b.win_rate - a.win_rate || a.rank - b.rank;
    if (key === "rating_mu") return b.rating_mu - a.rating_mu || a.rank - b.rank;
    return 0;
  });
  return copy;
}

function render() {
  const { players, sortKey, pinned } = state;
  sortLabel.textContent = `Sorted by ${prettySortLabel[sortKey] ?? sortKey}`;

  const sorted = sortPlayers(players, sortKey);
  const pinTarget = sorted.find((p) => p.player === pinned) ?? null;
  const regularList = pinTarget ? sorted.filter((p) => p.player !== pinned) : sorted;

  leaderboardEl.innerHTML = "";

  regularList.forEach((player, index) => {
    const card = buildPlayerCard(player, index + 1);
    leaderboardEl.appendChild(card);
  });

  if (pinTarget) {
    pinnedSection.classList.remove("hidden");
    pinnedContainer.innerHTML = "";
    pinnedContainer.appendChild(buildPlayerCard(pinTarget, 0, true));
  } else {
    pinnedSection.classList.add("hidden");
  }
}

function buildPlayerCard(player, position, isPinned = false) {
  const fragment = template.content.cloneNode(true);
  const article = fragment.querySelector(".player-card");

  article.dataset.player = player.player;
  article.setAttribute("data-final-rank", player.rank);

  if (player.rank <= 3) {
    article.classList.add("top-three");
  }
  if (player.win_rate >= 0.8) {
    article.classList.add("high-win");
  }

  const rankEl = fragment.querySelector(".player-rank");
  rankEl.textContent = isPinned ? "Pinned" : `Position #${position}`;

  fragment.querySelector(".player-name").textContent = player.player;
  fragment.querySelector(".stat-wins").textContent = player.wins;
  fragment.querySelector(".stat-draws").textContent = player.draws;
  fragment.querySelector(".stat-losses").textContent = player.losses;
  fragment.querySelector(".stat-winrate").textContent = `${(player.win_rate * 100).toFixed(1)}%`;
  fragment.querySelector(".meta-mu").textContent = player.rating_mu.toFixed(2);
  fragment.querySelector(".meta-sigma").textContent = player.rating_sigma.toFixed(2);
  fragment.querySelector(".meta-games").textContent = player.games;

  const modelName = player.model?.name ? `${player.model.provider ?? ""} · ${player.model.name}`.trim() : "—";
  fragment.querySelector(".model-name").textContent = modelName;

  const paramsList = fragment.querySelector(".model-params");
  paramsList.innerHTML = "";
  const params = player.model?.params ?? {};
  if (Object.keys(params).length === 0) {
    const empty = document.createElement("dd");
    empty.className = "muted";
    empty.textContent = "No custom params";
    paramsList.appendChild(empty);
  } else {
    Object.entries(params).forEach(([key, value]) => {
      const dt = document.createElement("dt");
      dt.textContent = key;
      const dd = document.createElement("dd");
      dd.textContent = String(value);
      paramsList.append(dt, dd);
    });
  }

  fragment.querySelector(".prompt-system").textContent = player.prompts?.system_prompt || "—";
  fragment.querySelector(".prompt-step").textContent = player.prompts?.step_wise_prompt || "—";

  const badges = fragment.querySelector(".badge-row");
  badges.innerHTML = "";
  const badgeFinalRank = document.createElement("span");
  badgeFinalRank.className = "badge";
  badgeFinalRank.textContent = `Final Rank #${player.rank}`;
  badges.appendChild(badgeFinalRank);

  const badgeMu = document.createElement("span");
  badgeMu.className = "badge";
  badgeMu.textContent = `μ ${player.rating_mu.toFixed(1)}`;
  badges.appendChild(badgeMu);

  if (player.win_rate >= 0.8) {
    const badgeHigh = document.createElement("span");
    badgeHigh.className = "badge badge--success";
    badgeHigh.textContent = "Win rate 80%+";
    badges.appendChild(badgeHigh);
  }

  const pinBtn = fragment.querySelector(".pin-button");
  pinBtn.addEventListener("click", () => {
    setPinned(player.player);
    pinSelect.value = player.player;
  });

  return fragment;
}

function setPinned(playerName) {
  state.pinned = playerName;
  render();
}

sortSelect.addEventListener("change", (event) => {
  state.sortKey = event.target.value;
  render();
});

pinSelect.addEventListener("change", (event) => {
  const value = event.target.value;
  if (!value) {
    state.pinned = "";
  } else {
    state.pinned = value;
  }
  render();
});

clearPinBtn.addEventListener("click", () => {
  state.pinned = "";
  pinSelect.value = "";
  render();
});

loadData();
