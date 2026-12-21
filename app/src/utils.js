/**
 * Gibt den ersten Buchstaben eines Namens groß zurück.
 * @param {string} name Name der Person.
 * @returns {string} Erster Buchstabe.
 */
export function initial(name) {
  return name.charAt(0).toUpperCase();
}

/**
 * Liefert die passende Avatar-Farbe für bekannte Namen.
 * @param {string} name Name der Person.
 * @returns {string} CSS-Klasse oder leerer String.
 */
export function avatarClass(name) {
  return { L: "p-l", M: "p-m", K: "p-k" }[name.charAt(0).toUpperCase()] || "";
}
