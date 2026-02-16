<template>
  <div v-if="game">
    <div class="row items-center q-mb-md">
      <div class="text-h5">{{ game.name }}</div>
      <q-space />
      <div class="row items-center">
        <q-btn
          flat
          round
          dense
          icon="chevron_left"
          :disabled="game.currentRoundIndex === 0"
          @click="previousRound(game)"
        />
        <div class="text-subtitle1 q-mx-xs">Round {{ game.currentRoundIndex + 1 }} / 3</div>
        <q-btn
          flat
          round
          dense
          icon="chevron_right"
          :disabled="game.currentRoundIndex === 2"
          @click="goToRound(game, game.currentRoundIndex + 1)"
        />
      </div>
    </div>

    <div class="row q-col-gutter-md">
      <!-- Left Column: Round Categories -->
      <div class="col-12 col-md-4">
        <q-card flat bordered class="full-height">
          <q-card-section class="bg-primary text-white">
            <div class="text-h6 row items-center">
              <q-icon name="category" class="q-mr-sm" />
              Round Categories
              <q-space />
              <q-btn
                flat
                round
                dense
                icon="edit"
                size="sm"
                @click="showEditCategoriesDialog = true"
              >
                <q-tooltip>Edit Categories</q-tooltip>
              </q-btn>
            </div>
          </q-card-section>
          <q-card-section>
            <q-list separator>
              <q-item v-for="(category, i) in currentRound.categories" :key="i">
                <q-item-section avatar>
                  <q-avatar color="primary" text-color="white" size="sm">{{ i + 1 }}</q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-bold">{{ category }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>

      <!-- Right Column: Team Scoring -->
      <div class="col-12 col-md-8">
        <q-tabs
          v-model="activeTeamId"
          dense
          class="team-tabs rounded-borders q-mb-sm"
          active-bg-color="primary"
          active-color="white"
          indicator-color="transparent"
          align="justify"
          narrow-indicator
          text-color="primary"
        >
          <q-tab v-for="team in game.teams" :key="team.id" :name="team.id" class="team-tab">
            <div class="row items-center no-wrap">
              <q-icon name="groups" class="q-mr-xs" />
              <div class="text-weight-bold">{{ team.name }}</div>
            </div>
          </q-tab>
        </q-tabs>

        <q-separator />

        <q-tab-panels v-model="activeTeamId" animated class="bg-transparent">
          <q-tab-panel v-for="team in game.teams" :key="team.id" :name="team.id" class="q-pa-none">
            <q-card flat bordered>
              <q-card-section>
                <div class="row justify-between items-center q-mb-lg">
                  <div class="column">
                    <div class="text-subtitle2 text-grey-7">TARGET NUMBER</div>
                    <div 
                      class="text-h4 text-white cursor-pointer text-weight-bolder q-py-xs rounded-borders"
                      @click="showNumber(currentRound.teamData[team.id].targetNumber)"
                    >
                      {{ currentRound.teamData[team.id].targetNumber }}
                      <q-icon name="visibility" size="xs" class="q-ml-xs" />
                    </div>
                  </div>
                  <div class="column items-end">
                    <div class="text-subtitle2 text-grey-7">TOTAL SCORE</div>
                    <div class="text-h4 text-weight-light">{{ team.totalScore }}</div>
                  </div>
                </div>

                <div class="q-gutter-y-md">
                  <div v-for="i in 3" :key="i" class="row items-center q-gutter-x-md">
                    <div class="col-12 col-sm-5 text-weight-medium row items-center">
                      <q-icon name="label" color="grey-7" class="q-mr-sm" />
                      {{ currentRound.categories[i-1] }}
                    </div>
                    <q-input
                      v-model.number="currentRound.teamData[team.id].guesses[i-1]"
                      type="number"
                      outlined
                      dense
                      class="col"
                      placeholder="1-100"
                      :disabled="currentRound.teamData[team.id].finalScore !== null"
                      @update:model-value="val => sanitizeGuess(team.id, i-1, val)"
                    >
                      <template v-slot:prepend>
                        <q-icon name="tag" />
                      </template>
                    </q-input>
                  </div>
                </div>

                <div v-if="currentRound.teamData[team.id].finalScore !== null" class="q-mt-lg text-center bg-primary text-white q-pa-md rounded-borders">
                  <div class="text-subtitle1">ROUND SCORE</div>
                  <div class="text-h3 text-weight-bolder">
                    {{ currentRound.teamData[team.id].finalScore }}
                  </div>
                </div>

                <div class="q-mt-xl row justify-center">
                  <q-btn
                    v-if="currentRound.teamData[team.id].finalScore === null"
                    color="primary"
                    label="Record Final Score"
                    icon="check"
                    size="lg"
                    unelevated
                    :disabled="!isReadyToRecord(team.id)"
                    @click="recordScore(team.id)"
                  />
                  <div v-else class="column items-center">
                    <div class="text-positive row items-center q-mb-sm text-weight-bold">
                      <q-icon name="check_circle" size="md" class="q-mr-sm" />
                      Score Recorded
                    </div>
                    <q-btn
                      flat
                      color="grey-7"
                      label="Edit Score"
                      icon="edit"
                      size="sm"
                      @click="currentRound.teamData[team.id].finalScore = null"
                    />
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </div>

    <div class="q-mt-lg row justify-center">
      <q-btn
        v-if="isRoundComplete && game.currentRoundIndex < 2"
        color="secondary"
        label="Next Round"
        icon-right="arrow_forward"
        size="lg"
        @click="handleNextRound"
      />
      <q-btn
        v-else-if="isRoundComplete && game.currentRoundIndex === 2"
        color="positive"
        label="Finish Game"
        icon="emoji_events"
        size="lg"
        @click="handleNextRound"
      />
    </div>

    <q-dialog v-model="showLeaderboard" persistent>
      <q-card style="min-width: 300px">
        <q-card-section class="bg-primary text-white">
          <div class="text-h6">Game Over!</div>
        </q-card-section>

        <q-card-section>
          <q-list separator>
            <q-item v-for="(team, idx) in sortedTeams" :key="team.id">
              <q-item-section side>
                <q-avatar :color="idx === 0 ? 'yellow-9' : 'grey-4'" text-color="white">
                  {{ idx + 1 }}
                </q-avatar>
              </q-item-section>
              <q-item-section>
                <div class="bg-primary text-white q-pa-sm rounded-borders text-weight-bold text-center">
                  {{ team.name }}
                </div>
              </q-item-section>
              <q-item-section side>
                <div class="text-h6">{{ team.totalScore }}</div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <q-card-actions align="center" class="q-pb-md">
          <q-btn color="primary" label="Back to Home" @click="$emit('finish')" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showTargetDialog" maximized transition-show="scale" transition-hide="scale">
      <q-card class="bg-primary text-white flex flex-center">
        <q-btn
          flat
          round
          dense
          icon="close"
          size="2rem"
          class="absolute-top-right q-ma-md"
          v-close-popup
        />
        <div class="text-weight-bolder" style="font-size: 40vw; line-height: 1;">
          {{ targetNumberToShow }}
        </div>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showEditCategoriesDialog">
      <q-card style="min-width: 350px">
        <q-card-section class="bg-primary text-white">
          <div class="text-h6 row items-center">
            <q-icon name="edit" class="q-mr-sm" />
            Edit Round Categories
          </div>
        </q-card-section>

        <q-card-section class="q-pt-md q-gutter-y-sm">
          <div v-for="i in 3" :key="i">
            <q-input
              v-model="currentRound.categories[i-1]"
              :label="`Category ${i}`"
              outlined
              dense
            >
              <template v-slot:prepend>
                <q-avatar color="primary" text-color="white" size="xs">{{ i }}</q-avatar>
              </template>
            </q-input>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Close" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Game, Team } from '../types'
import { useGameStore } from '../composables/useGameStore'

const props = defineProps<{
  game: Game
}>()

const emit = defineEmits(['finish'])

const { nextRound, previousRound, goToRound } = useGameStore()
const activeTeamId = ref('')
const showLeaderboard = ref(false)
const showTargetDialog = ref(false)
const showEditCategoriesDialog = ref(false)
const targetNumberToShow = ref<number | null>(null)

const showNumber = (num: number) => {
  targetNumberToShow.value = num
  showTargetDialog.value = true
}

onMounted(() => {
  if (props.game.teams.length > 0) {
    activeTeamId.value = props.game.teams[0].id
  }
})

const currentRound = computed(() => {
  return props.game.rounds[props.game.currentRoundIndex]
})

const isReadyToRecord = (teamId: string) => {
  const data = currentRound.value.teamData[teamId]
  return data.guesses[2] !== null && data.guesses[2] !== undefined && data.guesses[2] !== ''
}

const sanitizeGuess = (teamId: string, index: number, val: any) => {
  if (val === null || val === undefined || val === '') {
    currentRound.value.teamData[teamId].guesses[index] = null
    return
  }
  let num = parseInt(val)
  if (isNaN(num)) return
  if (num < 1) num = 1
  if (num > 100) num = 100
  currentRound.value.teamData[teamId].guesses[index] = num
}

const recordScore = (teamId: string) => {
  const data = currentRound.value.teamData[teamId]
  const target = data.targetNumber
  const guess = data.guesses[2] as number
  const score = Math.abs(target - guess)
  
  data.finalScore = score
  
  // Recalculate total score from all rounds to avoid double-counting
  const team = props.game.teams.find(t => t.id === teamId)
  if (team) {
    team.totalScore = props.game.rounds.reduce((total, round) => {
      const roundScore = round.teamData[teamId]?.finalScore
      return total + (roundScore || 0)
    }, 0)
  }
}

const isRoundComplete = computed(() => {
  return props.game.teams.every(team => currentRound.value.teamData[team.id].finalScore !== null)
})

const handleNextRound = () => {
  if (props.game.currentRoundIndex < 2) {
    nextRound(props.game)
  } else {
    props.game.isCompleted = true
    showLeaderboard.value = true
  }
}

const sortedTeams = computed(() => {
  return [...props.game.teams].sort((a, b) => a.totalScore - b.totalScore)
})
</script>

<style scoped>
.team-tabs {
  background: white;
  border: 1px solid var(--q-primary);
  overflow: hidden;
}

.team-tab {
  transition: all 0.3s ease;
  color: var(--q-primary);
}

.team-tab.q-tab--active {
  /* Quasar handles active-bg-color, but we can add extra styling here if needed */
}
</style>
