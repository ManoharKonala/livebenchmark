# Methodology

LiveBenchmark measures open-source AI and developer tools every day, using the same rules for every project and the
same kind of machine for every run. This file is the contract: if the code and this file disagree, the code is wrong.

Three things are measured:

1. **Health score**: how actively a project is built and maintained, from the GitHub API. Every repo gets one.
2. **Install and startup**: what it costs to install a tool and start it, measured on a GitHub Actions runner.
3. **CPU inference**: how fast LLM runtimes generate text with the same model on the same runner.

Stars are still recorded, but they only describe popularity. They are not part of any score.

Ground rules:

- **No invented numbers.** If a measurement fails, it is shown as missing with the reason, never estimated or filled in.
- **Missing is not zero.** A metric that does not apply to a repo (for example, a repo without issues) is left out of that
  repo's score and the remaining weights are scaled up. It is not counted against the repo.
- **Everything is public.** The scripts are in [`scripts/`](scripts) and [`bench/`](bench), and every raw value is saved in
  [`data/leaderboard.json`](data/leaderboard.json) and [`data/bench.json`](data/bench.json).

## 1. Health score

Runs daily at 00:00 UTC in [`update-leaderboard.yml`](.github/workflows/update-leaderboard.yml)
([`scripts/health.mjs`](scripts/health.mjs)).

| Metric | What is measured | Better | Weight |
|---|---|---|--:|
| Commits | Commits on the default branch in the last 90 days | more | 20 |
| Contributors | Distinct authors of the most recent 100 commits from the last 90 days | more | 15 |
| Issue close rate | Share of issues opened 30–120 days ago that are now closed | higher | 15 |
| PR merge rate | Share of pull requests opened 30–120 days ago that were merged | higher | 15 |
| Release cadence | GitHub releases published in the last 365 days (counted up to 100) | more | 10 |
| Release recency | Days since the latest GitHub release | fewer | 10 |
| Momentum | Average stars gained per day over the last 30 days of our own daily snapshots | more | 15 |

How the score is built:

- Each metric is turned into a **percentile within the repo's category** (0 = lowest in the category, 100 = highest;
  ties share the same value). Scores therefore say how a project compares with its neighbours on this board, not with
  every project on GitHub.
- The **health score** is the weighted average of the percentiles the repo has, from 0 to 100.
- Each category is **ranked by health score**. Ties are broken by stars.

Why these choices:

- The 30–120 day window gives issues and pull requests at least a month to be handled, so new ones are not counted as
  failures.
- Releases are counted up to 100 because some projects publish a build for every commit. Past that point a higher count
  says nothing more about maintenance.
- Momentum only uses snapshots this project has taken itself. It starts empty and appears once there are at least two
  days of data.

Known limits:

- Projects that ship through tags or package registries without GitHub releases score low on both release metrics.
- Archived repos still get a score; it is usually low because nothing is happening, which is accurate.
- Commits pushed directly and squashed merges both count as one commit, so workflow differences affect the commit metric.
- Projects that land changes without GitHub's merge button (Vim applies patches by hand, for example) show a low PR
  merge rate even when contributions are accepted.

## 2. Install and startup

Runs daily at 02:00 UTC in [`bench.yml`](.github/workflows/bench.yml) ([`bench/install_bench.py`](bench/install_bench.py)).
Every tool is measured one after another in the same job, so they share the same runner.

For a **Python package**, the latest release is installed with pip into a fresh virtual environment on Python 3.11, with
the pip cache turned off. Measured:

- **Install size**: disk space the package and its dependencies add, compared with an empty environment.
- **Packages**: how many packages pip installs, including the tool itself.
- **Import time**: median of 5 runs of `python -c "import <module>"`, where the module is the one you build with
  (for example `langchain.agents`, not the near-empty `langchain` package), minus the median time to start Python with nothing
  imported. One unmeasured run comes first.
- **Install time**: how long `pip install` took. It includes downloads, so it is noisier than the other numbers.

For a **prebuilt program**, the Linux x86-64 asset of the newest GitHub release that has one is downloaded and unpacked. Measured:

- **Download size**: the asset's size as reported by GitHub.
- **Install size**: the unpacked size on disk.
- **Start time**: median of 5 runs of the program's `--version` command. One unmeasured run comes first.

## 3. CPU inference

Runs in the same workflow, in its own job ([`bench/inference_bench.py`](bench/inference_bench.py)). All runtimes are
measured one after another on the same runner.

- **Model**: Qwen2.5-0.5B-Instruct. The GGUF runtimes (llama.cpp, Ollama, GPT4All) load the same
  `qwen2.5-0.5b-instruct-q4_k_m.gguf` file. Transformers loads the original weights in full precision on PyTorch CPU,
  because that is how it runs models. That difference is part of what is being compared and is labelled on the board.
- **Prompt**: one fixed instruction, sent as the same raw text (chat template already applied) to every runtime.
- **Settings**: greedy decoding (temperature 0), up to 128 new tokens, 4 threads.
- **Runs**: one warm-up run that loads the model, then 5 measured runs. Medians are reported.
- **Generation speed**: tokens generated after the first one, divided by the time from the first token to the last.
- **Time to first token**: from sending the request to receiving the first token, which includes reading the prompt.
- **Peak memory**: the highest resident memory of the runtime's processes during the measured runs.

Everything is timed by the benchmark client in the same way for every runtime; numbers reported by the runtimes
themselves are not used.

Known limits:

- GitHub's shared runners vary from run to run, typically by 10–20%. The board shows the spread of the 5 runs, and small
  differences should not be read as a ranking.
- Each day's runner may have a different CPU model. It is recorded with the results.
- vLLM is built for GPUs, and GitHub's free runners have none, so its inference is not measured.

## What is not measured, and why

| Repo | Reason |
|---|---|
| AutoGPT, AgentGPT, SuperAGI | Full applications run with Docker, not installable libraries |
| Text Generation WebUI, LocalAI | Applications that download their own backends when they start |
| ChatGLM-6B, Stanford Alpaca | Model and research repos, not tools to install |
| vLLM (inference only) | Needs a GPU |
| IDEs and code editors | Mostly graphical apps with no fair headless startup test; they get the health score only |
