export interface Team {
  id: string;
  name: string;
  totalScore: number;
}

export interface TeamRoundData {
  targetNumber: number;
  guesses: (number | null)[];
  finalScore: number | null;
}

export interface Round {
  categories: string[];
  teamData: Record<string, TeamRoundData>;
}

export interface Game {
  id: string;
  name: string;
  createdAt: number;
  teams: Team[];
  rounds: Round[];
  currentRoundIndex: number;
  isCompleted: boolean;
}

export interface CategorySettings {
  customCategories: string[];
  hiddenSeedCategories: string[];
}
