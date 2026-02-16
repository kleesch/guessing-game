<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn
          v-if="currentView !== 'home'"
          flat
          round
          dense
          icon="arrow_back"
          @click="goBack"
        />
        <q-toolbar-title>
          Game Scorer
        </q-toolbar-title>
        <q-btn flat round dense icon="settings" @click="showCategoryManager = true" />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <div class="q-pa-md row justify-center">
        <div class="col-12">
          <GameList
            v-if="currentView === 'home'"
            @new-game="currentView = 'setup'"
            @resume-game="resumeGame"
          />
          <GameSetup
            v-else-if="currentView === 'setup'"
            @start="startGame"
            @cancel="currentView = 'home'"
          />
          <GamePlay
            v-else-if="currentView === 'play' && activeGame"
            :game="activeGame"
            @finish="currentView = 'home'"
          />
        </div>
      </div>
    </q-page-container>

    <q-dialog v-model="showCategoryManager">
      <CategoryManager />
    </q-dialog>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import GameList from './components/GameList.vue'
import GameSetup from './components/GameSetup.vue'
import GamePlay from './components/GamePlay.vue'
import CategoryManager from './components/CategoryManager.vue'
import type { Game } from './types'
import { useGameStore } from './composables/useGameStore'

const { games } = useGameStore()
const currentView = ref<'home' | 'setup' | 'play'>('home')
const activeGameId = ref<string | null>(null)
const showCategoryManager = ref(false)

const activeGame = computed(() => {
  return games.value.find(g => g.id === activeGameId.value) || null
})

const startGame = (game: Game) => {
  activeGameId.value = game.id
  currentView.value = 'play'
}

const resumeGame = (game: Game) => {
  activeGameId.value = game.id
  currentView.value = 'play'
}

const goBack = () => {
  currentView.value = 'home'
}
</script>

<style>
body {
  background-color: #f5f5f5;
}

.q-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

/* Improve card appearance */
.q-card--bordered {
  border: 1px solid #e0e0e0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.rounded-borders {
  border-radius: 8px;
}
</style>
