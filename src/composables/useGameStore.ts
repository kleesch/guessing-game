import { computed, watch } from 'vue'
import { useStorage } from '@vueuse/core'
import type { Game, CategorySettings, Team, Round, TeamRoundData } from '@/types'

export const SEED_CATEGORIES = [
  "Colors",
  "Friend Events",
  "Shapes",
  "League Characters",
  "Vacation Spots",
]

const games = useStorage<Game[]>('game-scorer-games', [])
const settings = useStorage<CategorySettings>('game-scorer-settings', {
  customCategories: [],
  hiddenSeedCategories: []
})

export function useGameStore() {
  // Sync games with deep watch to ensure all nested changes are saved
  watch(games, () => {
    // This is mostly to ensure deep changes are caught if useStorage doesn't catch them
    // but useStorage with objects/arrays should have deep: true by default.
  }, { deep: true })

  const allCategories = computed(() => {
    const activeSeeds = SEED_CATEGORIES.filter(cat => !settings.value.hiddenSeedCategories?.includes(cat))
    return [...activeSeeds, ...settings.value.customCategories]
  })

  const createGame = (name: string, teamNames: string[]) => {
    const teams: Team[] = teamNames.map(name => ({
      id: Math.random().toString(36).substr(2, 9),
      name,
      totalScore: 0
    }))

    const game: Game = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      createdAt: Date.now(),
      teams,
      rounds: [],
      currentRoundIndex: 0,
      isCompleted: false
    }

    // Initialize first round
    game.rounds.push(generateRound(teams))
    
    games.value.push(game)
    return game
  }

  const generateRound = (teams: Team[]): Round => {
    // Pick 3 random categories
    const pool = [...allCategories.value]
    const selectedCategories: string[] = []
    for (let i = 0; i < 3 && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length)
      selectedCategories.push(pool.splice(idx, 1)[0])
    }

    const teamData: Record<string, TeamRoundData> = {}
    teams.forEach(team => {
      teamData[team.id] = {
        targetNumber: Math.floor(Math.random() * 100) + 1,
        guesses: [null, null, null],
        finalScore: null
      }
    })

    return {
      categories: selectedCategories,
      teamData
    }
  }

  const deleteGame = (id: string) => {
    const index = games.value.findIndex(g => g.id === id)
    if (index !== -1) {
      games.value.splice(index, 1)
    }
  }

  const nextRound = (game: Game) => {
    if (game.currentRoundIndex < 2) {
      game.currentRoundIndex++
      if (game.rounds.length <= game.currentRoundIndex) {
        game.rounds.push(generateRound(game.teams))
      }
    } else {
      game.isCompleted = true
    }
  }

  const previousRound = (game: Game) => {
    if (game.currentRoundIndex > 0) {
      game.currentRoundIndex--
    }
  }

  const goToRound = (game: Game, index: number) => {
    if (index >= 0 && index < 3) {
      // Generate intermediate rounds if needed
      while (game.rounds.length <= index) {
        game.rounds.push(generateRound(game.teams))
      }
      game.currentRoundIndex = index
    }
  }

  return {
    games,
    settings,
    allCategories,
    createGame,
    deleteGame,
    nextRound,
    previousRound,
    goToRound
  }
}
