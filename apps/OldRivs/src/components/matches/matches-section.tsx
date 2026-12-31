import { useState } from "react";
import type { Fixture, Result } from "../../data/schema";

export type Match =
  | ({ kind: "fixture"; date: string } & Fixture)
  | ({ kind: "result"; date: string } & Result);

export function MatchesSection({
  fixtures,
  results
}: {
  fixtures: Fixture[];
  results: Result[];
}) {
  const [latestExpanded, setLatestExpanded] = useState(false);
  const [now] = useState(() => Date.now());
  const time = (match: Match) => new Date(match.date).getTime();
  const matches: Match[] = [
    ...fixtures.map((fixture): Match => ({
      ...fixture,
      kind: "fixture",
      date: fixture.scheduledAt
    })),
    ...results.map((result): Match => ({
      ...result,
      kind: "result",
      date: result.completedAt
    }))
  ];
  // Every match appears exactly once: future fixtures above, everything else (results, postponed games,
  // and past fixtures still waiting for a result) in the results list, so no match silently disappears.
  const isUpcoming = (match: Match) =>
    match.kind === "fixture" && time(match) >= now;
  const upcoming = matches
    .filter(isUpcoming)
    .sort((left, right) => time(left) - time(right));
  const past = matches
    .filter((match) => !isUpcoming(match))
    .sort((left, right) => time(right) - time(left));
  const next = upcoming.find((match) => match.status === "scheduled");
  const latest = past.find(
    (match) => match.kind === "result" && match.status === "confirmed"
  );
  const comingUp = upcoming.filter((match) => match !== next);
  const earlier = past.filter((match) => match !== latest);

  return (
    <section aria-labelledby="matches-heading">
      <h2 id="matches-heading">Matches</h2>
      {matches.length === 0 && (
        <p role="status">No matches have been published.</p>
      )}
      {(next || latest) && (
        <div className="match-list">
          {next && <MatchCard match={next} label="Next match" />}
          {latest && (
            <MatchCard
              match={latest}
              label="Latest result"
              expanded={latestExpanded}
              onExpand={() => setLatestExpanded((expanded) => !expanded)}
            />
          )}
        </div>
      )}
      {comingUp.length > 0 && (
        <MatchRows title="Coming up" matches={comingUp} now={now} />
      )}
      {earlier.length > 0 && (
        <MatchRows title="Earlier results" matches={earlier} now={now} />
      )}
    </section>
  );
}

function MatchRows({
  title,
  matches,
  now
}: {
  title: string;
  matches: Match[];
  now: number;
}) {
  const headingId = `${title.toLowerCase().replace(/\s+/g, "-")}-heading`;
  return (
    <div className="match-rows">
      <h3 id={headingId}>{title}</h3>
      <ul aria-labelledby={headingId}>
        {matches.map((match) => (
          <MatchRow key={match.id} match={match} now={now} />
        ))}
      </ul>
    </div>
  );
}

function MatchRow({ match, now }: { match: Match; now: number }) {
  const outcome = outcomeOf(match);
  const competition = competitionType(match.competition);
  const meta = [
    match.homeAway === "home" ? "Home" : "Away",
    competition !== "League" && competition
  ]
    .filter(Boolean)
    .join(" · ");
  const status = outcome ? undefined : rowStatus(match, now);
  const row = (
    <>
      <span className="match-row__date">
        {new Date(match.date).toLocaleDateString("en-GB", {
          weekday: "short",
          day: "numeric",
          month: "short"
        })}
      </span>
      <span className="match-row__main">
        <strong>{match.opponent}</strong>
        <span className="match-row__meta">
          {meta}
          {match.kind === "fixture" && match.venue && (
            <>
              {" "}
              · <Venue match={match} />
            </>
          )}
        </span>
      </span>
      {outcome && (
        <span className="match-row__outcome">
          <span
            className={`result-badge result-badge--${outcome.result.toLowerCase()}`}
          >
            <span aria-hidden="true">{outcome.result[0]}</span>
            <span className="visually-hidden">{outcome.result}</span>
          </span>
          {outcome.score}
        </span>
      )}
      {status && <span className="match-row__status">{status}</span>}
    </>
  );
  return (
    <li className="match-row">
      {hasDetails(match) ? (
        <details>
          <summary>{row}</summary>
          <MatchDetails match={match} />
        </details>
      ) : (
        <div className="match-row__summary">{row}</div>
      )}
    </li>
  );
}

function MatchCard({
  match,
  label,
  expanded,
  onExpand
}: {
  match: Match;
  label: string;
  expanded?: boolean;
  onExpand?: () => void;
}) {
  const isResult = match.kind === "result";
  const detailsId = `${match.id}-statistics`;
  const competition = competitionType(match.competition);
  const location = match.homeAway === "home" ? "Home" : "Away";
  const date = new Date(match.date).toLocaleDateString(undefined, {
    dateStyle: "full"
  });
  const outcome = outcomeOf(match);
  const summary = (
    <>
      <p className="match-label">{label}</p>
      <strong>{match.opponent}</strong>
      {outcome && (
        <span className="match-score">
          <span
            className={`result-badge result-badge--${outcome.result.toLowerCase()}`}
            aria-hidden="true"
          >
            {outcome.result[0]}
          </span>
          {outcome.result} {outcome.score}
        </span>
      )}
      <span className="match-meta" aria-label={`Date: ${date}`}>
        <span className="match-icon" aria-hidden="true">
          📅
        </span>
        {date}
      </span>
      <span className="match-meta" aria-label={`Location: ${location}`}>
        <span className="match-icon" aria-hidden="true">
          {match.homeAway === "home" ? "🏠" : "✈"}
        </span>
        {location}
      </span>
      <span className="match-meta" aria-label={`Competition: ${competition}`}>
        <span className="match-icon" aria-hidden="true">
          {competition === "League"
            ? "🏆"
            : competition === "Cup"
              ? "🥇"
              : "🤝"}
        </span>
        {competition}
      </span>
      {match.kind === "fixture" && match.venue && (
        <span className="match-meta">
          <span className="match-icon" aria-hidden="true">
            📍
          </span>
          <Venue match={match} />
        </span>
      )}
    </>
  );

  return (
    <article
      className={`match-card ${isResult ? "match-card--result" : "match-card--fixture"}`}
    >
      <div className="match-card__summary">
        {summary}
        {/* The button covers the summary so the whole card stays tappable, but screen readers still read the score and date as text. */}
        {hasDetails(match) && (
          <button
            className="match-card__toggle"
            type="button"
            aria-controls={detailsId}
            aria-expanded={expanded}
            onClick={onExpand}
          >
            <span className="visually-hidden">{`${expanded ? "Hide" : "Show"} match details for ${match.opponent}`}</span>
            <span
              className={`match-card__indicator${expanded ? " match-card__indicator--expanded" : ""}`}
              aria-hidden="true"
            >
              v
            </span>
          </button>
        )}
      </div>
      {expanded && <MatchDetails match={match} id={detailsId} />}
    </article>
  );
}

function Venue({ match }: { match: Fixture }) {
  if (!match.venuePostcode) return <>{match.venue}</>;
  const query = encodeURIComponent(`${match.venue}, ${match.venuePostcode}`);
  return (
    <a
      className="venue-link"
      href={`https://www.google.com/maps/search/?api=1&query=${query}`}
      target="_blank"
      rel="noreferrer"
    >
      {match.venue}, {match.venuePostcode}
      <span className="visually-hidden"> (directions, opens Google Maps)</span>
    </a>
  );
}

function MatchDetails({ match, id }: { match: Match; id?: string }) {
  if (match.kind !== "result") return null;
  return (
    <dl id={id} className="match-statistics">
      {match.goalContributions?.map((goal, index) => (
        <div key={`${goal.scorer}-${index}`}>
          <dt aria-label="Goal">⚽</dt>
          <dd>
            {goal.scorer}
            {goal.assist ? ` (${goal.assist})` : ""}
            {goal.detail === "penalty" ? (
              <span className="match-detail">PEN</span>
            ) : goal.detail ? (
              ` (${goal.detail})`
            ) : (
              ""
            )}
          </dd>
        </div>
      ))}
      {match.coachesPlayerOfTheMatch && (
        <div>
          <dt aria-label="Coach's POTM">🏅</dt>
          <dd>{match.coachesPlayerOfTheMatch}</dd>
        </div>
      )}
      {match.parentsPlayersOfTheMatch && (
        <div>
          <dt aria-label="Parent's POTM">⭐</dt>
          <dd>{match.parentsPlayersOfTheMatch.join(", ")}</dd>
        </div>
      )}
    </dl>
  );
}

function hasDetails(match: Match): boolean {
  return (
    match.kind === "result" &&
    Boolean(
      match.goalContributions?.length ||
      match.coachesPlayerOfTheMatch ||
      match.parentsPlayersOfTheMatch?.length
    )
  );
}

function outcomeOf(
  match: Match
): { result: "Won" | "Drew" | "Lost"; score: string } | undefined {
  if (
    match.kind !== "result" ||
    match.status !== "confirmed" ||
    match.teamScore === undefined ||
    match.opponentScore === undefined
  )
    return undefined;
  const result =
    match.teamScore > match.opponentScore
      ? "Won"
      : match.teamScore < match.opponentScore
        ? "Lost"
        : "Drew";
  return { result, score: `${match.teamScore}–${match.opponentScore}` };
}

function rowStatus(match: Match, now: number): string | undefined {
  if (match.status === "postponed") return "Postponed";
  if (match.status === "cancelled") return "Cancelled";
  if (new Date(match.date).getTime() < now) return "Result to come";
  return match.status === "unknown" ? "TBC" : undefined;
}

function competitionType(
  competition: string | undefined
): "League" | "Cup" | "Friendly" {
  const normalized = competition?.toLowerCase();
  if (normalized?.includes("friendly")) return "Friendly";
  if (normalized?.includes("cup")) return "Cup";
  return "League";
}
