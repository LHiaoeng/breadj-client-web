<script setup lang="ts">
import Header from '@/views/home/component/Header.vue'
import SnowOverlay from '@/views/home/component/SnowOverlay.vue'
import SearchBox from '@/views/home/component/SearchBox.vue'
import Content from '@/views/home/component/Content.vue'
import CardLayer from '@/views/home/layers/CardLayer.vue'
</script>

<template>
    <Header />
    <SnowOverlay />
    <SearchBox />
    <CardLayer />
    <Content />
</template>

<style scoped lang="scss"></style>
