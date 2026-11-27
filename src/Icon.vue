<script setup>
defineProps({name:String})
const files=import.meta.glob('./assets/*.svg',{eager:true,query:'?url',import:'default'})
</script>
<template><img alt="" :src="files['./assets/img'+name+'.svg']" class="icon" draggable="false"></template>
