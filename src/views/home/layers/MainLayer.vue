<script setup lang="ts">
import Header from '@/views/home/component/Header.vue'
import SearchBox from '@/views/home/component/SearchBox.vue'
import Content from '@/views/home/component/Content.vue'
import NewsCard from '@/views/home/component/NewsCard.vue'
import { CustomShortcut } from '@/components/CustomShortcut'
</script>

<template>
    <Header />
    <SearchBox />
    <NewsCard />
    <CustomShortcut />
    <Content />
</template>

<style scoped lang="scss"></style>
