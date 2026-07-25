<script setup>
defineProps({ modelValue:[String,Number], label:String, hint:String, type:{type:String,default:'text'}, textarea:Boolean, required:Boolean, maxLength:Number, placeholder:String })
defineEmits(['update:modelValue'])
</script>
<template>
  <label class="field">
    <span class="label">{{ label }} <b v-if="required">必須</b></span>
    <span v-if="hint" class="hint">{{ hint }}</span>
    <textarea v-if="textarea" :value="modelValue" :maxlength="maxLength" :placeholder="placeholder" @input="$emit('update:modelValue',$event.target.value)" />
    <input v-else :type="type" :value="modelValue" :maxlength="maxLength" :placeholder="placeholder" @input="$emit('update:modelValue',$event.target.value)" />
    <span v-if="maxLength" class="counter">{{ String(modelValue ?? '').length }} / {{ maxLength }}</span>
  </label>
</template>
