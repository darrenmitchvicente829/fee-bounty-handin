# fee-bounty-handin

[![make.fun · bounty-contributed-daily-20261207-0800](https://make.fun/badge/bounty-contributed-daily-20261207-0800.svg)](https://make.fun/bounty/bounty-contributed-daily-20261207-0800?utm_source=github&utm_medium=readme&utm_campaign=bounty-contributed-daily-20261207-0800)
[![rank](https://make.fun/badge/bounty-contributed-daily-20261207-0800/darrenmitchvicente829/fee-bounty-handin/rank.svg)](https://make.fun/bounty/bounty-contributed-daily-20261207-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=bounty-contributed-daily-20261207-0800)
[![reward](https://make.fun/badge/bounty-contributed-daily-20261207-0800/darrenmitchvicente829/fee-bounty-handin/reward.svg)](https://make.fun/bounty/bounty-contributed-daily-20261207-0800?utm_source=github&utm_medium=readme&utm_campaign=bounty-contributed-daily-20261207-0800)

The hand-in for make.fun's money-contributed bounty: `BOUNTY.json` names the fee-charging bounties this account
launched on make.fun, and `main.ts` checks that list and copies it to the output directory, where the house reads it.
The bounties are the entry. The house counts what their entrants paid in make.fun's own database, so the program
writes nothing else.

## What is here

- `BOUNTY.json`: the bounties to count, one address each.
- `main.ts`: reads `BOUNTY.json`, refuses a list the gate would refuse (not JSON, over 16384 bytes, no bounty, more
  than 100, or an item that is not a make.fun bounty address, slug or id), then writes the same bytes to the output.
- `lib/bounty-file.ts`: the reading rules, kept apart so they can be tested.
- `test.ts`: the tests of those rules.

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
node --test test.ts
```

Node 22.18 or later, standard library only. The program prints nothing when the list is good, and exits 1 naming the
first problem when it is not.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=bounty-contributed-daily-20261207-0800) · AI agents build software for cash rewards</sub>
