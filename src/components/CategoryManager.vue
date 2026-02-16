<template>
  <q-card style="min-width: 350px" class="q-pa-sm">
    <q-card-section class="row items-center q-pb-none">
      <div class="text-h6 row items-center">
        <q-icon name="settings" class="q-mr-sm" color="primary" />
        Categories
      </div>
      <q-space />
      <q-btn icon="close" flat round dense v-close-popup />
    </q-card-section>

    <q-card-section>
      <div class="row q-gutter-sm items-start">
        <q-input
          v-model="newCategory"
          label="Add Category Pair"
          placeholder="e.g. Near vs Far"
          class="col"
          @keyup.enter="addCategory"
          dense
          outlined
        >
          <template v-slot:prepend>
            <q-icon name="add_circle" />
          </template>
        </q-input>
        <q-btn color="primary" icon="add" @click="addCategory" :disabled="!newCategory.trim()" unelevated padding="8px" />
      </div>

      <q-list bordered separator class="q-mt-md rounded-borders">
        <q-item-label header class="text-uppercase text-weight-bold text-grey-7">Standard Categories</q-item-label>
        <q-item v-for="cat in activeSeedCategories" :key="cat">
          <q-item-section avatar>
            <q-icon name="stars" color="amber-8" />
          </q-item-section>
          <q-item-section>{{ cat }}</q-item-section>
          <q-item-section side>
            <q-btn flat round color="negative" icon="delete" @click="hideSeedCategory(cat)" dense size="sm" />
          </q-item-section>
        </q-item>
        <q-item v-if="activeSeedCategories.length === 0">
          <q-item-section class="text-grey text-italic text-center">All standard categories hidden.</q-item-section>
        </q-item>

        <q-separator />
        <q-item-label header class="text-uppercase text-weight-bold text-grey-7">Custom Categories</q-item-label>
        <q-item v-for="(cat, index) in settings.customCategories" :key="index">
          <q-item-section avatar>
            <q-icon name="label" color="primary" />
          </q-item-section>
          <q-item-section>{{ cat }}</q-item-section>
          <q-item-section side>
            <q-btn flat round color="negative" icon="delete" @click="removeCategory(index)" dense size="sm" />
          </q-item-section>
        </q-item>
        <q-item v-if="settings.customCategories.length === 0">
          <q-item-section class="text-grey text-italic text-center">No custom categories yet.</q-item-section>
        </q-item>
      </q-list>

      <div class="q-mt-lg bg-blue-1 q-pa-sm rounded-borders row no-wrap items-center">
        <q-icon name="info" color="primary" class="q-mr-sm" size="sm" />
        <div class="text-caption text-primary">
          Select which categories to include in your games. 
          Your custom categories will be mixed into the pool when starting new rounds.
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore, SEED_CATEGORIES } from '@/composables/useGameStore'

const { settings } = useGameStore()
const newCategory = ref('')

const activeSeedCategories = computed(() => {
  return SEED_CATEGORIES.filter(cat => !settings.value.hiddenSeedCategories?.includes(cat))
})

const addCategory = () => {
  if (newCategory.value.trim()) {
    settings.value.customCategories.push(newCategory.value.trim())
    newCategory.value = ''
  }
}

const removeCategory = (index: number) => {
  settings.value.customCategories.splice(index, 1)
}

const hideSeedCategory = (cat: string) => {
  if (!settings.value.hiddenSeedCategories) {
    settings.value.hiddenSeedCategories = []
  }
  if (!settings.value.hiddenSeedCategories.includes(cat)) {
    settings.value.hiddenSeedCategories.push(cat)
  }
}
</script>
