<script setup>
import {computed,ref,nextTick} from 'vue'
import {VueDatePicker} from '@vuepic/vue-datepicker'
import {ru} from 'date-fns/locale/ru'
import Icon from './Icon.vue'
const props=defineProps(['side','start','end','initial','overlay','preview','minDate'])
const emit=defineEmits(['pick','overlay','hover'])
const openingMonth=props.initial
const selection=computed(()=>[props.start,props.end].filter((d,i,a)=>d&&(i===0||!a[0]||+d!==+a[0])))
const stamp=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()
function track(e){
 if(e.pointerType==='touch')return
 const cell=e.target.closest('[role="gridcell"]')
 const day=cell?.getAttribute('aria-disabled')!=='true'&&cell?.querySelector('[data-day]')
 emit('hover',day?Number(day.dataset.day):null)
}
const months=Array.from({length:12},(_,i)=>new Intl.DateTimeFormat('ru',{month:'long'}).format(new Date(2026,i,1))).map(x=>x[0].toUpperCase()+x.slice(1))
const years=Array.from({length:201},(_,i)=>1900+i)
const base=ref(), heads=ref({})
const key=k=>props.side+k
const calendar=ref()
const visible=ref({year:openingMonth.getFullYear(),month:openingMonth.getMonth()})
function pickDay(d){
 const month=d.getMonth(),year=d.getFullYear()
 if(props.minDate&&stamp(d)<+props.minDate)return
 const offset=visible.value.month!==month||visible.value.year!==year
 emit('pick',d)
 if(offset){
   const fromGrid=base.value.contains(document.activeElement)&&document.activeElement.closest('[data-test-id^="dp-"][role="gridcell"]')
   calendar.value?.setMonthYear({month,year})
   if(fromGrid)nextTick(()=>base.value?.querySelector('[data-day="'+stamp(d)+'"]')?.closest('[role="gridcell"]')?.focus({preventScroll:true}))
 }
}
function show(k){
 const open=props.overlay!==key(k)
 emit('overlay',open?key(k):'')
 if(open)nextTick(()=>{let el=base.value.querySelector('.optionmenu [aria-selected=true]');el?.focus({preventScroll:true});el?.scrollIntoView({block:'nearest'})})
}
function dismiss(k){emit('overlay','');nextTick(()=>heads.value[k]?.focus())}
function choose(s,k,v){s.updateMonthYear(k==='month'?v:s.month,k==='year'?v:s.year);dismiss(k)}
function move(s,k,n){let d=new Date(s.year+(k==='year'?n:0),s.month+(k==='month'?n:0),1);if(d.getFullYear()>=1900&&d.getFullYear()<=2100)s.updateMonthYear(d.getMonth(),d.getFullYear());emit('overlay','')}
function menuKeys(e,k){if(e.key==='Escape'){e.stopPropagation();dismiss(k);return}const btn=[...e.currentTarget.querySelectorAll('button')],i=btn.indexOf(document.activeElement);let j={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:btn.length-1}[e.key];if(j!=null){e.preventDefault();btn[Math.max(0,Math.min(btn.length-1,j))].focus()}}
const dayClass=d=>{
 const n=stamp(d),{start,end,preview}=props
 if(props.minDate&&n<+props.minDate)return start&&n===+start?'fixed-start':''
 if(start&&n===+start||end&&n===+end)return 'endpoint'
 if(start&&end)return n>+start&&n<+end?'inside':''
 if(preview==null||!(start||end))return ''
 if(n===preview)return 'candidate'
 const fixed=+(start||end)
 return n>Math.min(fixed,preview)&&n<Math.max(fixed,preview)?'in-preview':''
}
</script>
<template><section class="pane" ref="base" :aria-label="side==='start'?'Начало периода':'Конец периода'" @pointerover="track" @pointerleave="emit('hover',null)" @focusin="track" @focusout="emit('hover',null)">
<h2>{{side==='start'?'Начало периода':'Конец периода'}}</h2>
<VueDatePicker ref="calendar" inline six-weeks="append" multi-dates focus-start-date arrow-navigation :transitions="false" :locale="ru" :week-start="1" :day-names="['Пн','Вт','Ср','Чт','Пт','Сб','Вс']" :model-value="selection" :start-date="openingMonth" :min-date="minDate" :year-range="[1900,2100]" :time-config="{enableTimePicker:false}" :config="{monthChangeOnScroll:false}" :action-row="{showSelect:false,showCancel:false,showPreview:false}" :ui="{dayClass}" auto-apply @update-month-year="visible=$event" @date-click="pickDay">
<template #day="{day,date}"><span :data-day="stamp(date)">{{day}}</span></template>
<template #month-year="s"><div class="calnav">
<div v-for="k in ['month','year']" :key="k" class="navgroup">
<button type="button" :aria-label="k==='month'?'Предыдущий месяц':'Предыдущий год'" @click="move(s,k,-1)"><Icon name="Img"/></button>
<button type="button" :ref="el=>heads[k]=el" :aria-label="(k==='month'?'Выбрать месяц: ':'Выбрать год: ')+(k==='month'?months[s.month]:s.year)" aria-haspopup="listbox" :aria-expanded="overlay===key(k)" @click="show(k)" @keydown.down.prevent="show(k)">{{k==='month'?months[s.month]:s.year}}</button>
<button type="button" :aria-label="k==='month'?'Следующий месяц':'Следующий год'" @click="move(s,k,1)"><Icon name="Img1"/></button>
<div v-if="overlay===key(k)" class="optionmenu" role="listbox" :aria-label="k==='month'?'Месяцы':'Годы'" @keydown="menuKeys($event,k)">
<button v-for="(item,i) in (k==='month'?months:years)" :key="item" type="button" role="option" :aria-selected="k==='month'?i===s.month:item===s.year" @click="choose(s,k,k==='month'?i:item)">{{item}}</button></div></div></div></template></VueDatePicker>
<footer><slot/></footer></section></template>
