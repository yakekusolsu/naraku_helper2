<script setup>
const props = defineProps({
  modelValue: [String, Number],
  label: String,
  hint: String,
  type: { type: String, default: 'text' },
  textarea: Boolean,
  required: Boolean,
  maxLength: Number,
  minLength: Number,
  placeholder: String,
  error: String,
  inputmode: String,
})

defineEmits(['update:modelValue'])
</script>

<template>
  <label class="field" :class="{ 'has-error': error }">
    <span class="label">{{ label }} <b v-if="required">必須</b></span>
    <span v-if="hint" class="hint">{{ hint }}</span>

    <textarea
      v-if="textarea"
      :value="modelValue"
      :maxlength="maxLength"
      :minlength="minLength"
      :placeholder="placeholder"
      :aria-invalid="Boolean(error)"
      @input="$emit('update:modelValue', $event.target.value)"
    />
    <input
      v-else
      :type="type"
      :value="modelValue"
      :maxlength="maxLength"
      :minlength="minLength"
      :inputmode="inputmode"
      :placeholder="placeholder"
      :aria-invalid="Boolean(error)"
      @input="$emit('update:modelValue', $event.target.value)"
    />

    <span v-if="error" class="field-error">{{ error }}</span>
    <span v-if="maxLength" class="counter">{{ String(modelValue ?? '').length }} / {{ maxLength }}</span>
  </label>
</template>
