import { describe, expect, it } from "vitest";
import { budgetLimit, canReject, fitsMe, ranking, tally } from "./voting.js";

const games = [
  // Dieselben Spiele wie im Prototyp halten die Tests bei echten Beispielen.
  {
    name: "Valheim",
    genre: "Survival",
    price: 9.99,
    own: true,
    myVote: "",
    others: {
      Lena: { fit: true, vote: "yes" },
      Max: { fit: true, vote: "yes" },
      Kai: { fit: true, vote: "yes" },
    },
  },
  {
    name: "Stardew Valley",
    genre: "Gemütlich",
    price: 13.99,
    own: false,
    myVote: "",
    others: {
      Lena: { fit: true, vote: "yes" },
      Max: { fit: true, vote: "yes" },
      Kai: { fit: false, why: "zu teuer" },
    },
  },
  {
    name: "Lethal Company",
    genre: "Horror",
    price: 9.75,
    own: true,
    myVote: "",
    others: {
      Lena: { fit: false, why: "kein Horror", vote: "no" },
      Max: { fit: true, vote: "yes" },
      Kai: { fit: true, vote: "yes" },
    },
  },
];

describe("Budgetgrenze", () => {
  it.each([
    [0, 0],
    [2, 10],
    [4, 20],
    [5, Infinity],
  ])("liefert für Index %i die passende Grenze", (index, expected) => {
    expect(budgetLimit(index)).toBe(expected);
  });
});

describe("Eigene Spielpassung", () => {
  it("lehnt den PvP-Modus mit dem passenden Grund ab", () => {
    expect(
      fitsMe(games[0], { mode: "pvp", genres: {}, priceIndex: 2 }),
    ).toEqual({ fit: false, why: "du willst gegeneinander spielen" });
  });

  it("lehnt ein abgewähltes Horror-Genre ab", () => {
    expect(
      fitsMe(games[2], {
        mode: "koop",
        genres: { Horror: "no" },
        priceIndex: 5,
      }),
    ).toEqual({ fit: false, why: "kein Horror" });
  });

  it("lehnt ein nicht vorhandenes Spiel über dem Budget ab", () => {
    expect(
      fitsMe(games[1], {
        mode: "koop",
        genres: {},
        priceIndex: 2,
      }),
    ).toEqual({ fit: false, why: "zu teuer" });
  });

  it("akzeptiert ein eigenes Spiel auch über dem Budget", () => {
    expect(
      fitsMe(games[0], {
        mode: "koop",
        genres: {},
        priceIndex: 0,
      }),
    ).toEqual({ fit: true });
  });

  it("akzeptiert ein passendes Spiel", () => {
    expect(
      fitsMe(games[0], {
        mode: "koop",
        genres: { Survival: "yes" },
        priceIndex: 2,
      }),
    ).toEqual({ fit: true });
  });
});

describe("Stimmen zählen", () => {
  it("zählt Freundesstimmen und die eigene Stimme als dir", () => {
    const game = { ...games[2], myVote: "no" };

    expect(tally(game, [])).toEqual({
      yes: ["Max", "Kai"],
      no: ["Lena", "dir"],
    });
  });

  it("ignoriert Freunde, die den Raum verlassen haben", () => {
    const game = { ...games[2], myVote: "yes" };

    expect(tally(game, ["Lena", "Kai"])).toEqual({
      yes: ["Max", "dir"],
      no: [],
    });
  });
});

describe("Ergebnisreihenfolge", () => {
  it("setzt abgelehnte Spiele trotz vieler Ja-Stimmen ans Ende", () => {
    const candidates = [
      {
        ...games[0],
        others: {
          Lena: { fit: true, vote: "yes" },
          Max: { fit: true },
          Kai: { fit: true },
        },
      },
      {
        ...games[1],
        myVote: "no",
        others: {
          Lena: { fit: true, vote: "yes" },
          Max: { fit: true, vote: "yes" },
          Kai: { fit: true, vote: "yes" },
        },
      },
      {
        ...games[2],
        others: {
          Lena: { fit: true },
          Max: { fit: true },
          Kai: { fit: true },
        },
      },
    ];

    const result = ranking(candidates, []);

    expect(result.map(({ game }) => game.name)).toEqual([
      "Valheim",
      "Lethal Company",
      "Stardew Valley",
    ]);
    expect(result.at(-1)).toMatchObject({
      game: { name: "Stardew Valley" },
      yes: ["Lena", "Max", "Kai"],
      no: ["dir"],
    });
  });

  it("lässt die Stimme von Kai nach seinem Austritt nicht in die Reihenfolge einfließen", () => {
    const candidates = [
      {
        ...games[0],
        others: {
          Lena: { fit: true, vote: "yes" },
          Max: { fit: true, vote: "yes" },
          Kai: { fit: true, vote: "no" },
        },
      },
      {
        ...games[1],
        others: {
          Lena: { fit: true, vote: "yes" },
          Max: { fit: true },
          Kai: { fit: true },
        },
      },
      games[2],
    ];

    const result = ranking(candidates, ["Kai"]);

    expect(result[0]).toMatchObject({
      game: { name: "Valheim" },
      yes: ["Lena", "Max"],
      no: [],
    });
  });
});

describe("Ablehnung begrenzen", () => {
  it("erlaubt die erste Ablehnung", () => {
    expect(canReject(games, games[0])).toBe(true);
  });

  it("verhindert eine Ablehnung, wenn ein anderes Spiel schon abgelehnt ist", () => {
    const rejectedGame = { ...games[1], myVote: "no" };

    expect(canReject([games[0], rejectedGame], games[0])).toBe(false);
  });

  it("erlaubt das Umschalten der Ablehnung für dasselbe Spiel", () => {
    const rejectedGame = { ...games[1], myVote: "no" };

    expect(canReject([games[0], rejectedGame], rejectedGame)).toBe(true);
  });
});
