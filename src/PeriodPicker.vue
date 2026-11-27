<script setup>
import {computed,nextTick,onMounted,onUnmounted,ref,watch} from 'vue'
import {createSingle} from '@vuetify/v0'
import CalendarPane from './CalendarPane.vue'
import Icon from './Icon.vue'
const props=defineProps({modelValue:{type:Object,required:true},season:{type:Object,required:true}})
const emit=defineEmits(['update:modelValue'])
const labels=['С начала суток','С начала недели','С начала сезона','Свой период']
const modes=createSingle();const tickets=modes.onboard(labels.map((value,id)=>({id,value})))
const active=modes.selectedIndex
const stage=ref(''),overlay=ref(''),box=ref(),trigger=ref(),start=ref(),end=ref(),epoch=ref(0)
const fmt=d=>d.toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'})
const title=computed(()=>props.modelValue.start?fmt(props.modelValue.start)+'—'+fmt(props.modelValue.end):'Все даты')
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
const initialStart=computed(()=>start.value||today()),initialEnd=computed(()=>end.value||new Date(initialStart.value.getFullYear(),initialStart.value.getMonth()+1,1))
const hovered=ref(null)
const anchor=computed(()=>Boolean(start.value)!==Boolean(end.value)?(start.value||end.value):null)
const minEnd=computed(()=>{
 const s=start.value
 if(!s)return undefined
 // An existing one-day preset can still be unchecked in the end calendar.
 if(end.value&&+end.value===+s)return s
 return new Date(s.getFullYear(),s.getMonth(),s.getDate()+1)
})
const preview=computed(()=>anchor.value&&hovered.value!=null?hovered.value:null)
const daysFormat=new Intl.NumberFormat('ru-RU',{style:'unit',unit:'day',unitDisplay:'long'})
const civilDay=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
const duration=(a,b)=>daysFormat.format(Math.abs(civilDay(b)-civilDay(a))+1)
const summary=computed(()=>{
 if(start.value&&end.value)return 'Вы выбрали: '+duration(start.value,end.value)
 if(preview.value!=null)return 'Будет выбрано: '+duration(anchor.value,new Date(preview.value))
 if(anchor.value)return fmt(anchor.value)+' · Выберите вторую дату'
 return 'Даты не выбраны'
})
const summaryDates=computed(()=>{
 if(start.value&&end.value)return fmt(start.value)+' — '+fmt(end.value)
 if(preview.value==null)return undefined
 const bounds=[anchor.value,new Date(preview.value)].sort((a,b)=>a-b)
 return bounds.map(fmt).join(' — ')
})
function close(focus=true){stage.value='';overlay.value='';hovered.value=null;if(focus)nextTick(()=>trigger.value.focus())}
function open(){if(stage.value){close();return}stage.value='quick';nextTick(()=>box.value.querySelector('.quick button')?.focus())}
function select(i){tickets[i].select()}
function resetDraft(){start.value=props.modelValue.start;end.value=props.modelValue.end;select(props.modelValue.mode??3);hovered.value=null;epoch.value++}
function preset(i,immediate){if(i===3){resetDraft();stage.value='custom';nextTick(()=>box.value.querySelector('.calnav button:nth-child(2)')?.focus());return}
 const now=today();let s=new Date(now),e=new Date(now);if(i===1)s.setDate(s.getDate()-((s.getDay()+6)%7));if(i===2){s=new Date(props.season.start);e=new Date(Math.min(+now,+props.season.end));if(e<s)return}
 start.value=s;end.value=e;select(i);epoch.value++;overlay.value='';hovered.value=null;if(immediate)apply()
}
function pick(side,d){
 if(!d)return
 const v=new Date(d.getFullYear(),d.getMonth(),d.getDate())
 if(side==='end'&&minEnd.value&&v<minEnd.value)return
 const isStart=start.value&&+start.value===+v, isEnd=end.value&&+end.value===+v
 const fixed=anchor.value
 hovered.value=null;overlay.value='';select(3)
 if(isStart||isEnd){
   if(isStart&&(!isEnd||side==='start'))start.value=null
   else end.value=null
 }else if(fixed){
   start.value=v<fixed?v:fixed;end.value=v<fixed?fixed:v
 }else if(side==='start'){
   start.value=v;if(end.value&&v>end.value)end.value=null
 }else end.value=v
}
function clear(){start.value=null;end.value=null;hovered.value=null;select(3);overlay.value='';epoch.value++}
const valid=computed(()=>(!start.value&&!end.value)||(start.value&&end.value&&+start.value<=+end.value))
function apply(){if(!valid.value)return;emit('update:modelValue',{start:start.value,end:end.value,mode:active.value});close()}
function escape(e){if(e.key==='Escape'&&stage.value){e.stopPropagation();close()}}
function outside(e){if(!box.value?.contains(e.target))close(false);else if(overlay.value&&!e.target.closest('.navgroup'))overlay.value=''}
function keyQuick(e){const items=[...box.value.querySelectorAll('.quick button')],i=items.indexOf(document.activeElement);let j={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:items.length-1}[e.key];if(j!=null){e.preventDefault();items[(j+items.length)%items.length].focus()}}
onMounted(()=>document.addEventListener('pointerdown',outside));onUnmounted(()=>document.removeEventListener('pointerdown',outside))
watch(()=>props.season,()=>{if(props.modelValue.mode===2)preset(2,true)})
</script>
<template><div class="period" ref="box" @keydown="escape" @focusout="e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close(false)}">
<button ref="trigger" class="period-trigger" :aria-expanded="!!stage" aria-haspopup="menu" @click="open" @keydown.down.prevent="!stage&&open()"><Icon name="DateRange"/><span>{{title}}</span><Icon name="KeyboardArrowDown2"/></button>
<div v-if="stage==='quick'" class="quick popup" role="menu" aria-label="Выбор периода" @keydown="keyQuick"><button v-for="(v,i) in labels" :key="v" role="menuitem" @click="preset(i,true)">{{v}}</button></div>
<div v-if="stage==='custom'" class="picker popup" role="dialog" aria-label="Свой период">
<nav aria-label="Быстрые периоды" class="presets"><button v-for="(v,i) in labels.slice(0,3)" :class="{chosen:active===i}" @click="preset(i,false)">{{v}}</button></nav>
<CalendarPane v-for="side in ['start','end']" :key="side+epoch" :side="side" :start="start" :end="end" :min-date="side==='end'?minEnd:undefined" :preview="preview" :initial="side==='start'?initialStart:initialEnd" :overlay="overlay" @overlay="overlay=$event" @hover="hovered=$event" @pick="pick(side,$event)">
<span v-if="side==='start'" class="range-summary" role="status" :title="summaryDates">{{summary}}</span>
<template v-else><button type="button" class="reset" :disabled="!start&&!end" @click="clear">Сбросить даты</button><button class="small" @click="close()">Закрыть</button><button class="small primary" :disabled="!valid" @click="apply">Выбрать</button></template></CalendarPane>
</div></div></template>
