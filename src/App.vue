<script setup>
import {ref,onMounted,onUnmounted,nextTick} from 'vue'
import Icon from './Icon.vue'
import PeriodPicker from './PeriodPicker.vue'
import avatar from './assets/imgImage577.png'
const seasons=[{label:'Сезон 2024/2025 лето',start:new Date(2025,4,1),end:new Date(2025,7,31)},{label:'Сезон 2025/2026 лето',start:new Date(2026,4,1),end:new Date(2026,7,31)}]
const season=ref(seasons[0]),period=ref({start:new Date(2026,10,27),end:new Date(2026,11,27),mode:3})
const menu=ref(''),query=ref(''),collapsed=ref(false),origin=ref(),notice=ref('')
function toggle(v,e){origin.value=e.currentTarget;menu.value=menu.value===v?'':v}
function dismiss(){menu.value='';nextTick(()=>origin.value?.focus())}
function outside(e){if(!e.target.closest('.host'))menu.value=''}
const rail=ref(null), hint=ref(null)
let hoverItem=null, focusItem=null, overHint=false, leaveTimer
const railItem=target=>target?.closest?.('[data-rail-item]')??null
function renderHint(){
 clearTimeout(leaveTimer)
 const item=hoverItem||focusItem
 const label=item?.querySelector('[data-rail-label]')
 // Use the rendered label: the rail can collapse manually or at a breakpoint.
 if(!label||!item.getClientRects().length||label.getClientRects().length){hint.value=null;return}
 const rect=item.getBoundingClientRect()
 hint.value={label:item.getAttribute('aria-label'),x:rail.value.getBoundingClientRect().right+2,y:rect.top+rect.height/2}
}
function clearHint(){hoverItem=null;focusItem=null;overHint=false;renderHint()}
function onHover(e){
 if(e.pointerType==='touch')return
 const item=railItem(e.target)
 if(!item||item===railItem(e.relatedTarget))return
 hoverItem=item;overHint=false;renderHint()
}
function onLeave(e){
 const item=railItem(e.target)
 if(!item||item===railItem(e.relatedTarget))return
 hoverItem=null
 clearTimeout(leaveTimer)
 leaveTimer=setTimeout(()=>{if(!overHint)renderHint()},100)
}
function onFocus(e){focusItem=e.target.matches(':focus-visible')?railItem(e.target):null;renderHint()}
function escapeHint(e){if(e.key==='Escape'&&hint.value)clearHint()}
onMounted(()=>{
 document.addEventListener('pointerdown',outside)
 document.addEventListener('keydown',escapeHint)
 window.addEventListener('resize',clearHint)
 window.addEventListener('scroll',clearHint,true)
})
onUnmounted(()=>{
 clearTimeout(leaveTimer)
 document.removeEventListener('pointerdown',outside)
 document.removeEventListener('keydown',escapeHint)
 window.removeEventListener('resize',clearHint)
 window.removeEventListener('scroll',clearHint,true)
})
function csv(){const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeffРейс;Дата\r\n'],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='Рейсы.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
</script>
<template><div class="shell" :class="{collapsed}" @keydown.esc="menu&&dismiss()"><aside ref="rail" @pointerover="onHover" @pointerout="onLeave" @pointerdown="clearHint" @focusin="onFocus" @focusout="focusItem=null;renderHint()">
<div class="logo"><Icon name="Subtract"/><b>СКВДУ</b></div><div class="navitem selected" data-rail-item tabindex="0" role="group" aria-current="page" aria-label="Рейсы"><Icon name="Icon"/><span data-rail-label>Рейсы</span></div><Icon name="Frame2087331395" class="divider"/>
<div class="railfoot"><div class="contactbox"><template v-for="(name,i) in ['Контакты','Поддержка']"><Icon v-if="i" name="Frame2087332047" class="divider"/><div class="host"><button class="contact" data-rail-item @click="toggle(name,$event)" :aria-expanded="menu===name" :aria-label="name"><Icon :name="i?'SupportAgent':'PhoneInTalk'"/><b data-rail-label>{{name}}</b><Icon name="KeyboardArrowDown"/></button><div v-if="menu===name" class="note">{{i?'Канал поддержки не указан':'Контакты организации не указаны'}}</div></div></template></div>
<div class="navitem settings" data-rail-item tabindex="0" role="group" aria-label="Настройки"><Icon name="Icon1"/><span data-rail-label>Настройки</span></div><Icon name="Frame2087331396" class="divider"/><Icon name="Line290" class="divider"/>
<button class="navitem collapse" @click="collapsed=!collapsed" :aria-label="collapsed?'Развернуть меню':'Свернуть меню'"><Icon name="Icon2"/></button></div></aside>
<main><header><div class="host season"><button @click="toggle('season',$event)" :aria-expanded="menu==='season'"><Icon name="GraphicEq"/><span>{{season.label}}</span><Icon name="KeyboardArrowDown1"/></button><div v-if="menu==='season'" class="basicmenu popup"><button v-for="s in seasons" @click="season=s;dismiss()">{{s.label}}</button></div></div>
<div class="host company"><button @click="toggle('org',$event)" :aria-expanded="menu==='org'"><span>ООО АгромашТехЧеляб Сибирь</span><Icon name="KeyboardArrowDown1"/></button><div v-if="menu==='org'" class="basicmenu popup"><button @click="dismiss()">ООО АгромашТехЧеляб Сибирь</button></div></div><div class="avatar"><img :src="avatar" alt="Профиль пользователя"></div></header>
<div class="toolbar"><h1>Рейсы</h1><label class="search"><Icon name="Search"/><input v-model="query" type="search" aria-label="Найти рейс" placeholder="Найти"></label><div class="actions">
<div class="host"><button class="filters" :aria-expanded="menu==='filters'" @click="toggle('filters',$event)">Фильтры<Icon name="FilterAlt"/></button><div v-if="menu==='filters'" class="basicmenu popup tools"><b>Фильтры рейсов</b><div>Период задаётся кнопкой календаря.</div><button @click="period={start:null,end:null,mode:3};query='';dismiss()">Сбросить фильтры</button></div></div>
<button class="tool" title="Скачать CSV" aria-label="Скачать CSV" @click="csv"><Icon name="FileDownload"/></button><div class="host"><button class="tool columns" aria-label="Настройки столбцов" :aria-expanded="menu==='cols'" @click="toggle('cols',$event)"><Icon name="ViewColumn"/></button><div v-if="menu==='cols'" class="basicmenu popup tools"><b>Столбцы рейсов</b><div>Нет данных для настройки столбцов.</div></div></div>
<PeriodPicker v-model="period" :season="season"/></div></div>
<p v-if="query.trim()" class="noresults" role="status">По запросу «{{query}}» рейсов не найдено.</p>
</main>
<Teleport to="body"><div v-if="hint" class="rail-hint" role="tooltip"
 :style="{left:hint.x+'px',top:hint.y+'px'}"
 @pointerenter="overHint=true" @pointerleave="overHint=false;renderHint()">{{hint.label}}</div></Teleport>
</div></template>
<style scoped>
.rail-hint{position:fixed;z-index:30;transform:translateY(-50%);padding:3px 8px;border-radius:4px;background:#fff;color:#475467;box-shadow:0 3px 10px #10182824;font:400 14px/20px Roboto,Arial,sans-serif;white-space:nowrap}
</style>
