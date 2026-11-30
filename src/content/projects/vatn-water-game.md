---
# auto-generated: true
title: "Vatn Water Game"
description: >-
  Strategic water management game in Java (Swing): make daily decisions to keep your country alive
image: '@assets/projects/vatn-water-game/main.png'
startDate: 2023-02-01
endDate: 2023-06-30
skills:
  - Java
  - Game
  - Maven
  - Serious Game
  - Swing
sourceLink: https://github.com/Theodemo/vatn_water_game
---


*[Version française](https://github.com/Theodemo/vatn_water_game/blob/main/README.fr.md)*

## 🚀 Overview
![Main Preview](https://raw.githubusercontent.com/Theodemo/vatn_water_game/main/assets/img/main.png)

**VATN** (from the Old Norse word for "water") is a desktop game written in **Java (Swing)**, designed designed to raise awareness about water management. Players must make critical daily decisions to address major water-related issues in their country, influencing key parameters that determine the nation's survival.

## 🎯 Purpose
- 💧 **Water Management Awareness**: Educate players on the importance of sustainable water policies.
- 🎮 **Engaging Decision-Making**: Every day presents a new challenge that affects the nation's status.
- 🏆 **Survival & Strategy**: Keep your country alive as long as possible by maintaining stability.
- 📊 **Progress Tracking**: Visualize the evolution of key parameters through in-game graphs.

## 📝 Features
| 🏷️ Feature        | 🔍 Description |
|----------------|-------------|
| 🌎 **Game Type** | Strategic Decision-Making Simulation |
| 📅 **Daily Choices** | Players make decisions each day affecting country parameters |
| 📉 **Dynamic Statistics** | Key indicators fluctuate based on player actions |
| 💀 **Game Over** | The country collapses if the population reaches 0 |
| 📂 **Save & Load** | Resume previous games using saved files |
| 🏅 **Rankings** | Compare results with previous local games |
| 📊 **Graphical Summary** | Track country status evolution over time |

## 📺 Gameplay Overview
| 🎮 Main Menu | 📊 In-Game Statistics | 🏆 Endgame Rankings |
|-----------|-----------|-----------|
| <img src="https://raw.githubusercontent.com/Theodemo/vatn_water_game/main/assets/img/main_menu.png"> | <img src="https://raw.githubusercontent.com/Theodemo/vatn_water_game/main/assets/img/main.png"> | <img src="https://raw.githubusercontent.com/Theodemo/vatn_water_game/main/assets/img/rankings.png"> |

## ▶️ Build and run

Java 11 or later. Run the commands from the repository root, because the game reads its questions and saves from `inc/data/`.

```bash
# with Maven
mvn compile exec:java

# or with the JDK only
javac -d out $(find src -name "*.java")
java -cp out vatn.App
```

## 📁 Project Structure

```
src/vatn/
├── App.java        # entry point (Swing window)
├── engine/         # game logic, question parser
├── data/           # save manager
└── ui/             # Swing screens
inc/data/
├── questions/      # daily questions and answers
└── saves/          # saved games
utils/VATN_CPO_S6.pdf   # project report (ENIB, S6 object-oriented design)
```

## 🌟 License
This project is open-source. Feel free to use, modify, and contribute! 🚀

