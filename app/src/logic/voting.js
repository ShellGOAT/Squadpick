const prices = [0, 5, 10, 15, 20, Infinity];

export function budgetLimit(index) {
  return prices[index];
}

export function fitsMe(game, answers) {
  if (answers.mode === "pvp") {
    return { fit: false, why: "du willst gegeneinander spielen" };
  }
  if (answers.genres[game.genre] === "no") {
    return { fit: false, why: `kein ${game.genre}` };
  }
  if (!game.own && game.price > budgetLimit(answers.priceIndex)) {
    return { fit: false, why: "zu teuer" };
  }
  return { fit: true };
}

export function tally(game, left) {
  const yes = [];
  const no = [];

  Object.entries(game.others).forEach(([name, answer]) => {
    if (left.includes(name)) return;
    if (answer.vote === "yes") yes.push(name);
    if (answer.vote === "no") no.push(name);
  });

  if (game.myVote === "yes") yes.push("dir");
  if (game.myVote === "no") no.push("dir");

  return { yes, no };
}

export function ranking(games, left) {
  const results = games.map((game) => ({
    game,
    ...tally(game, left),
  }));
  const accepted = results
    .filter((result) => result.no.length === 0)
    .sort((a, b) => b.yes.length - a.yes.length);
  const rejected = results.filter((result) => result.no.length > 0);

  // Ein Nein schließt ein Spiel aus, deshalb stehen diese Spiele immer hinten.
  return [...accepted, ...rejected];
}

export function canReject(games, game) {
  // Eine Ablehnung soll zurücknehmbar sein, weitere Nein-Stimmen aber nicht.
  if (game.myVote === "no") return true;
  return !games.some((candidate) => candidate !== game && candidate.myVote === "no");
}
