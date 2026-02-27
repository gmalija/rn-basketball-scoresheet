# react-native-challenge-guillermo

Here you'll find all the documentation you need to get started with the challenge. We recommend reading it thoroughly before starting.

## Table of contents

- [React Native challenge](#react-native-challenge)
  - [Table of contents](#table-of-contents)
  - [Objectives](#objectives)
  - [What we'll assess](#what-well-assess)
  - [Context](#context)
    - [Acceptance Criteria](#acceptance-criteria)
    - [View Requirements](#view-requirements)
    - [Notes](#notes)
    - [Key Points](#key-points)
    - [UI Template](#ui-template)
    - [API Endpoints](#api-endpoints)
    - [Types](#types)
    - [Types Definition](#types-definition)
    - [Delivery](#delivery)
  - [Glossary](#glossary)

## Objectives

- Create a React Native app that fulfills all requirements.
- Use the best practices you know.

## What we'll assess

- The application works as expected.
- Your analytical and comprehension skills.
- The quality of the code.

## Context

One of the challenges that the front-end has to deal with is the representation of the data. Sometimes the data structure is complex, for that reason the understanding of the requirements and the optimization of the algorithms is key for delivering a good experience for the end-user.

In NBN23 one of our core products is an App for scoring basketball games. With this app, the scorekeeper keeps track of all actions that occurred throughout the game (player throws, player entries, etc.), the same way as he would do traditionally on paper. We gather all this information to create a [digital basketball scoresheet](https://storage.googleapis.com/match-scorecard-pdf/demo-ingame-scoresheet.pdf), where we represent this data following the bylaws of the competition regulations. One part of this data that we represent is the players' entries to the court, which provides information of which players played in that game. This representations are usually separated into periods with a fixed duration, which vary depending on the rules.

### Acceptance Criteria

- The app works in a local environment.
- The app meets the [**view requirements**](#view-requirements).
- At the start of each period, players' entries are marked with an “x”.
- If a player substitution occurs within a period, and the player that enters isn't an **initial entry** of that period, it’s marked with an “o”.
- If a player substitution occurs within a period, and the player that entered has already been marked, the mark remains as it is.
- On last period all entries shall be marked with an “x”, it’s not necessary to mark substitutions with an “o”.

### View Requirements

1. Request and represent a list of matches, that should be selectable.
1. Of the selected match, request the match detail.
1. Represent players' entries of each period separated by team.

### Notes

- The matches have 4 periods, with each period having a duration of 10 minutes.
- There is no guarantee that the actions are sorted.
- There're cases where the player kept playing for more than 1 period or even the entire game. E.g: `A player starts playing on period 2 until the start of period 4, in this case, period 2 and 3 should be marked`.

### Key Points

- You can use all the libraries you see fit, although it is recommended to provide a basic solution tailored to what is requested.
- Error handling will be taken into account. Both for API and the application management itself.
- The most aesthetic part of the interface will not be valued.
- The layout and management of styles in CSS will be assessed.

### UI Template

No UI template will be provided to work with, therefore, it is left to the candidate how to structure the information provided by the API.
Although it is not a necessary point, the candidate's knowledge of UI/UX will be positively valued.

### API Endpoints

- **Match List**: https://matches-test-api.vercel.app/api/match
- **Match Detail**: https://matches-test-api.vercel.app/api/match/:matchId

### Types

```ts
type MatchList = Match[];

interface Match {
  id: string;
  name: string;
}

interface MatchDetail {
  id: string;
  name: string;
  homeTeam: Team;
  awayTeam: Team;
  actions: Action[];
}

interface Team {
  id: string;
  name: string;
  players: Player[];
}

interface Player {
  id: string;
  name: string;
}

interface Action {
  id: string;
  playerId: string;
  code: "SWAP_IN" | "SWAP_OUT";
  period: 1 | 2 | 3 | 4;
  time: number;
}
```

### Types Definition

- Action:
  - `code`: Type of action.
  - `time`: Current match time in **ms** when the action was annotated, 0 being the start of the match.

### Delivery

The challenge must be delivered as a PR to the `main` branch in this repository.

## Glossary

- **Initial entry**: Player that starts playing at the start of the period.
- **SWAP_IN**: The player enters the court, to play the game.
- **SWAP_OUT**: The player leaves the court, by a substitution of another player.
