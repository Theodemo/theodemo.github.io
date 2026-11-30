---
# auto-generated: true
title: "Data Base Studio"
description: >-
  Relational database project analysing what makes anime seasons successful for Studio Mappa (UML, SQL, SQLite)
image: '@assets/projects/data-base-studio/main.png'
startDate: 2021-09-01
endDate: 2022-01-31
skills:
  - Database
  - Relational Database
  - SQL
  - SQLite
  - UML
sourceLink: https://github.com/Theodemo/data_base_studio
---


*[Version française](https://github.com/Theodemo/data_base_studio/blob/main/README.fr.md)*

## 🚀 Overview
Project carried out for the **semester 3 computer science course (relational databases) at ENIB**.
Goal: design and implement a database to **analyse the parameters that influence the success of anime seasons** produced by a studio.

![Relational schema](https://raw.githubusercontent.com/Theodemo/data_base_studio/main/docs/schema.png)

## 👥 Authors

* **Théo de Morais**
* **Yann Weber Segarra**

---

## 📌 Requirements

Studio Mappa wants an information system to manage:

* **Studios** (name, capital, seasons produced)
* **Anime** (title, genre, average score, number of seasons)
* **Seasons** (title, score, views, release date, number of episodes, staff, characters)
* **People** (last name, first name, date of birth)
* **Staff** (role, link to a person and a season)
* **Characters** (name, role, voice actor)

---

## 🏗️ Design

### 1. Entities and associations

* An **anime** is made of several seasons
* A **season** is produced by one or more studios
* People **take part** in seasons
* A **character** belongs to an anime and is voiced by a person

### 2. UML modelling

Several successive versions were used to define:

* The entities and their attributes
* The cardinalities
* The association tables (for N-N relationships)

---

## 🗄️ SQL structure (`crtbl.sql`)

### Main tables

* **Anime** (anime_id, titre, nombre_saisons, genre, score_moyen)
* **Saison** (saison_id, titre, score, nombre_visionnages, date_diffusion, nombre_episodes, #anime_id)
* **Studio** (studio_id, nom, capital)
* **Personne** (personne_id, nom, prenom, date_naissance)
* **Personnel** (#personne_id, role)
* **Personnage** (personnage_id, role, nomp, prenomp, #anime_id, #personne_id)

### Association tables

* **Participants** (#saison_id, #personne_id)
* **Production** (#studio_id, #saison_id)

---

## 🔎 Use cases

Example queries (`requete.sql`, `arbReq1.sql` to `arbReq7.sql`):

1. Studios with a capital between €0 and €10,000
2. Characters of the anime *Tokyo Revengers*
3. People who took part in a season but are not voice actors
4. Seasons with the fewest participants
5. Queries with `JOIN`, `GROUP BY`, `HAVING`, views, etc.

Each `arbReq*` query comes with its relational algebra tree (`.png`, editable `.json`). For example, query 2 (characters of *Tokyo Revengers*): restriction on the anime title, inner join with `Personnage`, projection on the names.

![Query tree 2](https://raw.githubusercontent.com/Theodemo/data_base_studio/main/ArbReq2.png)

---

## 🚀 Usage

The scripts target **SQLite** (they use `sqlite3` dot-commands such as `.headers on`).

```bash
git clone https://github.com/Theodemo/data_base_studio.git
cd data_base_studio
sqlite3 mappa.db < crtbl.sql     # create the tables
sqlite3 mappa.db < finsert.sql   # insert sample data
sqlite3 mappa.db < requete.sql   # run the queries
```

`base.db` is a ready-made SQLite database with the sample data. `docs/plot_schema.py` redraws the schema above from `crtbl.sql`.

---

## 📁 Files

| File | Content |
|---|---|
| `crtbl.sql` | Table creation |
| `finsert.sql` | Sample data |
| `requete.sql`, `arbReq1.sql` … `arbReq7.sql` | Queries |
| `ArbReq*.png`, `ArbReq*.json` | Relational algebra trees |
| `DEMORAIS_WEBERSEGARA_presentation.sql`, `entreprises_presentation.sql` | Scripts used for the oral presentation |
| `S3P_DEMORAIS_WEBER_SEGARA.pdf` | Project report |
| `WEBER_SEGARRA_DE_MORAIS_presentation.pdf`, `entreprises_presentation.pdf` | Presentation slides |

---

## 📚 Technologies

* **UML** for modelling
* **SQL** for the database structure
* **SQLite**

---

## 🌟 License

Academic project – ENIB – 2022.
