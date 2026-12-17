# 🎮 ArenaLink — Plateforme de Jeux Multijoueur

> Une application web temps réel intégrée à Discord, permettant de jouer à des mini-jeux en ligne avec ses amis directement depuis un salon.

![Vue.js](https://img.shields.io/badge/Vue.js-3.x-42b883?style=flat-square&logo=vue.js)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.x-black?style=flat-square&logo=socket.io)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)
![License](https://img.shields.io/badge/licence-MIT-blue?style=flat-square)

---

## 📋 Sommaire

- [Présentation](#-présentation)
- [Fonctionnalités](#-fonctionnalités)
- [Mini-jeux](#-mini-jeux)
- [Stack technique](#-stack-technique)
- [Installation](#-installation)
- [Lancement](#-lancement)
- [Structure du projet](#-structure-du-projet)
- [Architecture multijoueur](#-architecture-multijoueur)
- [Auteurs](#-auteurs)

---

## 🧠 Présentation

**ArenaLink** est une plateforme de mini-jeux multijoueur en temps réel, pensée pour être utilisée en parallèle de Discord. Les joueurs peuvent créer ou rejoindre des salles de jeu, s'affronter en direct, et communiquer via un chat intégré par channel.

Le projet a été réalisé dans le cadre d'un projet académique visant à maîtriser les **WebSockets**, la **communication temps réel** et le développement **frontend Vue 3**.

---

## ✨ Fonctionnalités

- 🏠 **Créer une salle** — génération automatique d'un code unique (ex : `PONG-AB12`)
- 🔗 **Rejoindre une salle** — via code de salle partageable
- 👁 **Mode Spectateur** — regarder une partie sans interagir
- 💬 **Chat par channel** — général, jeux, spectateurs, classement
- 💬 **Chat en jeu** — messagerie dans la salle de jeu en direct
- 📡 **Temps réel** — synchronisation via Socket.IO
- 🎨 **UI Dark mode** — interface neon/gaming inspirée de Discord

---

## 🕹 Mini-jeux

### 🏓 Neon Pong — Multijoueur
- Jeu Pong classique en 2 joueurs
- Modèle autoritaire : l'hôte gère la physique de la balle
- Synchronisation en temps réel de la position des raquettes
- Premier à **7 points** gagne
- Contrôles : `W / S` ou `↑ / ↓`

### ❌ Tic-Tac-Toe — Multijoueur
- Morpion classique en 2 joueurs
- Système de verrou : chaque joueur joue uniquement son tour (X ou O)
- Détection automatique des victoires et matchs nuls
- Scores cumulés par session

### 🐍 Cyber Snake — Solo
- Snake classique jouable en solo
- Grille 30×22, vitesse fixe (120ms/tick)
- Sauvegarde du meilleur score de session
- Contrôles : `WASD` ou touches directionnelles

---

## 🛠 Stack technique

| Côté | Technologie |
|------|-------------|
| Frontend | Vue 3 (Composition API + `<script setup>`) |
| Temps réel | Socket.IO (client) |
| UI / CSS | Tailwind CSS |
| Alertes | SweetAlert2 (Swal) |
| Avatars | DiceBear API |
| Backend | Node.js + Socket.IO (serveur) |
| Rendu jeux | Canvas API (HTML5) |

---

## 📦 Installation

### Prérequis

- [Node.js](https://nodejs.org/) v18 ou supérieur
- npm v9+

### Cloner le projet

```bash
git clone https://github.com/mehdibarjij00-cmd/Discord-projet.git
cd Discord-projet
```

### Installer les dépendances frontend

```bash
npm install
```

### Installer les dépendances backend

```bash
cd server
npm install
```

---

## 🚀 Lancement

### 1. Démarrer le serveur Socket.IO

```bash
cd server
node index.js
```

> Le serveur tourne par défaut sur `http://localhost:3001`

### 2. Démarrer le frontend Vue

```bash
# Depuis la racine du projet
npm run dev
```

> L'app est accessible sur `http://localhost:5173`

---

## 📁 Structure du projet

```
Discord-projet/
├── src/
│   ├── components/
│   │   └── Gamearena.vue       # Composant principal (jeux + chat + lobby)
│   ├── App.vue
│   └── main.js
├── server/
│   └── index.js                # Serveur Socket.IO (Node.js)
├── public/
├── package.json
└── README.md
```

---

## 🔌 Architecture multijoueur

```
Joueur 1 (Hôte)          Serveur Socket.IO         Joueur 2 / Spectateur
       |                        |                           |
       |--- join-game-room ---->|                           |
       |                        |<--- join-game-room -------|
       |                        |                           |
       |--- game-action ------->|--- opponent-action ------>|
       |   (host-update)        |   (positions balle, pad)  |
       |                        |                           |
       |<--- opponent-action ---|<--- game-action ----------|
       |   (guest pad pos)      |   (guest-update)          |
```

Les événements Socket.IO utilisés :

| Événement | Direction | Description |
|-----------|-----------|-------------|
| `join-game-room` | client → serveur | Rejoindre une salle |
| `game-status` | serveur → client | Statut de la salle (ready / error) |
| `game-start` | serveur → client | Démarrage de la partie |
| `game-action` | client → serveur | Action de jeu (Pong, XO, chat) |
| `opponent-action` | serveur → client | Action reçue de l'adversaire |
| `channel-message` | bidirectionnel | Message dans un channel global |

---

## 👨‍💻 Auteurs

- **ELMehdi Barjij** — [@mehdibarjij00-cmd](https://github.com/mehdibarjij00-cmd)

---

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## Base de données

Le serveur choisit son stockage au démarrage :

- `DATABASE_URL` défini : PostgreSQL. Les comptes, groupes et messages restent après un redémarrage.
- `DATABASE_URL` absent : fichiers JSON dans `server/data`, pour le développement local.

Compte de démonstration, remis à neuf à chaque démarrage : `demo@arenalink.demo` / `demo123`.
