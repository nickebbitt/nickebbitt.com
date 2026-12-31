import type { Standings } from "../../data/schema";
import { DataStatus } from "../shared/data-status";

export function StandingsSection({ standings }: { standings: Standings }) {
  return (
    <section aria-labelledby="standings-heading">
      <h2 id="standings-heading">League table</h2>
      {standings.entries.length === 0 ? (
        <DataStatus
          status={standings.status}
          message={
            standings.statusMessage ??
            "A current league table has not been published."
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="league-table">
            <thead>
              <tr>
                <th>Pos</th>
                <th>Team</th>
                <th>P</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody>
              {standings.entries.map((entry) => (
                <tr
                  key={entry.position}
                  className={entry.isUnder13s ? "team-row" : undefined}
                >
                  <td>{entry.position}</td>
                  <td>{entry.teamName}</td>
                  <td>{entry.played}</td>
                  <td>{entry.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
