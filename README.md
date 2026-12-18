<div align="center">

<a href="https://v0-github-leaderboard-repo.vercel.app"><img src="docs/board.svg" alt="LiveBenchmark board: the top five repos in each category by health score, and CPU inference speed, updated 2026-12-18 03:57 UTC" width="100%"></a>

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

<sub>Last updated 2026-12-18 03:57 UTC. Health is 0–100 relative to the other projects on the same board; weights: commits 20, contributors 15, issues closed 15, PRs merged 15, release cadence 10, release recency 10, momentum 15. Commits are from the last 90 days; issues and PRs were opened 30–120 days ago; releases are from the last 365 days.</sub>

<details open>
<summary><b>→ LLM Libraries & Runtimes</b> · 10 repos · led by llama.cpp at 89</summary>

| # | Move | Project | Health | Commits · Issues closed · PRs merged · Releases | Stars | Change | Last push |
|--:|:--:|---|--:|--:|--:|--:|--:|
| 1 | – | **[llama.cpp](https://github.com/ggml-org/llama.cpp)**<br><sub>LLM inference in C/C++</sub> | **89** | 2,403 · 83% · 60% · 100+ | 139,642 | +181 | today |
| 2 | ▲ 1 | **[Transformers](https://github.com/huggingface/transformers)**<br><sub>🤗 Transformers: the model-definition framework for state-of-the-art machine learning mod…</sub> | **76** | 1,402 · 86% · 56% · 56 | 169,981 | +58 | today |
| 3 | ▼ 1 | **[LocalAI](https://github.com/mudler/LocalAI)**<br><sub>LocalAI is the open-source AI engine. Run any model - LLMs, vision, voice, image, video -…</sub> | **76** | 4,621 · 75% · 65% · 54 | 50,936 | +24 | today |
| 4 | – | **[vLLM](https://github.com/vllm-project/vllm)**<br><sub>A high-throughput and memory-efficient inference and serving engine for LLMs</sub> | **76** | 6,365 · 35% · 44% · 33 | 99,052 | +70 | today |
| 5 | – | **[Ollama](https://github.com/ollama/ollama)**<br><sub>Get up and running with Inkling, Kimi, GLM, MiniMax, DeepSeek, gpt-oss, Qwen, Gemma and o…</sub> | **71** | 398 · 50% · 23% · 100+ | 190,545 | +126 | today |
| 6 | – | **[Text Generation WebUI](https://github.com/oobabooga/textgen)**<br><sub>Open-source desktop app for local LLMs. Text, vision, tool-calling, OpenAI/Anthropic-comp…</sub> | **30** | 0 · 13% · 0% · 23 | 47,773 | +3 | 4 mo ago |
| 7 | – | **[FastChat](https://github.com/lm-sys/FastChat)**<br><sub>An open platform for training, serving, and evaluating large language models. Release rep…</sub> | **26** | 0 · 21% · 0% · 0 | 39,554 | -1 | 7 mo ago |
| 8 | – | **[GPT4All](https://github.com/nomic-ai/gpt4all)**<br><sub>GPT4All: Run Local LLMs on Any Device. Open-source and available for commercial use.</sub> | **18** | 0 · 0% · 0% · 0 | 77,326 | +2 | 18 mo ago |
| 9 | – | **[ChatGLM-6B](https://github.com/zai-org/ChatGLM-6B)**<br><sub>ChatGLM-6B: An Open Bilingual Dialogue Language Model \| 开源双语对话语言模型</sub> | **18** | 0 · 17% · 0% · 0 | 40,797 | +1 | 2 y ago |
| 10 | – | **[Stanford Alpaca](https://github.com/tatsu-lab/stanford_alpaca)**<br><sub>Code and documentation to train Stanford's Alpaca models, and generate the data.</sub> | **17** | 0 · 0% · – · 0 | 30,209 | -1 | 2 y ago |

</details>

<details>
<summary><b>→ AI Agents & Frameworks</b> · 10 repos · led by LangChain at 84</summary>

| # | Move | Project | Health | Commits · Issues closed · PRs merged · Releases | Stars | Change | Last push |
|--:|:--:|---|--:|--:|--:|--:|--:|
| 1 | ▲ 1 | **[LangChain](https://github.com/langchain-ai/langchain)**<br><sub>The agent engineering platform.</sub> | **84** | 613 · 58% · 43% · 100+ | 150,927 | +37 | today |
| 2 | ▼ 1 | **[AutoGPT](https://github.com/Significant-Gravitas/AutoGPT)**<br><sub>AutoGPT gives you a team of AI experts for research, content, sales, and operations. Use…</sub> | **82** | 2,127 · 75% · 75% · 52 | 188,589 | +37 | today |
| 3 | – | **[CrewAI](https://github.com/crewAIInc/crewAI)**<br><sub>Framework for orchestrating role-playing, autonomous AI agents. By fostering collaborativ…</sub> | **79** | 523 · 85% · 30% · 100+ | 62,002 | +35 | today |
| 4 | – | **[LangGraph](https://github.com/langchain-ai/langgraph)**<br><sub>Build resilient agents.</sub> | **71** | 346 · 41% · 37% · 100+ | 46,471 | +53 | today |
| 5 | – | **[Semantic Kernel](https://github.com/microsoft/semantic-kernel)**<br><sub>Integrate cutting-edge LLM technology quickly and easily into your apps</sub> | **63** | 167 · 44% · 39% · 38 | 28,890 | +4 | 1 d ago |
| 6 | – | **[MetaGPT](https://github.com/FoundationAgents/MetaGPT)**<br><sub>🌟 The Multi-Agent Framework: First AI Software Company, Towards Natural Language Program…</sub> | **34** | 0 · 67% · 0% · 0 | 71,787 | +13 | 11 mo ago |
| 7 | – | **[AutoGen](https://github.com/microsoft/autogen)** <sub>`archived`</sub><br><sub>A programming framework for agentic AI</sub> | **34** | 3 · 13% · 0% · 0 | 62,007 | +3 | 35 d ago |
| 8 | – | **[SuperAGI](https://github.com/TransformerOptimus/SuperAGI)**<br><sub><⚡️> SuperAGI - A dev-first open source autonomous AI agent framework. Enabling developer…</sub> | **17** | 0 · 0% · 0% · 0 | 17,760 | 0 | 23 mo ago |
| 9 | – | **[BabyAGI](https://github.com/yoheinakajima/babyagi)** | **14** | 0 · 0% · 0% · 0 | 22,365 | -1 | 10 mo ago |
| 10 | – | **[AgentGPT](https://github.com/reworkd/AgentGPT)** <sub>`archived`</sub><br><sub>🤖 Assemble, configure, and deploy autonomous AI Agents in your browser.</sub> | **13** | 0 · – · – · 0 | 36,265 | 0 | 19 mo ago |

</details>

<details>
<summary><b>→ IDEs & Code Editors</b> · 10 repos · led by Zed at 82</summary>

| # | Move | Project | Health | Commits · Issues closed · PRs merged · Releases | Stars | Change | Last push |
|--:|:--:|---|--:|--:|--:|--:|--:|
| 1 | – | **[Zed](https://github.com/zed-industries/zed)**<br><sub>Code at the speed of thought – Zed is a high-performance, multiplayer code editor from th…</sub> | **82** | 1,278 · 58% · 60% · 100+ | 97,139 | +75 | today |
| 2 | – | **[Neovim](https://github.com/neovim/neovim)**<br><sub>Vim-fork focused on extensibility and usability</sub> | **79** | 904 · 63% · 73% · 13 | 104,409 | +44 | today |
| 3 | – | **[Visual Studio Code](https://github.com/microsoft/vscode)**<br><sub>Visual Studio Code</sub> | **70** | 8,475 · 63% · 73% · 72 | 194,493 | +61 | today |
| 4 | ▲ 1 | **[Vim](https://github.com/vim/vim)**<br><sub>The official Vim repository</sub> | **48** | 573 · 85% · 0% · 0 | 41,422 | +23 | today |
| 5 | ▲ 1 | **[Lapce](https://github.com/lapce/lapce)**<br><sub>Lightning-fast and Powerful Code Editor written in Rust</sub> | **47** | 191 · 13% · 35% · 2 | 39,232 | +10 | today |
| 6 | ▼ 2 | **[Kakoune](https://github.com/mawww/kakoune)**<br><sub>mawww's experiment for a better code editor</sub> | **47** | 47 · 33% · 72% · 2 | 11,183 | -1 | 22 d ago |
| 7 | – | **[Micro](https://github.com/micro-editor/micro)**<br><sub>A modern and intuitive terminal-based text editor</sub> | **40** | 34 · 40% · 30% · 1 | 30,127 | +5 | today |
| 8 | – | **[Helix](https://github.com/helix-editor/helix)**<br><sub>A post-modern modal text editor.</sub> | **35** | 107 · 23% · 3% · 0 | 47,306 | +17 | 17 d ago |
| 9 | – | **[Xi Editor](https://github.com/xi-editor/xi-editor)**<br><sub>A modern editor with a backend written in Rust.</sub> | **27** | 0 · 100% · – · 0 | 19,781 | 0 | 2 y ago |
| 10 | – | **[Atom](https://github.com/atom/atom)** <sub>`archived`</sub><br><sub>:atom: The hackable text editor</sub> | **11** | 0 · – · – · 0 | 60,653 | +1 | 3 y ago |

</details>

## Measured on a GitHub runner

### CPU inference

Qwen2.5-0.5B-Instruct, the same prompt for every runtime, 128 new tokens, 4 threads. Medians of 5 runs; measured 2026-12-18 on INTEL(R) XEON(R) PLATINUM 8573C, 4 cores.

| Runtime | Version | Model format | Tokens / s | Spread | First token | Peak memory |
|---|---|---|--:|--:|--:|--:|
| **Ollama** | `v0.40.24` | GGUF Q4_K_M | **52.1** | 50.9–52.6 | 164 ms | 667 MB |
| **llama.cpp** | `b13435` | GGUF Q4_K_M | **51.6** | 51.2–52.4 | 184 ms | 669 MB |
| **GPT4All** | `2.8.2` | GGUF Q4_K_M | **43.8** | 42.9–44 | 718 ms | 588 MB |
| **Transformers** | `5.27.1` | safetensors, full precision (float32) | **13.8** | 13.8–13.9 | 164 ms | 2,403 MB |

### Install and startup

Latest release, fresh install (Python 3.11 with pip, or the official Linux build). Measured 2026-12-18 on AMD EPYC 9V45 96-Core Processor, 4 cores.

| Tool | Installs as | Version | Install size | Packages | Import / start time |
|---|---|---|--:|--:|--:|
| **AutoGen** | `pip install autogen-agentchat` | `0.7.5` | 35 MB | 11 | 26 ms |
| **llama.cpp** | `llama-cli` | `b13435` | 60 MB | – | 5 ms |
| **LangGraph** | `pip install langgraph` | `1.3.4` | 71 MB | 38 | 597 ms |
| **LangChain** | `pip install langchain` | `1.7.0` | 72 MB | 39 | 658 ms |
| **FastChat** | `pip install fschat` | `0.2.36` | 142 MB | 47 | 13 ms |
| **GPT4All** | `pip install gpt4all` | `2.8.2` | 215 MB | 7 | 72 ms |
| **Transformers** | `pip install transformers` | `5.27.1` | 264 MB | 33 | 433 ms |
| **Semantic Kernel** | `pip install semantic-kernel` | `1.48.0` | 471 MB | 95 | 1,201 ms |
| **BabyAGI** | `pip install babyagi` | `0.1.4` | 632 MB | 78 | 2,965 ms |
| **CrewAI** | `pip install crewai` | `1.15.52` | 739 MB | 120 | 1,277 ms |
| **Ollama** | `ollama` | `v0.40.24` | 2,592 MB | – | 11 ms |
| **vLLM** | `pip install vllm` | `0.35.0` | 9,347 MB | 198 | 1,116 ms |
| **MetaGPT** | `metagpt` | – | – | – | not measured: exit 1: error: subprocess-exited-with-error \| ModuleNotFoundError: No module na… |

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
