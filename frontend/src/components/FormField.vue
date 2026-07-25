<script setup>
const props = defineProps({
  modelValue: [String, Number],
  fieldId: String,
  label: String,
  hint: String,
  type: { type: String, default: 'text' },
  textarea: Boolean,
  required: Boolean,
  optional: Boolean,
  maxLength: Number,
  minLength: Number,
  placeholder: String,
  error: String,
  inputmode: String,
  autocomplete: String,
})

defineEmits(['update:modelValue'])
</script>

<template>
  <label class="field" :class="{ 'has-error': error }" :for="fieldId">
    <span class="label-row"><span class="label">{{ label }} <b v-if="required">必須</b><em v-else-if="optional">任意</em></span><span v-if="minLength" class="minimum">{{ minLength }}文字以上</span></span>
    <span v-if="hint" :id="`${fieldId}-hint`" class="hint">{{ hint }}</span>
    <textarea v-if="textarea" :id="fieldId" :value="modelValue" :maxlength="maxLength" :minlength="minLength" :placeholder="placeholder" :aria-invalid="Boolean(error)" :aria-describedby="error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined" @input="$emit('update:modelValue', $event.target.value)"/>
    <input v-else :id="fieldId" :type="type" :value="modelValue" :maxlength="maxLength" :minlength="minLength" :inputmode="inputmode" :autocomplete="autocomplete" :placeholder="placeholder" :aria-invalid="Boolean(error)" :aria-describedby="error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined" @input="$emit('update:modelValue', $event.target.value)"/>
    <div class="field-meta"><span v-if="error" :id="`${fieldId}-error`" class="field-error">{{ error }}</span><span v-else></span><span v-if="maxLength" class="counter" :class="{ near: String(modelValue ?? '').length > maxLength * 0.85 }">{{ String(modelValue ?? '').length }} / {{ maxLength }}</span></div>
  </label>
</template>
