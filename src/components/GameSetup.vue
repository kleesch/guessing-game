<template>
  <q-card flat bordered class="q-pa-sm">
    <q-card-section>
      <div class="text-h6 row items-center">
        <q-icon name="sports_esports" class="q-mr-sm" color="primary" />
        Setup New Game
      </div>
    </q-card-section>

    <q-card-section class="q-gutter-md">
      <q-input v-model="gameName" label="Game Name" outlined dense>
        <template v-slot:prepend>
          <q-icon name="edit" />
        </template>
      </q-input>

      <div class="text-subtitle1 row items-center">
        <q-icon name="groups" class="q-mr-sm" />
        Teams
      </div>
      <div v-for="(team, index) in teams" :key="index" class="row q-gutter-sm items-center">
        <q-input v-model="teams[index]" :label="'Team ' + (index + 1)" outlined dense class="col">
          <template v-slot:prepend>
            <q-icon name="person" />
          </template>
        </q-input>
        <q-btn 
          v-if="teams.length > 2" 
          flat round color="negative" 
          icon="remove_circle" 
          @click="removeTeam(index)" 
        />
      </div>

      <q-btn flat color="primary" label="Add Team" icon="add" @click="addTeam" class="full-width" />
    </q-card-section>

    <q-card-actions align="right" class="q-pa-md">
      <q-btn flat label="Cancel" @click="$emit('cancel')" />
      <q-btn color="primary" label="Start Game" icon="play_arrow" @click="start" :disabled="!isValid" unelevated />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '../composables/useGameStore'

const { createGame } = useGameStore()
const gameName = ref('Family Game Night')
const teams = ref(['Team A', 'Team B'])

const addTeam = () => {
  teams.value.push(`Team ${teams.value.length + 1}`)
}

const removeTeam = (index: number) => {
  teams.value.splice(index, 1)
}

const isValid = computed(() => {
  return gameName.value.trim() !== '' && 
         teams.value.length >= 2 && 
         teams.value.every(t => t.trim() !== '')
})

const emit = defineEmits(['start', 'cancel'])

const start = () => {
  if (isValid.value) {
    const game = createGame(gameName.value, teams.value)
    emit('start', game)
  }
}
</script>
