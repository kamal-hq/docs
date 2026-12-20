import type { ProjectDocumentation } from '../docs'

export const rlGridworldDocs: ProjectDocumentation = {
  slug: 'rl-gridworld-qlearning',
  updatedLabel: 'RELEASE v0.2.0',
  pages: [
    {
      id: 'introduction',
      label: 'Architecture & Dual Stack',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '6 MIN READ',
      title: 'Grid World RL Studio',
      subtitle: 'Configurable Tabular Reinforcement Learning Lab (v0.2.0)',
      lead: 'A modular tabular Reinforcement Learning suite implementing Q-Learning, SARSA, and Double Q-Learning for configurable 2D Grid World environments with obstacles, hazards, portal shortcuts, and stochastic slip noise—paired with a live React 19 + TypeScript browser laboratory.',
      sections: [
        {
          id: 'dual-stack-topology',
          title: 'Python experimentation package + browser RL lab',
          blocks: [
            {
              type: 'callout',
              variant: 'note',
              title: 'LIVE INTERACTIVE LAB',
              text: 'Paint custom maps, train agents step-by-step or at full speed, inspect per-cell Q-values, and run side-by-side benchmarks directly in the browser at https://rl-gridworld-qlearning.vercel.app/.',
            },
            {
              type: 'paragraph',
              text: 'Grid World RL Studio pairs a reproducible Python package (gridworld/) and CLI experiment runner (run_experiments.py) with a 100% client-side TypeScript engine (web/src/rl/engine.ts) deployed on Vercel. Both runtimes share an identical JSON map contract so environments built in the browser run verbatim in Python and vice versa:',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'Three Tabular RL Algorithms',
                  body: 'Compare off-policy Q-Learning, on-policy risk-aware SARSA, and dual-estimator Double Q-Learning under identical seeds and slip probabilities.',
                },
                {
                  num: '02',
                  title: '1:1 Python <-> Browser Map Parity',
                  body: 'Both gridworld/env.py (GridWorld.from_dict) and web/src/rl/engine.ts (parseMapJson / exportMapJson) consume the exact same JSON schema and BFS reachability checks.',
                },
                {
                  num: '03',
                  title: 'Zero-Backend Interactive Studio',
                  body: 'Seeded Mulberry32 PRNG drives deterministic training, animated greedy rollouts, Q-table inspection, and algorithm benchmarks entirely in browser memory.',
                },
              ],
            },
            {
              type: 'table',
              columns: ['SUBSYSTEM', 'LOCATION', 'RUNTIME STACK', 'RESPONSIBILITY'],
              rows: [
                ['Environment Core', 'gridworld/env.py', 'Python 3.10+, NumPy', '0-based 2D GridWorld with walls, hazards, portals, perpendicular slip_prob, and BFS validate()'],
                ['RL Agents & Loop', 'gridworld/agent.py, train.py', 'Python 3.10+, NumPy', 'QLearningAgent, SarsaAgent, DoubleQLearningAgent, unified train(), and deterministic greedy_rollout()'],
                ['Exports & Plots', 'gridworld/io.py, visualize.py, run_experiments.py', 'Matplotlib, NumPy, JSON/CSV', 'CLI runner (--algo compare, --alphas sweeps) writing .npy, .csv, .json, and text/quiver policy heatmaps'],
                ['Map Presets', 'maps/*.json', 'JSON Schema', 'Four canonical environments: open_5x5, default_6x6, maze_8x8, and cliff_5x10'],
                ['Browser RL Engine', 'web/src/rl/engine.ts, storage.ts, plotExport.ts', 'TypeScript, Mulberry32 PRNG', 'Client-side mirror of GridWorldEnv, agents, benchmarks, JSON import/export, and local storage'],
                ['Interactive Studio UI', 'web/src/App.tsx, components/', 'React 19, Vite 8, Tailwind v4, Lucide', 'Playground, Compare, and Q-Table & Math tabs plus LegalModal with Clear Local Data'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'environment-mechanics',
      label: 'GridWorld & Slip Physics',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '7 MIN READ',
      title: 'Grid World RL Studio',
      subtitle: 'Step Transition Precedence, Portals & BFS Reachability',
      lead: 'Walkthrough of gridworld/env.py: exact action deltas, stochastic perpendicular slip physics, reward precedence, and compile-time reachability validation.',
      sections: [
        {
          id: 'step-precedence',
          title: 'Coordinate system & 7-step transition precedence (gridworld/env.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'GridWorld uses 0-based (row, col) coordinates flattened via r * cols + c and four canonical actions: 0 = UP (-1, 0), 1 = DOWN (1, 0), 2 = RIGHT (0, 1), 3 = LEFT (0, -1). On construction, validate() checks grid bounds, slip_prob in [0.0, 1.0), non-overlapping start/goal/obstacle/hazard tiles, portal endpoints, and BFS goal reachability.',
            },
            {
              type: 'list',
              items: [
                { title: '1. Already at goal', detail: 'Returns (state, 0.0, True) immediately without applying slip or step penalties.' },
                { title: '2. Stochastic perpendicular slip', detail: 'With probability slip_prob, replaces the chosen action with a uniformly random perpendicular action (UP/DOWN <-> LEFT/RIGHT).' },
                { title: '3. Out-of-bounds or obstacle', detail: 'Agent remains in its current cell and receives step_reward (default -1.0).' },
                { title: '4. Portal teleportation', detail: 'Landing on a portal source jumps to dst with the configured portal reward; sets done = True if dst == goal.' },
                { title: '5. Hazard tile', detail: 'Applies hazard_reward (default -20.0) and sets done = hazard_terminal (default True).' },
                { title: '6. Goal tile', detail: 'Applies goal_reward (default +10.0) and terminates the episode with done = True.' },
                { title: '7. Standard empty step', detail: 'Moves to nxt with step_reward (-1.0) and done = False.' },
              ],
            },
            {
              type: 'code',
              language: 'python',
              filename: 'gridworld/env.py (step & _is_goal_reachable excerpt)',
              code: `effective_action = int(action)\nif self.slip_prob > 0.0 and self.rng.random() < self.slip_prob:\n    perp = self._PERPENDICULAR[effective_action]\n    effective_action = int(perp[int(self.rng.integers(0, 2))])\n\ndr, dc = self.ACTION_DELTAS[effective_action]\nnxt = (self.agent_pos[0] + dr, self.agent_pos[1] + dc)\n\nif not self._in_bounds(nxt) or nxt in self.obstacles:\n    return self.to_state(self.agent_pos), self.step_reward, False\n\nif nxt in self.portals:\n    dst, portal_reward = self.portals[nxt]\n    self.agent_pos = dst\n    return self.to_state(self.agent_pos), portal_reward, (self.agent_pos == self.goal)\n\nself.agent_pos = nxt\nif self.agent_pos in self.hazards:\n    return self.to_state(self.agent_pos), self.hazard_reward, self.hazard_terminal\nif self.agent_pos == self.goal:\n    return self.to_state(self.agent_pos), self.goal_reward, True\nreturn self.to_state(self.agent_pos), self.step_reward, False`,
            },
          ],
        },
      ],
    },
    {
      id: 'agents-and-training',
      label: 'Q-Learning, SARSA & Double Q',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '8 MIN READ',
      title: 'Grid World RL Studio',
      subtitle: 'Tabular TD Updates, Maximization Bias & Greedy Rollouts',
      lead: 'Inside gridworld/agent.py and gridworld/train.py: comparing off-policy, on-policy, and dual-estimator temporal-difference updates under a shared epsilon-greedy base class.',
      sections: [
        {
          id: 'td-agents',
          title: 'Three tabular control algorithms (gridworld/agent.py)',
          blocks: [
            {
              type: 'table',
              columns: ['AGENT CLASS', 'POLICY TYPE', 'TD TARGET FORMULA', 'BEHAVIOR NEAR HAZARDS'],
              rows: [
                ['QLearningAgent', 'Off-policy', "r + gamma * max_a' Q(s', a')", 'Learns optimal shortest path hugging cliff edge; ignores exploratory slip risk'],
                ['SarsaAgent', 'On-policy', "r + gamma * Q(s', a') (actual next action)", 'Risk-aware; routes farther from terminal cliff hazards during exploration'],
                ['DoubleQLearningAgent', 'Off-policy (Dual)', "r + gamma * Q2(s', argmax Q1(s', a)) (or swapped)", 'Decouples selection from evaluation to mitigate maximization bias; exposes Q = (Q1 + Q2) / 2'],
              ],
            },
            {
              type: 'code',
              language: 'python',
              filename: 'gridworld/agent.py (TD update implementations)',
              code: `class QLearningAgent(BaseAgent):\n    def update(self, state: int, action: int, reward: float, next_state: int, done: bool) -> None:\n        target = float(reward) if done else float(reward) + self.gamma * float(np.max(self.Q[next_state]))\n        self.Q[state, action] += self.alpha * (target - self.Q[state, action])\n\nclass SarsaAgent(BaseAgent):\n    def update(self, state: int, action: int, reward: float, next_state: int, next_action: int, done: bool) -> None:\n        target = float(reward) if done else float(reward) + self.gamma * float(self.Q[next_state, next_action])\n        self.Q[state, action] += self.alpha * (target - self.Q[state, action])\n\nclass DoubleQLearningAgent(BaseAgent):\n    def update(self, state: int, action: int, reward: float, next_state: int, done: bool) -> None:\n        if self.rng.random() < 0.5:\n            best_a = int(np.argmax(self.Q1[next_state]))\n            target = float(reward) if done else float(reward) + self.gamma * float(self.Q2[next_state, best_a])\n            self.Q1[state, action] += self.alpha * (target - self.Q1[state, action])\n        else:\n            best_a = int(np.argmax(self.Q2[next_state]))\n            target = float(reward) if done else float(reward) + self.gamma * float(self.Q1[next_state, best_a])\n            self.Q2[state, action] += self.alpha * (target - self.Q2[state, action])`,
            },
            {
              type: 'paragraph',
              text: 'train() in gridworld/train.py tracks per-episode rewards, step counts, hazard_hits, epsilon decay down to min_epsilon (0.01), and optional sliding-window early stopping. Afterwards, greedy_rollout() temporarily zeroes env.slip_prob, evaluates purely greedy actions with visited-state loop detection, and restores slip_prob inside a finally block.',
            },
          ],
        },
      ],
    },
    {
      id: 'web-lab-interop',
      label: 'TypeScript Engine & JSON Interop',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Grid World RL Studio',
      subtitle: 'Client-Side Mulberry32 Engine & Shared Map Schema',
      lead: 'Inside web/src/rl/engine.ts: deterministic browser training, map import validation, and side-by-side benchmark execution.',
      sections: [
        {
          id: 'ts-engine',
          title: 'Seeded browser engine & validated JSON import/export',
          blocks: [
            {
              type: 'paragraph',
              text: 'web/src/rl/engine.ts mirrors gridworld/env.py and agent.py directly in TypeScript using a deterministic Mulberry32 SeededRng so repeated benchmarks with the same seed reproduce identical learning curves and greedy paths. parseMapJson() enforces integer grid dimensions between 2 and 16, validates [row, col] start/goal coordinates, verifies BFS goal reachability, and pairs with an import size guard in the UI.',
            },
            {
              type: 'code',
              language: 'typescript',
              filename: 'web/src/rl/engine.ts (Mulberry32 & Benchmark)',
              code: `export class SeededRng {\n  private state: number;\n  constructor(seed: number) { this.state = (seed >>> 0) || 1; }\n  next(): number {\n    this.state = (this.state + 0x6d2b79f5) | 0;\n    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);\n    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;\n    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;\n  }\n}\n\nexport function runBenchmark(map: MapConfig, params: HyperParams): BenchmarkEntry[] {\n  // Runs Q-Learning, SARSA, and Double Q under identical seeds and slipProb,\n  // returning Q-tables, movingAvg(20), meanLast20, bestReward, greedyPath, and hazardHits.\n}`,
            },
            {
              type: 'list',
              items: [
                { title: 'Built-in Map Presets (web/src/data/presets.ts)', detail: 'Mirrors open_5x5.json, default_6x6.json (Portal Arena), maze_8x8.json, and cliff_5x10.json directly from maps/.' },
                { title: 'Three-Tab Studio Interface', detail: 'Playground (interactive map editor + live stepping + rollout), CompareView (3-way learning curves & policy paths), and TableView (per-cell Q-values & TD update math).' },
                { title: 'Privacy & Compliance Controls', detail: 'LegalModal provides Privacy Policy, Terms of Service, and a one-click Clear Local Data control for localStorage state.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'cli-and-experiments',
      label: 'CLI, Benchmarks & Tests',
      group: 'Reference',
      categoryLabel: 'REFERENCE',
      readTime: '5 MIN READ',
      title: 'Grid World RL Studio',
      subtitle: 'run_experiments.py Flags, Outputs & Build Commands',
      lead: 'Reference for CLI parameters, generated result artifacts under results/, pytest suites, and Vercel deployment.',
      badge: '3 Algos',
      sections: [
        {
          id: 'cli-flags',
          title: 'CLI flag matrix (run_experiments.py)',
          blocks: [
            {
              type: 'table',
              columns: ['FLAG', 'DEFAULT', 'DESCRIPTION'],
              rows: [
                ['--map', 'maps/default_6x6.json', 'Path to JSON map definition file'],
                ['--algo', 'qlearning', 'Algorithm selection: qlearning, sarsa, double_q, or compare'],
                ['--alphas', '1.0 0.8 0.5 0.1 (0.5 compare)', 'One or more learning rates to sweep'],
                ['--episodes', 'Map default or 300', 'Training episodes per run'],
                ['--gamma', '0.95', 'Discount factor for future rewards'],
                ['--slip', 'Map default or 0.0', 'Perpendicular slip probability in [0.0, 1.0)'],
                ['--seed', '42', 'Deterministic RNG seed for env and agent'],
                ['--style', 'text', 'Policy arrow rendering style (text or quiver)'],
                ['--out', 'results', 'Root output directory for .npy, .csv, .json, and PNG artifacts'],
                ['--verbose', 'false', 'Print rounded learned Q-tables to stdout'],
              ],
            },
            {
              type: 'code',
              language: 'bash',
              filename: 'Setup, Tests, Benchmarks & Web Build',
              code: `# 1. Install Python package (editable dev install via pyproject.toml)\npip install -e .[dev]\npytest -q\n\n# 2. Run Q-Learning alpha sweep & 3-way Cliff Walk benchmark\npython run_experiments.py --seed 42\npython run_experiments.py --map maps/cliff_5x10.json --algo compare --seed 42\n\n# 3. Launch or build the interactive React 19 Web Lab (Vercel deploys web/dist)\ncd web && npm install && npm run dev\ncd web && npm run build`,
            },
          ],
        },
      ],
    },
  ],
}
