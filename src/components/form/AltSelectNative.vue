<script setup lang="ts">
/**
 * @component AltSelectNative
 * @description Native HTML select with customized appearance using CSS `appearance: base-select`.
 * Lighter alternative to AltSelect
 *
 * @example
 * <AltSelectNative v-model="country" label="Country" :options="countries" />
 */
import { computed, useId } from "vue";

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

interface AltSelectProps {
  /**
   * Current selected value
   */
  modelValue?: string | number;
  /**
   * Array of options to display
   */
  options: SelectOption[];
  /**
   * Label text for the select
   */
  label?: string;
  /**
   * Accessible name when there is no visible label
   */
  ariaLabel?: string;
  /**
   * Placeholder text when no option is selected
   */
  placeholder?: string;
  /**
   * Whether the select is disabled
   */
  disabled?: boolean;
}

const props = withDefaults(defineProps<AltSelectProps>(), {
  modelValue: undefined,
  label: "",
  ariaLabel: "",
  placeholder: "",
  disabled: false,
});

const emit = defineEmits<{
  (e: "update:modelValue", value: string | number | undefined): void;
  (e: "change", value: string | number | undefined): void;
}>();

const selectId = `alt-select-native-${useId()}`;

const selectedValue = computed({
  get: () => props.modelValue,
  set: (newValue: string | number | undefined) => {
    emit("update:modelValue", newValue);
    emit("change", newValue);
  },
});
</script>

<template>
  <div
    class="alt-select"
    :class="{
      'alt-select--disabled': props.disabled,
    }"
  >
    <label v-if="props.label" :for="selectId" class="alt-select__label">
      {{ props.label }}
    </label>

    <select
      :id="selectId"
      v-model="selectedValue"
      :disabled="props.disabled"
      :aria-label="props.label ? undefined : props.ariaLabel || undefined"
    >
      <option v-if="props.placeholder" value="" disabled hidden>
        {{ props.placeholder }}
      </option>
      <option
        v-for="option in props.options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.alt-select {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--alt-space-2);

  label {
    color: var(--alt-c-text-2);
    font-size: var(--alt-font-size-00);
    font-weight: var(--alt-font-weight-medium);
  }

  select {
    width: 100%;
    min-height: 40px;
    appearance: base-select;
    display: flex;
    align-items: center;
    padding: var(--alt-space-2) var(--alt-space-3);
    border: 1px solid var(--alt-c-border-control);
    border-radius: var(--alt-radius-lg);
    background: var(--alt-c-surface-1);
    color: var(--alt-c-text-1);
    font-size: var(--alt-font-size-1);
    cursor: pointer;
    transition: var(--alt-transition-colors);

    &:hover:not(:disabled) {
      border-color: var(--alt-c-brand-1-400);
      background: var(--alt-c-surface-2);
    }

    &:focus-visible {
      border-color: var(--alt-c-brand-1-500);
      box-shadow: var(--alt-focus-ring);
      background: var(--alt-c-surface-1);
    }

    @media (max-width: 600px) {
      min-height: 44px;
    }
  }

  /* Selected value display */
  select::after {
    content: none;
  }
}

/* Picker (dropdown) styling — follows theme tokens in light/dark/contrast. */
select::picker(select) {
  border: 1px solid var(--alt-c-border);
  border-radius: var(--alt-radius-lg);
  background: var(--alt-c-surface-1);
  color: var(--alt-c-text-1);
  box-shadow: var(--alt-shadow-4);
  margin-top: 2px;
  opacity: 0;
  transform: translateY(-10px);
  transition: opacity 250ms, transform 250ms;
}

/* Options styling */
select option {
  padding: var(--alt-space-3) var(--alt-space-4);
  font-size: var(--alt-font-size-1);
  background: var(--alt-c-surface-1);
  color: var(--alt-c-text-1);
  cursor: pointer;
  transition: background-color 250ms ease-in-out, color 250ms ease-in-out;

  &:hover {
    background: var(--alt-c-surface-2);
  }

  &:checked {
    font-weight: bold;
    background: var(--alt-c-brand-soft);
    color: var(--alt-c-brand-text);
  }

  &:disabled {
    color: var(--alt-c-text-3);
    cursor: not-allowed;
  }
}

/* Picker icon styling */
select::picker-icon {
  color: var(--alt-c-text-3);
  margin-left: auto;
  transition: transform 250ms;
}

/* Rotate icon when select is open */
select:open::picker-icon {
  transform: rotate(180deg);
}

/* Disabled state */
.alt-select--disabled {
  select {
    background: var(--alt-c-surface-2);
    color: var(--alt-c-text-3);
    cursor: not-allowed;
  }
}
</style>
