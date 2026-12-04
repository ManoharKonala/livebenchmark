<div align="center">

<a href="https://v0-github-leaderboard-repo.vercel.app"><img src="docs/board.svg" alt="LiveBenchmark board: the top five repos in each category by health score, and CPU inference speed, updated 2026-12-04 13:29 UTC" width="100%"></a>

<a href="https://v0-github-leaderboard-repo.vercel.app"><img alt="Open the live board" src="https://img.shields.io/badge/live%20board-open-ffd21f?style=flat-square&labelColor=0b0c0e"></a>
<a href="https://github.com/ManoharKonala/livebenchmark/actions/workflows/update-leaderboard.yml"><img alt="Daily update status" src="https://github.com/ManoharKonala/livebenchmark/actions/workflows/update-leaderboard.yml/badge.svg"></a>
<a href="https://github.com/ManoharKonala/livebenchmark/actions/workflows/bench.yml"><img alt="Nightly benchmark status" src="https://github.com/ManoharKonala/livebenchmark/actions/workflows/bench.yml/badge.svg"></a>
<img alt="30 repos tracked" src="https://img.shields.io/badge/tracking-30%20repos-f1efe7?style=flat-square&labelColor=0b0c0e">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-f1efe7?style=flat-square&labelColor=0b0c0e"></a>

</div>

# LiveBenchmark

A live benchmark of open-source AI and developer tools. Every night GitHub Actions measures 30 projects three ways:

- **Health score.** How actively each project is built and maintained: commits, contributors, how many issues get
  closed and pull requests merged, how often it releases, and how fast it is gaining stars. Each board is ranked by it.
- **Install and startup.** The latest release is installed fresh on a standard runner, and its install size,
  dependency count and import or start time are measured.
- **CPU inference.** LLM runtimes generate text from the same model, with the same prompt and settings, on the same
  runner, and their speed and memory use are measured.

Stars are shown, but they only measure popularity and are not part of any score. The exact rules are in
[METHODOLOGY.md](METHODOLOGY.md). Nothing is estimated: a failed measurement is shown as missing.

## The boards

<sub>Last updated 2026-12-04 13:29 UTC. Health is 0–100 relative to the other projects on the same board; weights: commits 20, contributors 15, issues closed 15, PRs merged 15, release cadence 10, release recency 10, momentum 15. Commits are from the last 90 days; issues and PRs were opened 30–120 days ago; releases are from the last 365 days.</sub>

<details open>
<summary><b>→ LLM Libraries & Runtimes</b> · 10 repos · led by llama.cpp at 87</summary>

| # | Move | Project | Health | Commits · Issues closed · PRs merged · Releases | Stars | Change | Last push |
|--:|:--:|---|--:|--:|--:|--:|--:|
| 1 | – | **[llama.cpp](https://github.com/ggml-org/llama.cpp)**<br><sub>LLM inference in C/C++</sub> | **87** | 2,167 · 84% · 58% · 100+ | 137,245 | +82 | today |
| 2 | – | **[Transformers](https://github.com/huggingface/transformers)**<br><sub>🤗 Transformers: the model-definition framework for state-of-the-art machine learning mod…</sub> | **78** | 1,336 · 86% · 55% · 54 | 169,622 | +34 | today |
| 3 | – | **[vLLM](https://github.com/vllm-project/vllm)**<br><sub>A high-throughput and memory-efficient inference and serving engine for LLMs</sub> | **76** | 5,944 · 35% · 44% · 32 | 98,192 | +52 | today |
| 4 | – | **[LocalAI](https://github.com/mudler/LocalAI)**<br><sub>LocalAI is the open-source AI engine. Run any model - LLMs, vision, voice, image, video -…</sub> | **75** | 3,850 · 77% · 60% · 52 | 50,685 | +6 | today |
| 5 | – | **[Ollama](https://github.com/ollama/ollama)**<br><sub>Get up and running with Inkling, Kimi, GLM, MiniMax, DeepSeek, gpt-oss, Qwen, Gemma and o…</sub> | **72** | 341 · 51% · 24% · 100+ | 189,099 | +83 | today |
| 6 | – | **[Text Generation WebUI](https://github.com/oobabooga/textgen)**<br><sub>Open-source desktop app for local LLMs. Text, vision, tool-calling, OpenAI/Anthropic-comp…</sub> | **28** | 0 · 14% · 0% · 25 | 47,758 | +1 | 3 mo ago |
| 7 | – | **[FastChat](https://github.com/lm-sys/FastChat)**<br><sub>An open platform for training, serving, and evaluating large language models. Release rep…</sub> | **25** | 0 · 19% · 0% · 0 | 39,550 | 0 | 7 mo ago |
| 8 | – | **[GPT4All](https://github.com/nomic-ai/gpt4all)**<br><sub>GPT4All: Run Local LLMs on Any Device. Open-source and available for commercial use.</sub> | **23** | 0 · 0% · 0% · 0 | 77,334 | +3 | 18 mo ago |
| 9 | – | **[ChatGLM-6B](https://github.com/zai-org/ChatGLM-6B)**<br><sub>ChatGLM-6B: An Open Bilingual Dialogue Language Model \| 开源双语对话语言模型</sub> | **18** | 0 · 17% · 0% · 0 | 40,814 | -5 | 2 y ago |
| 10 | – | **[Stanford Alpaca](https://github.com/tatsu-lab/stanford_alpaca)**<br><sub>Code and documentation to train Stanford's Alpaca models, and generate the data.</sub> | **15** | 0 · 0% · – · 0 | 30,209 | -1 | 2 y ago |

</details>

<details>
<summary><b>→ AI Agents & Frameworks</b> · 10 repos · led by LangChain at 81</summary>

| # | Move | Project | Health | Commits · Issues closed · PRs merged · Releases | Stars | Change | Last push |
|--:|:--:|---|--:|--:|--:|--:|--:|
| 1 | – | **[LangChain](https://github.com/langchain-ai/langchain)**<br><sub>The agent engineering platform.</sub> | **81** | 599 · 61% · 42% · 100+ | 150,385 | +25 | today |
| 2 | – | **[AutoGPT](https://github.com/Significant-Gravitas/AutoGPT)**<br><sub>AutoGPT gives you a team of AI experts for research, content, sales, and operations. Use…</sub> | **80** | 2,014 · 74% · 73% · 51 | 188,274 | +3 | today |
| 3 | – | **[CrewAI](https://github.com/crewAIInc/crewAI)**<br><sub>Framework for orchestrating role-playing, autonomous AI agents. By fostering collaborativ…</sub> | **80** | 504 · 73% · 30% · 100+ | 61,499 | +17 | today |
| 4 | – | **[LangGraph](https://github.com/langchain-ai/langgraph)**<br><sub>Build resilient agents.</sub> | **70** | 286 · 38% · 36% · 100+ | 45,817 | +32 | today |
| 5 | – | **[Semantic Kernel](https://github.com/microsoft/semantic-kernel)**<br><sub>Integrate cutting-edge LLM technology quickly and easily into your apps</sub> | **61** | 159 · 51% · 42% · 36 | 28,833 | 0 | 2 d ago |
| 6 | – | **[MetaGPT](https://github.com/FoundationAgents/MetaGPT)**<br><sub>🌟 The Multi-Agent Framework: First AI Software Company, Towards Natural Language Program…</sub> | **35** | 0 · 68% · 0% · 0 | 71,572 | +5 | 10 mo ago |
| 7 | – | **[AutoGen](https://github.com/microsoft/autogen)** <sub>`archived`</sub><br><sub>A programming framework for agentic AI</sub> | **29** | 3 · 12% · 0% · 0 | 61,965 | -5 | 22 d ago |
| 8 | – | **[SuperAGI](https://github.com/TransformerOptimus/SuperAGI)**<br><sub><⚡️> SuperAGI - A dev-first open source autonomous AI agent framework. Enabling developer…</sub> | **24** | 0 · 11% · 0% · 0 | 17,760 | +5 | 22 mo ago |
| 9 | – | **[AgentGPT](https://github.com/reworkd/AgentGPT)** <sub>`archived`</sub><br><sub>🤖 Assemble, configure, and deploy autonomous AI Agents in your browser.</sub> | **20** | 0 · – · – · 0 | 36,269 | +1 | 19 mo ago |
| 10 | – | **[BabyAGI](https://github.com/yoheinakajima/babyagi)** | **13** | 0 · 0% · 0% · 0 | 22,363 | -1 | 10 mo ago |

</details>

<details>
<summary><b>→ IDEs & Code Editors</b> · 10 repos · led by Zed at 82</summary>

| # | Move | Project | Health | Commits · Issues closed · PRs merged · Releases | Stars | Change | Last push |
|--:|:--:|---|--:|--:|--:|--:|--:|
| 1 | – | **[Zed](https://github.com/zed-industries/zed)**<br><sub>Code at the speed of thought – Zed is a high-performance, multiplayer code editor from th…</sub> | **82** | 1,321 · 56% · 59% · 100+ | 96,374 | +58 | today |
| 2 | – | **[Neovim](https://github.com/neovim/neovim)**<br><sub>Vim-fork focused on extensibility and usability</sub> | **81** | 964 · 64% · 74% · 12 | 104,232 | +41 | today |
| 3 | – | **[Visual Studio Code](https://github.com/microsoft/vscode)**<br><sub>Visual Studio Code</sub> | **80** | 8,521 · 62% · 73% · 71 | 195,749 | +22 | today |
| 4 | – | **[Kakoune](https://github.com/mawww/kakoune)**<br><sub>mawww's experiment for a better code editor</sub> | **54** | 62 · 31% · 76% · 2 | 11,165 | +1 | 9 d ago |
| 5 | – | **[Vim](https://github.com/vim/vim)**<br><sub>The official Vim repository</sub> | **45** | 597 · 82% · 0% · 0 | 41,402 | 0 | today |
| 6 | – | **[Micro](https://github.com/micro-editor/micro)**<br><sub>A modern and intuitive terminal-based text editor</sub> | **42** | 33 · 36% · 29% · 2 | 30,084 | +20 | today |
| 7 | – | **[Helix](https://github.com/helix-editor/helix)**<br><sub>A post-modern modal text editor.</sub> | **35** | 107 · 23% · 4% · 0 | 47,249 | +37 | 4 d ago |
| 8 | – | **[Lapce](https://github.com/lapce/lapce)**<br><sub>Lightning-fast and Powerful Code Editor written in Rust</sub> | **30** | 17 · 13% · 38% · 2 | 39,162 | -1 | 5 d ago |
| 9 | – | **[Xi Editor](https://github.com/xi-editor/xi-editor)**<br><sub>A modern editor with a backend written in Rust.</sub> | **28** | 0 · 100% · – · 0 | 19,790 | 0 | 2 y ago |
| 10 | – | **[Atom](https://github.com/atom/atom)** <sub>`archived`</sub><br><sub>:atom: The hackable text editor</sub> | **8** | 0 · – · – · 0 | 60,665 | -2 | 3 y ago |

</details>

## Measured on a GitHub runner

### CPU inference

Qwen2.5-0.5B-Instruct, the same prompt for every runtime, 128 new tokens, 4 threads. Medians of 5 runs; measured 2026-12-04 on Intel(R) Xeon(R) 6975P-C, 4 cores.

| Runtime | Version | Model format | Tokens / s | Spread | First token | Peak memory |
|---|---|---|--:|--:|--:|--:|
| **Ollama** | `v0.40.21` | GGUF Q4_K_M | **38.9** | 38.4–39 | 157 ms | 637 MB |
| **GPT4All** | `2.8.2` | GGUF Q4_K_M | **35.5** | 35.3–35.8 | 735 ms | 588 MB |
| **Transformers** | `5.26.0` | safetensors, full precision (float32) | **13.4** | 13.3–13.5 | 170 ms | 2,399 MB |
| **llama.cpp** | – | – | – | – | – | not measured: RuntimeError: no asset matching ^llama-.*-bin-ubuntu-x64\.(zip\|tar\.gz)$ in ggm… |

### Install and startup

Latest release, fresh install (Python 3.11 with pip, or the official Linux build). Measured 2026-12-04 on AMD EPYC 9V45 96-Core Processor, 4 cores.

| Tool | Installs as | Version | Install size | Packages | Import / start time |
|---|---|---|--:|--:|--:|
| **AutoGen** | `pip install autogen-agentchat` | `0.7.5` | 35 MB | 11 | 27 ms |
| **LangGraph** | `pip install langgraph` | `1.2.25` | 70 MB | 38 | 443 ms |
| **LangChain** | `pip install langchain` | `1.5.2` | 71 MB | 39 | 0 ms |
| **FastChat** | `pip install fschat` | `0.2.36` | 142 MB | 47 | 0 ms |
| **GPT4All** | `pip install gpt4all` | `2.8.2` | 215 MB | 7 | 81 ms |
| **Transformers** | `pip install transformers` | `5.26.0` | 263 MB | 33 | 484 ms |
| **Semantic Kernel** | `pip install semantic-kernel` | `1.47.0` | 468 MB | 95 | 991 ms |
| **BabyAGI** | `pip install babyagi` | `0.1.4` | 637 MB | 77 | 3,233 ms |
| **CrewAI** | `pip install crewai` | `1.15.49` | 738 MB | 120 | 1,664 ms |
| **Ollama** | `ollama` | `v0.40.21` | 2,585 MB | – | 8 ms |
| **vLLM** | `pip install vllm` | `0.34.0` | 9,333 MB | 197 | 1,243 ms |
| **MetaGPT** | `metagpt` | – | – | – | not measured: exit 1: │ exit code: 1 \| ╰─> See above for output. \| note: This error originate… |
| **llama.cpp** | `llama-cli` | – | – | – | not measured: RuntimeError: no asset matching ^llama-.*-bin-ubuntu-x64\.(zip\|tar\.gz)$ in ggm… |

<details>
<summary>Not measured, and why</summary>

- **AutoGPT**: A full application run with Docker, not an installable library
- **AgentGPT**: A full application run with Docker, not an installable library
- **SuperAGI**: A full application run with Docker, not an installable library
- **Text Generation WebUI**: An application that downloads its own backends when it starts
- **LocalAI**: An application that downloads its own backends when it starts
- **ChatGLM-6B**: A model repo, not a tool to install
- **Stanford Alpaca**: A research repo, not a tool to install
- **vLLM inference**: needs a GPU; GitHub's free runners are CPU only
- **IDEs and code editors**: mostly graphical apps with no fair headless test, so health score only

</details>

## How it works

1. [`data/repos.json`](data/repos.json) lists the tracked repos by category, and [`bench/targets.json`](bench/targets.json) says how each tool is installed.
2. At 00:00 UTC [a workflow](.github/workflows/update-leaderboard.yml) runs [`scripts/update.mjs`](scripts/update.mjs): it reads every repo from the GitHub API, scores its health ([`scripts/health.mjs`](scripts/health.mjs)) and saves the result, with 90 days of history, to [`data/leaderboard.json`](data/leaderboard.json).
3. At 02:00 UTC [the benchmark workflow](.github/workflows/bench.yml) installs and runs the tools ([`bench/`](bench)) and saves the results to [`data/bench.json`](data/bench.json).
4. If a measurement fails, the last real value is kept and marked as cached. If more than 30% of the GitHub requests fail, nothing is saved and the run fails visibly.
5. This README, the [board image](docs/board.svg) and the [website](https://v0-github-leaderboard-repo.vercel.app) are all built from those two data files.

## Run it yourself

```bash
pnpm install
GITHUB_TOKEN=<a token with no scopes> pnpm refresh     # health scores, board image and README
python bench/install_bench.py --out install.json        # install and startup (Linux)
pip install psutil && python bench/inference_bench.py --out inference.json
pnpm dev                                               # site on http://localhost:3000
```

Want a repo added or measured differently? Edit `data/repos.json` or `bench/targets.json` and open a pull request.

---

<sub>Built and maintained by [Manohar Konala](https://github.com/ManoharKonala) · [MIT License](LICENSE).</sub>
