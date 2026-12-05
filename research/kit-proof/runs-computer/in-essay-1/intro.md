# Why do schedulers keep fixing the schedule by hand?

People who do the scheduling for a team rarely trust the tool they were given. They keep a spreadsheet open beside it and fix conflicts by hand. I redesigned a small scheduling tool, built for one person, to see why. The old version wanted every constraint up front, then failed without naming the one that broke. The new one shows the clash as it happens and lets you move things directly.

Still open: what the tool should do when two constraints cannot both be met and only a person can decide.
