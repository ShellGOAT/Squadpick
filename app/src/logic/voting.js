/**
 * @typedef {object} Game
 * @property {string} name Spielname.
 * @property {number} app Steam-App-ID.
 * @property {string} genre Spielgenre.
 * @property {number} price Preis in Euro.
 * @property {string} by Name der vorschlagenden Person.
 * @property {string[]} owners Personen, die das Spiel schon haben.
 * @property {boolean} own Ob du das Spiel schon hast.
 * @property {"" | "yes" | "no"} myVote Deine Stimme.
 * @property {Record<string, { fit: boolean, vote?: "yes" | "no", why?: string }>} others Antworten der anderen.
 */

/**
 * @typedef {object} Answers
 * @property {"koop" | "pvp" | "egal"} mode Gewählter Spielmodus.
 * @property {Record<string, "yes" | "no" | undefined>} genres Gewählte Genres.
 * @property {number} priceIndex Index der Budgetgrenze.
 */

/**
 * @typedef {object} FitResult
 * @property {boolean} fit Ob das Spiel zu den Antworten passt.
 * @property {string} [why] Grund, wenn es nicht passt.
 */

/**
 * @typedef {object} TallyResult
 * @property {string[]} yes Namen mit Dafür-Stimme.
 * @property {string[]} no Namen mit Ablehnung.
 */

/**
 * @typedef {TallyResult & { game: Game }} RankedGame
 */

// Die Werte folgen den sechs Stufen des Budget-Reglers.
const prices = [0, 5, 10, 15, 20, Infinity];

/**
 * Gibt die Budgetgrenze zum Regler-Index zurück.
 * @param {number} index Index des Reglers.
 * @returns {number} Preisgrenze in Euro.
 */
export function budgetLimit(index) {
  return prices[index];
}

/**
 * Prüft ein Spiel nur anhand der eigenen Antworten.
 * @param {Game} game Zu prüfendes Spiel.
 * @param {Answers} answers Eigene Antworten.
 * @returns {FitResult} Passung und optionaler Grund.
 */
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

/**
 * Sammelt die Stimmen, die noch zählen.
 * @param {Game} game Spiel mit Stimmen.
 * @param {string[]} left Namen der Personen, die gegangen sind.
 * @returns {TallyResult} Dafür- und Ablehnungsstimmen.
 */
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

/**
 * Sortiert passende Spiele nach Dafür-Stimmen und setzt abgelehnte dahinter.
 * @param {Game[]} games Spiele der Runde.
 * @param {string[]} left Namen der Personen, die gegangen sind.
 * @returns {RankedGame[]} Sortierte Spiele mit gezählten Stimmen.
 */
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

/**
 * Prüft, ob noch ein Spiel abgelehnt werden darf.
 * @param {Game[]} games Spiele der Runde.
 * @param {Game} game Spiel, dessen Ablehnung geändert wird.
 * @returns {boolean} Ob die Ablehnung erlaubt ist.
 */
export function canReject(games, game) {
  // Eine Ablehnung soll zurücknehmbar sein, weitere Nein-Stimmen aber nicht.
  if (game.myVote === "no") return true;
  return !games.some((candidate) => candidate !== game && candidate.myVote === "no");
}
