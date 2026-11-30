---
# auto-generated: true
title: "Mini Music Software"
description: >-
  Open-source mini music software in Rust - converts JSON scores into audio, exploring software best practices and digital audio processing
image: '@assets/projects/mini-music-software/main.png'
startDate: 2022-09-01
endDate: 2022-12-31
skills:
  - Rust
  - Audio
  - Digital Audio
  - JSON
  - Music
  - WAV
sourceLink: https://github.com/Theodemo/mini_music_software
---


*[Version française](https://github.com/Theodemo/mini_music_software/blob/main/README.fr.md)*

## 🚀 Overview
![Main Preview](https://raw.githubusercontent.com/Theodemo/mini_music_software/main/assets/img/main.png)

**MiniMusicSoftware** is an open-source mini computer music software package, written in **Rust**, designed to help understand both **software development best practices** and the **data lifecycle in digital music processing**.

## 🎯 Purpose
- 🎼 **Music Generation**: Convert a **JSON-formatted score** into an audible musical piece.
- 📖 **Professional Development Practices**: Encourage consulting documentation, using code analyzers, testing code, and writing documentation.
- 🔄 **Data Lifecycle Understanding**: Explore how data is created, manipulated, copied, accessed, and destroyed in a program.

## 📝 Features
| 🏷️ Feature         | 🔍 Description |
|----------------|-------------|
| 🎶 **Input Format** | JSON-based musical score |
| 🎵 **Output Format** | WAV file generated from the JSON score |
| 🎹 **MIDI Support** | Partial (final phase not fully completed) |
| 🔍 **Code Analysis** | Emphasizes best coding practices |
| 🛠️ **Testing** | Promotes unit testing for reliability |
| 📖 **Documentation** | Encourages well-documented code for maintainability |

## ▶️ Usage

```bash
cargo run --release   # renders file/json/Child_In_Time.json to file/wav/Child_In_Time.wav
cargo test            # runs the unit and integration tests
```

The instruments are described in `file/json/instruments.json`. To render another score, change the file name passed to `read_sheet_music_json` and `save_sound_track` in `src/main.rs`.

## 📁 Project Structure

```
MiniMusicSoftware/
├── Cargo.lock
├── Cargo.toml
├── README.md
├── assets/                    # Documentation images
│   └── img/
│       └── main.png
├── file/                      # Musical data files
│   ├── json/
│   │   ├── Child_In_Time.json
│   │   ├── instruments.json
│   │   └── Isnt_she_lovely.json
│   ├── mid/
│   │   └── Isnt_she_lovely.mid
│   └── wav/
│       ├── audio.wav
│       ├── Child_In_Time.wav
│       ├── organ.wav
│       ├── save_wav_test.wav
│       ├── sound_track_test.wav
│       └── test.wav
├── src/                       # Core source code
│   ├── instrument.rs
│   ├── lib.rs
│   ├── main.rs
│   ├── note.rs
│   └── sound_track.rs
└── tests/                     # Integration tests
    └── integration.rs
```

`target/` (the Cargo build output) is generated locally and is not versioned.

## 🌟 License
This project is open-source. Feel free to use, modify, and contribute! 🚀
