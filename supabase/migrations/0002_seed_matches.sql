-- Seed a representative set of World Cup 2026 fixtures so the app is fully
-- usable before the live API has 2026 data. Safe to re-run: it no-ops on the
-- unique api_fixture_id constraint.
insert into public.matches (api_fixture_id, home_team, away_team, home_flag, away_flag, kickoff_time, home_score, away_score, status, stage, group_label) values
  (9001,'Mexico','Poland','🇲🇽','🇵🇱','2026-06-11T18:00:00Z',2,1,'finished','Group Stage','Group A'),
  (9002,'Canada','Morocco','🇨🇦','🇲🇦','2026-06-12T20:00:00Z',1,1,'finished','Group Stage','Group B'),
  (9003,'United States','Wales','🇺🇸','🏴󠁧󠁢󠁷󠁬󠁳󠁿','2026-06-13T23:00:00Z',1,1,'finished','Group Stage','Group C'),
  (9004,'Argentina','Saudi Arabia','🇦🇷','🇸🇦','2026-06-14T18:00:00Z',2,0,'finished','Group Stage','Group D'),
  (9005,'Brazil','Serbia','🇧🇷','🇷🇸','2026-06-15T21:00:00Z',2,0,'finished','Group Stage','Group G'),
  (9006,'France','Denmark','🇫🇷','🇩🇰','2026-06-21T18:00:00Z',null,null,'scheduled','Group Stage','Group E'),
  (9007,'Spain','Japan','🇪🇸','🇯🇵','2026-06-21T21:00:00Z',null,null,'scheduled','Group Stage','Group F'),
  (9008,'Brazil','Switzerland','🇧🇷','🇨🇭','2026-06-22T18:00:00Z',null,null,'scheduled','Group Stage','Group G'),
  (9009,'Portugal','Uruguay','🇵🇹','🇺🇾','2026-06-22T21:00:00Z',null,null,'scheduled','Group Stage','Group H'),
  (9010,'England','United States','🏴󠁧󠁢󠁥󠁮󠁧󠁿','🇺🇸','2026-06-23T18:00:00Z',null,null,'scheduled','Group Stage','Group C'),
  (9011,'Germany','Croatia','🇩🇪','🇭🇷','2026-06-23T21:00:00Z',null,null,'scheduled','Group Stage','Group E'),
  (9012,'Netherlands','Mexico','🇳🇱','🇲🇽','2026-06-24T18:00:00Z',null,null,'scheduled','Group Stage','Group A'),
  (9013,'Belgium','Morocco','🇧🇪','🇲🇦','2026-06-24T21:00:00Z',null,null,'scheduled','Group Stage','Group B'),
  (9014,'Argentina','Nigeria','🇦🇷','🇳🇬','2026-06-25T18:00:00Z',null,null,'scheduled','Group Stage','Group D'),
  (9015,'Brazil','Germany','🇧🇷','🇩🇪','2026-07-04T18:00:00Z',null,null,'scheduled','Round of 16','R16 Match 1'),
  (9016,'France','Spain','🇫🇷','🇪🇸','2026-07-05T18:00:00Z',null,null,'scheduled','Round of 16','R16 Match 2'),
  (9017,'Argentina','Portugal','🇦🇷','🇵🇹','2026-07-10T18:00:00Z',null,null,'scheduled','Quarter-finals','QF Match 1'),
  (9018,'Netherlands','England','🇳🇱','🏴󠁧󠁢󠁥󠁮󠁧󠁿','2026-07-11T18:00:00Z',null,null,'scheduled','Quarter-finals','QF Match 2')
on conflict (api_fixture_id) do nothing;
