<template>
  <div ref="container" class="relative w-0 min-w-full" @focusout="closeOnFocusLeave" @keydown.esc="open = false">
    <div
      class="flex items-center gap-x-1.5 rounded-md bg-white px-2 py-1 ring-1 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-indigo-600 dark:bg-gray-700 dark:ring-gray-600"
    >
      <MagnifyingGlassIcon class="h-4 w-4 flex-shrink-0 text-gray-400" aria-hidden="true" />
      <button
        v-if="field !== RULE_SEARCH_ALL"
        type="button"
        class="inline-flex flex-shrink-0 items-center gap-x-0.5 rounded bg-indigo-600 px-1.5 text-xs font-medium text-white hover:bg-indigo-500"
        :aria-label="`Search all fields instead of ${fieldLabel}`"
        @click="chooseField(RULE_SEARCH_ALL)"
      >
        {{ fieldLabel }}
        <XMarkIcon class="h-3 w-3" aria-hidden="true" />
      </button>
      <input
        ref="input"
        v-model="query"
        type="search"
        placeholder="Search rules"
        aria-label="Search rules"
        class="w-full min-w-0 border-0 bg-transparent p-0 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-0 dark:text-white"
        @focus="open = true"
        @click="open = true"
      />
    </div>
    <div
      v-if="open"
      class="absolute inset-x-0 z-10 mt-1 rounded-md bg-white p-2 shadow-lg ring-1 ring-black/5 dark:bg-gray-700 dark:ring-gray-600"
    >
      <div class="pb-1 text-xs font-semibold text-gray-500 dark:text-gray-300">Search in</div>
      <div class="flex flex-wrap gap-1">
        <button
          v-for="option in fieldOptions"
          :key="option.id"
          type="button"
          :aria-pressed="field === option.id"
          :class="[
            field === option.id
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500',
            'rounded-full px-2 py-0.5 text-xs font-medium',
          ]"
          @mousedown.prevent
          @click="chooseField(option.id)"
        >
          {{ option.label }}
        </button>
      </div>
    </div>
    <p v-if="query.trim()" class="mt-1 text-xs text-gray-400">{{ matchCount }} of {{ total }} rules</p>
  </div>
</template>

<script setup>
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/vue/20/solid";
import { RULE_SEARCH_ALL, RULE_SEARCH_FIELDS } from "~/utils/ruleSearch";

defineProps({
  matchCount: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
});

const query = defineModel("query", { type: String, default: "" });
const field = defineModel("field", { type: String, default: RULE_SEARCH_ALL });

const open = ref(false);
const container = ref(null);
const input = ref(null);
const fieldOptions = [{ id: RULE_SEARCH_ALL, label: "All fields" }, ...RULE_SEARCH_FIELDS];
const fieldLabel = computed(() => RULE_SEARCH_FIELDS.find((f) => f.id === field.value)?.label);

function chooseField(id) {
  field.value = id;
  input.value?.focus();
  open.value = false;
}

function closeOnFocusLeave(event) {
  if (!container.value?.contains(event.relatedTarget)) {
    open.value = false;
  }
}
</script>

<style>
::highlight(rule-search) {
  background-color: theme("colors.yellow.300");
  color: theme("colors.gray.900");
}
</style>
