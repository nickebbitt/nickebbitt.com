import { describe, expect, it } from "vitest";
import { createPublishedLocalData } from "../../../src/lib/local-data-publisher";

describe("createPublishedLocalData", () => {
  it("attributes confirmed clean sheets to Bailey", () => {
    const { playerStatistics } = createPublishedLocalData({
      team: { displayName: "Old Rivingtonians Under 13s", sourceTeamReference: "ORFC U13" },
      matches: [
        {
          matchId: "clean-sheet",
          scheduledAt: "2026-10-04T10:00:00.000Z",
          completedAt: "2026-10-04",
          opponent: "Rivals",
          homeAway: "home",
          status: "confirmed",
          teamScore: 2,
          opponentScore: 0
        },
        {
          matchId: "conceded",
          scheduledAt: "2026-10-11T10:00:00.000Z",
          completedAt: "2026-10-11",
          opponent: "More rivals",
          homeAway: "away",
          status: "confirmed",
          teamScore: 2,
          opponentScore: 1
        }
      ],
      standings: [],
      playerStatistics: [
        { playerName: "Bailey", appearances: 2, goals: 0, assists: 0, season: "2026/27" },
        { playerName: "George", appearances: 2, goals: 2, assists: 0, season: "2026/27" }
      ]
    });

    expect(playerStatistics).toEqual(expect.arrayContaining([
      expect.objectContaining({ playerName: "Bailey", cleanSheets: 1 }),
      expect.objectContaining({ playerName: "George", cleanSheets: 0 })
    ]));
  });

  it("shows short team names in fixtures, results, and the table, keeping unlisted names", () => {
    const { snapshot } = createPublishedLocalData({
      team: { displayName: "Old Rivingtonians Under 13s", sourceTeamReference: "ORFC U13" },
      teamShortNames: { "Little Lever Sports Club Junior U13 Tige": "Little Lever Tigers", "Old Rivingtonians Sports Club U13 Old Ri": "Old Rivingtonians" },
      matches: [
        { matchId: "fixture", scheduledAt: "2026-12-12T10:00:00.000Z", opponent: "Little Lever Sports Club Junior U13 Tige", homeAway: "away", status: "scheduled" },
        { matchId: "result", scheduledAt: "2026-10-30T10:00:00.000Z", completedAt: "2026-10-30", opponent: "Turton Tigers", homeAway: "home", status: "confirmed", teamScore: 4, opponentScore: 0 }
      ],
      standings: [
        { position: 1, teamName: "Old Rivingtonians Sports Club U13 Old Ri", played: 1, won: 1, drawn: 0, lost: 0, points: 3, isUnder13s: true },
        { position: 2, teamName: "Little Lever Sports Club Junior U13 Tige", played: 1, won: 0, drawn: 0, lost: 1, points: 0, isUnder13s: false }
      ],
      playerStatistics: []
    });

    expect(snapshot.fixtures[0].opponent).toBe("Little Lever Tigers");
    expect(snapshot.results[0].opponent).toBe("Turton Tigers");
    expect(snapshot.standings.entries.map((entry) => entry.teamName)).toEqual(["Old Rivingtonians", "Little Lever Tigers"]);
  });
});
