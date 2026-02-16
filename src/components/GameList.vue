<template>
  <div>
    <div class="row justify-between items-center q-mb-md">
      <div class="text-h6">Your Games</div>
      <q-btn color="primary" label="New Game" icon="add" @click="$emit('new-game')" />
    </div>

    <q-list bordered separator v-if="games.length > 0" class="rounded-borders">
      <q-item v-for="game in sortedGames" :key="game.id" clickable @click="$emit('resume-game', game)" class="q-py-md">
        <q-item-section avatar>
          <q-icon 
            :name="game.isCompleted ? 'emoji_events' : 'play_arrow'" 
            :color="game.isCompleted ? 'positive' : 'primary'" 
            size="md"
          />
        </q-item-section>

        <q-item-section>
          <q-item-label class="text-h6">{{ game.name }}</q-item-label>
          <q-item-label caption class="row items-center q-gutter-x-sm">
            <span><q-icon name="calendar_today" size="xs" /> {{ new Date(game.createdAt).toLocaleDateString() }}</span>
            <span><q-icon name="groups" size="xs" /> {{ game.teams.length }} teams</span>
            <span><q-icon name="refresh" size="xs" /> Round {{ game.currentRoundIndex + 1 }}/3</span>
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <div class="row items-center q-gutter-x-sm">
             <q-badge :color="game.isCompleted ? 'positive' : 'warning'" rounded>
              {{ game.isCompleted ? 'Finished' : 'In Progress' }}
            </q-badge>
            <q-btn flat round color="negative" icon="delete" @click.stop="confirmDelete(game)">
              <q-tooltip>Delete Game</q-tooltip>
            </q-btn>
          </div>
        </q-item-section>
      </q-item>
    </q-list>

    <q-card v-else flat bordered class="text-center q-pa-xl">
      <q-card-section>
        <q-icon name="sports_esports" size="100px" color="grey-4" />
        <div class="text-h6 text-grey-7 q-mt-md">No games found</div>
        <div class="text-subtitle2 text-grey-6">Start your first game to begin scoring!</div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../composables/useGameStore'
import type { Game } from '../types'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const { games, deleteGame } = useGameStore()

const sortedGames = computed(() => {
  return [...games.value].sort((a, b) => b.createdAt - a.createdAt)
})

const confirmDelete = (game: Game) => {
  $q.dialog({
    title: 'Delete Game',
    message: `Are you sure you want to delete "${game.name}"?`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    deleteGame(game.id)
  })
}

defineEmits(['new-game', 'resume-game'])
</script>
