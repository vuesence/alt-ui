<script setup lang="ts">
/**
 * @component AltInput
 * @description Text input with label, validation states, and v-model support.
 *
 * CSS Classes:
 * - `compact` — reduced padding and font size
 *
 * @cssclass compact - Smaller input size
 *
 * @example
 * <AltInput v-model="email" label="Email" type="email" required />
 *
 * @example
 * <AltInput v-model="name" state="error" error-message="Required" placeholder="Enter name" />
 */
import { computed, useAttrs } from "vue";
import AltIcon from "../base/AltIcon.vue";
import { useUniqueId } from "../../utils/useUniqueId";

interface AltInputProps {
  /**
   * The placeholder text for the input
   */
  placeholder?: string;
  /**
   * The type of input (text, number, email, etc.)
   */
  type?: string;
  /**
   * The state of the input (default, error, success)
   */
  state?: "default" | "error" | "success";
  /**
   * The label text for the input
   */
  label?: string;
  /**
   * Explicit id for the input element (auto-generated when omitted)
   */
  id?: string;
  /**
   * Validation error message announced to assistive technologies
   */
  errorMessage?: string;
  /**
   * Whether the input is required
   */
  required?: boolean;
  /**
   * Whether the input is disabled
   */
  disabled?: boolean;
  /**
   * Accessible label for the clear button
   */
  clearLabel?: string;
  /**
   * Show clear button on the right side
   */
  clearable?: boolean;
}

const props = withDefaults(defineProps<AltInputProps>(), {
  placeholder: "",
  type: "text",
  state: "default",
  label: "",
  id: "",
  errorMessage: "",
  required: false,
  disabled: false,
  clearLabel: "",
  clearable: false,
});

const modelValue = defineModel<string | number | boolean>();
const attrs = useAttrs();

const generatedId = useUniqueId("alt-input");
const inputId = computed(() => props.id || generatedId);
const errorId = computed(() =>
  props.errorMessage ? `${inputId.value}-error` : ""
);

const describedBy = computed(() => {
  const ids: string[] = [];

  if (typeof attrs["aria-describedby"] === "string") {
    ids.push(attrs["aria-describedby"]);
  }

  if (errorId.value) {
    ids.push(errorId.value);
  }

  return ids.length > 0 ? ids.join(" ") : undefined;
});

const hasClearButton = computed(() => {
  if (!props.clearable || props.disabled) {
    return false;
  }

  if (modelValue.value === undefined || modelValue.value === null) {
    return false;
  }

  return String(modelValue.value).length > 0;
});

function clearInput() {
  modelValue.value = "";
}

defineOptions({ inheritAttrs: false });
</script>

<template>
  <div class="input-wrapper">
    <label v-if="props.label" :for="inputId" class="input-label">
      {{ props.label }}
      <span v-if="props.required" class="required">*</span>
    </label>
    <div class="input-control" :class="{ 'has-clear': props.clearable }">
      <input
        v-bind="$attrs"
        :id="inputId"
        v-model="modelValue"
        :type="props.type"
        :placeholder="props.placeholder"
        :required="props.required"
        :disabled="props.disabled"
        :aria-invalid="props.state === 'error' ? true : undefined"
        :aria-describedby="describedBy"
        class="base-input alt-input"
        :class="[props.state, { disabled: props.disabled }]"
      />
      <button
        v-if="hasClearButton"
        type="button"
        class="clear-btn"
        :aria-label="props.clearLabel || 'Clear input'"
        @click="clearInput"
      >
        <AltIcon name="interface/cancel" :size="14" />
      </button>
    </div>
    <p v-if="props.errorMessage" :id="errorId" class="input-error" role="alert">
      {{ props.errorMessage }}
    </p>
  </div>
</template>

<style scoped>
.input-wrapper {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: var(--alt-space-1);
  width: 100%;
}

.input-control {
  position: relative;
  width: 100%;

  &.has-clear {
    .base-input {
      padding-right: calc(var(--alt-space-8) + var(--alt-space-1));
    }
  }
}

.input-label {
  font-size: var(--alt-font-size-00);
  color: var(--alt-c-text-2);
  font-weight: var(--alt-font-weight-medium);
}

.required {
  color: var(--alt-c-danger);
  margin-left: var(--alt-space-1);
}

.input-error {
  margin: 0;
  font-size: var(--alt-font-size-000);
  color: var(--alt-c-danger);
}

.base-input {
  width: 100%;
  min-height: 40px;
  padding: var(--alt-space-2) var(--alt-space-3);
  font-size: var(--alt-font-size-1);
  border: 1px solid var(--alt-c-border-control);
  border-radius: var(--alt-radius-lg);
  background-color: var(--alt-c-surface-1);
  color: var(--alt-c-text-1);
  transition: var(--alt-transition-all);
  outline: none;

  &:focus {
    border-color: var(--alt-c-brand-1-500);
    box-shadow: var(--alt-focus-ring);
  }

  &::placeholder {
    color: var(--alt-c-text-3);
    font-size: var(--alt-font-size-0);
  }

  &:hover:not(.disabled) {
    border-color: var(--alt-c-brand-1-400);
  }

  &.error {
    border-color: var(--alt-c-danger);
    &:focus {
      box-shadow: 0 0 0 3px var(--alt-c-danger);
    }
  }

  &.success {
    border-color: var(--alt-c-success);
  }

  &.disabled {
    background-color: var(--alt-c-surface-2);
    cursor: not-allowed;
    opacity: 0.7;
  }
}

.clear-btn {
  position: absolute;
  top: 50%;
  right: var(--alt-space-2);
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  border: none;
  border-radius: var(--alt-radius-sm);
  background: transparent;
  color: var(--alt-c-icon-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background-color var(--alt-duration-fast) var(--alt-ease-in-out),
    color var(--alt-duration-fast) var(--alt-ease-in-out);

  &:hover {
    background-color: var(--alt-c-surface-2);
    color: var(--alt-c-icon-default);
  }
}

@media (max-width: 600px) {
  .base-input {
    min-height: 44px;
  }
}
</style>
