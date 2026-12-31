import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MatchesSection } from "../../../src/components/matches/matches-section";

describe("MatchesSection", () => {
  it("shows every match once: next and latest as cards, the rest in date-ordered lists", () => {
    render(
      <MatchesSection
        fixtures={[
          {
            id: "december",
            scheduledAt: "2099-12-01T10:00:00.000Z",
            opponent: "December opponents",
            homeAway: "home",
            status: "scheduled"
          },
          {
            id: "next",
            scheduledAt: "2099-10-24T09:00:00.000Z",
            opponent: "Little Lever Tigers",
            homeAway: "away",
            status: "scheduled",
            venue: "Little Lever Park"
          },
          {
            id: "november",
            scheduledAt: "2099-11-07T09:00:00.000Z",
            opponent: "Daisy Hill Pumas",
            homeAway: "home",
            status: "scheduled"
          },
          {
            id: "future-postponed",
            scheduledAt: "2099-11-01T09:00:00.000Z",
            opponent: "Rearranged opponents",
            homeAway: "away",
            status: "postponed"
          },
          {
            id: "past-postponed",
            scheduledAt: "2000-01-08T09:00:00.000Z",
            opponent: "Abraham Moss",
            homeAway: "away",
            status: "postponed"
          },
          {
            id: "past-scheduled",
            scheduledAt: "2000-01-15T09:00:00.000Z",
            opponent: "Unreported opponents",
            homeAway: "away",
            status: "scheduled"
          }
        ]}
        results={[
          {
            id: "first",
            completedAt: "2000-01-01",
            opponent: "Astley Eagles",
            homeAway: "away",
            status: "confirmed",
            teamScore: 1,
            opponentScore: 3
          },
          {
            id: "pending",
            completedAt: "2000-01-29",
            opponent: "Pending opponents",
            homeAway: "home",
            status: "pending"
          },
          {
            id: "hindley",
            completedAt: "2000-01-22",
            opponent: "Hindley Town U13 Barbarians",
            homeAway: "home",
            status: "confirmed",
            teamScore: 4,
            opponentScore: 1,
            goalContributions: [{ scorer: "Kaydon", assist: "Hamish" }]
          }
        ]}
      />
    );

    expect(screen.getByText("Next match").closest("article")).toHaveTextContent(
      "Little Lever Tigers"
    );
    expect(
      screen.getByText("Latest result").closest("article")
    ).toHaveTextContent(/Hindley Town U13 Barbarians.*Won 4–1/);
    expect(screen.getByRole("list", { name: "Coming up" })).toHaveTextContent(
      /Rearranged opponents.*Postponed.*Daisy Hill Pumas.*December opponents/
    );
    expect(
      screen.getByRole("list", { name: "Earlier results" })
    ).toHaveTextContent(
      /Pending opponents.*Result to come.*Unreported opponents.*Result to come.*Abraham Moss.*Postponed.*Astley Eagles.*Lost.*1–3/
    );
    expect(screen.queryByText("Kaydon (Hamish)")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Show match details for Hindley Town U13 Barbarians"
      })
    );

    expect(screen.getByText("Kaydon (Hamish)")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Hide match details for Hindley Town U13 Barbarians"
      })
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("labels league, cup, and friendly matches", () => {
    render(
      <MatchesSection
        fixtures={[
          {
            id: "cup-fixture",
            scheduledAt: "2099-10-24T09:00:00.000Z",
            opponent: "Cup opponents",
            homeAway: "away",
            status: "scheduled",
            competition: "U13 Players Cup"
          }
        ]}
        results={[
          {
            id: "friendly-result",
            completedAt: "2099-10-17",
            opponent: "Friendly opponents",
            homeAway: "home",
            status: "confirmed",
            teamScore: 1,
            opponentScore: 3,
            competition: "Friendly"
          }
        ]}
      />
    );

    expect(screen.getByText("Cup", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("Friendly", { exact: true })).toBeInTheDocument();
    expect(
      screen.getByText("Friendly opponents").closest("article")
    ).toHaveTextContent("Lost 1–3");
  });
});
