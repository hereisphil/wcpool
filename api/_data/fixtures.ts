// Shared, normalized fixture shape used by the serverless functions and the
// seeded fallback. This keeps the app fully usable before API-Football has
// World Cup 2026 data available.

export type NormalizedMatch = {
  api_fixture_id: number
  home_team: string
  away_team: string
  home_flag: string | null
  away_flag: string | null
  kickoff_time: string
  home_score: number | null
  away_score: number | null
  status: "scheduled" | "live" | "finished"
  stage: string
  group_label: string | null
}

export const SEED_FIXTURES: NormalizedMatch[] = [
  fixture(9001, "Mexico", "🇲🇽", "Poland", "🇵🇱", "2026-06-11T18:00:00Z", 2, 1, "finished", "Group Stage", "Group A"),
  fixture(9002, "Canada", "🇨🇦", "Morocco", "🇲🇦", "2026-06-12T20:00:00Z", 1, 1, "finished", "Group Stage", "Group B"),
  fixture(9003, "United States", "🇺🇸", "Wales", "🏴󠁧󠁢󠁷󠁬󠁳󠁿", "2026-06-13T23:00:00Z", 1, 1, "finished", "Group Stage", "Group C"),
  fixture(9004, "Argentina", "🇦🇷", "Saudi Arabia", "🇸🇦", "2026-06-14T18:00:00Z", 2, 0, "finished", "Group Stage", "Group D"),
  fixture(9005, "Brazil", "🇧🇷", "Serbia", "🇷🇸", "2026-06-15T21:00:00Z", 2, 0, "finished", "Group Stage", "Group G"),
  fixture(9006, "France", "🇫🇷", "Denmark", "🇩🇰", "2026-06-21T18:00:00Z", null, null, "scheduled", "Group Stage", "Group E"),
  fixture(9007, "Spain", "🇪🇸", "Japan", "🇯🇵", "2026-06-21T21:00:00Z", null, null, "scheduled", "Group Stage", "Group F"),
  fixture(9008, "Brazil", "🇧🇷", "Switzerland", "🇨🇭", "2026-06-22T18:00:00Z", null, null, "scheduled", "Group Stage", "Group G"),
  fixture(9009, "Portugal", "🇵🇹", "Uruguay", "🇺🇾", "2026-06-22T21:00:00Z", null, null, "scheduled", "Group Stage", "Group H"),
  fixture(9010, "England", "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "United States", "🇺🇸", "2026-06-23T18:00:00Z", null, null, "scheduled", "Group Stage", "Group C"),
  fixture(9011, "Germany", "🇩🇪", "Croatia", "🇭🇷", "2026-06-23T21:00:00Z", null, null, "scheduled", "Group Stage", "Group E"),
  fixture(9012, "Netherlands", "🇳🇱", "Mexico", "🇲🇽", "2026-06-24T18:00:00Z", null, null, "scheduled", "Group Stage", "Group A"),
  fixture(9013, "Belgium", "🇧🇪", "Morocco", "🇲🇦", "2026-06-24T21:00:00Z", null, null, "scheduled", "Group Stage", "Group B"),
  fixture(9014, "Argentina", "🇦🇷", "Nigeria", "🇳🇬", "2026-06-25T18:00:00Z", null, null, "scheduled", "Group Stage", "Group D"),
  fixture(9015, "Brazil", "🇧🇷", "Germany", "🇩🇪", "2026-07-04T18:00:00Z", null, null, "scheduled", "Round of 16", "R16 Match 1"),
  fixture(9016, "France", "🇫🇷", "Spain", "🇪🇸", "2026-07-05T18:00:00Z", null, null, "scheduled", "Round of 16", "R16 Match 2"),
  fixture(9017, "Argentina", "🇦🇷", "Portugal", "🇵🇹", "2026-07-10T18:00:00Z", null, null, "scheduled", "Quarter-finals", "QF Match 1"),
  fixture(9018, "Netherlands", "🇳🇱", "England", "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "2026-07-11T18:00:00Z", null, null, "scheduled", "Quarter-finals", "QF Match 2"),
]

function fixture(
  id: number,
  home: string,
  homeFlag: string,
  away: string,
  awayFlag: string,
  kickoff: string,
  homeScore: number | null,
  awayScore: number | null,
  status: NormalizedMatch["status"],
  stage: string,
  group: string | null
): NormalizedMatch {
  return {
    api_fixture_id: id,
    home_team: home,
    home_flag: homeFlag,
    away_team: away,
    away_flag: awayFlag,
    kickoff_time: kickoff,
    home_score: homeScore,
    away_score: awayScore,
    status,
    stage,
    group_label: group,
  }
}
