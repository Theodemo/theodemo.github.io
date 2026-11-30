---
# auto-generated: true
title: "Snake Reinforcement"
description: >-
  Q-Learning agent that learns to play Snake on a 15x15 grid using reinforcement learning, with Pygame visualization
image: '@assets/projects/snake-reinforcement/main.png'
startDate: 2024-04-01
endDate: 2024-05-31
skills:
  - Python
  - Game AI
  - Pygame
  - Q-Learning
  - Reinforcement Learning
sourceLink: https://github.com/Theodemo/snake_reinforcement
---


*[Version française](https://github.com/Theodemo/snake_reinforcement/blob/main/README.fr.md)*

![Preview](https://raw.githubusercontent.com/Theodemo/snake_reinforcement/main/assets/img/main.png)

## Overview

This project implements a **reinforcement learning agent (Q-Learning)** that learns to play Snake.
The agent moves on a 15×15 grid, eats apples to grow, and learns to avoid the walls and its own body.
A **Pygame** visualisation shows how the agent moves once training is over.

---

## Project structure

```
├── main.py                # Main script: Q-learning + visualisation
├── data/
│   ├── sprites/
│   │   ├── snake.png      # Snake sprite
│   │   └── apple.png      # Apple sprite
│   └── map/
│       └── map_snake.tmx  # Game map (Tiled Map Editor)
├── test/
│   ├── test_subject.py    # Snake tests
│   ├── test_master.py     # QLearningAgent tests
│   └── test_runprogram.py # Trainer and Environment tests
└── README.md
```

---

## How it works

### 1. Training (Q-Learning)

The agent (`Snake`) learns to reach apples placed at random on the grid while avoiding collisions with the walls and its own body.

**Relative actions** (relative to the current direction):

| Action | Description |
|--------|-------------|
| 0 | Straight ahead |
| 1 | Turn right |
| 2 | Turn left |

**Encoded state** (compact representation: 288 states, which gives 864 values in the Q-table with the 3 actions):

| Component | Values | Description |
|------------|---------|-------------|
| danger_straight | 0/1 | Wall or body ahead |
| danger_right | 0/1 | Wall or body on the right |
| danger_left | 0/1 | Wall or body on the left |
| direction | 0-3 | Up / Right / Down / Left |
| food_dx | -1/0/1 | Relative position of the apple on X |
| food_dy | -1/0/1 | Relative position of the apple on Y |

#### Learning parameters

| Parameter | Symbol | Value | Role |
|-----------|---------|--------|------|
| Learning rate | alpha | 0.1 | Weight of each Q-table update |
| Discount factor | gamma | 0.9 | Importance of future rewards |
| Initial epsilon | epsilon | 1.0 | Full exploration at the start |
| Minimum epsilon | epsilon_min | 0.01 | Minimum exploration after decay |
| Epsilon decay | epsilon_decay | 0.995 | Gradual reduction of exploration |

#### Rewards

- **Eating an apple**: `+10`
- **Collision (wall or body)**: `-10`
- **Each step**: `-0.01`

### 2. Visualisation (Pygame)

After training, an evaluation episode runs with `epsilon = 0` (pure exploitation).
The animation shows the map, the whole snake (every segment), the apple and the current length.

---

## Main classes

| Class | Role |
|--------|------|
| **`Snake`** | Agent: position, relative moves, growth, self-collision detection |
| **`Environment`** | Grid, random apple placement, wall collision detection |
| **`QLearningAgent`** | Q-learning: state encoding, epsilon-greedy action choice, Q-table update, decay |
| **`Trainer`** | Training loop and evaluation mode |
| **`Visualizer`** | Pygame display with event handling and FPS control |

---

## Run the project

### 1. Install the dependencies

```bash
pip install pygame pytmx numpy
```

### 2. Train and watch the agent

```bash
python main.py
```

### 3. Run the tests

```bash
pip install pytest
pytest test/
```

---

## Concepts

* **Q-Learning**: tabular learning based on the Bellman equation
* **Epsilon-greedy with decay**: heavy exploration at first, then more and more exploitation
* **Relative state**: compact representation built from the dangers and the direction of the food
* **Relative actions**: straight / right / left, which rules out U-turns

---

## Possible improvements

* Save and load the Q-table (`numpy.save` / `numpy.load`)
* matplotlib plots to follow the rewards during training
* Move to **Deep Q-Learning (DQN)** with PyTorch to handle a richer state space
* Add obstacles to the map

---

## Licence

Free project for educational use.
