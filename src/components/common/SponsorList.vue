<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { SearchOutlined, CloseOutlined } from '@antdv-next/icons'
import type { TableColumnType } from 'antdv-next'

interface Sponsor {
    no: number
    name: string
    sponsorAmount: number
    sponsorTime: string
    message: string
}

const sponsors = ref<Sponsor[]>([
    {
        no: 1,
        name: 'Heaven🏊🌠',
        sponsorAmount: 10,
        sponsorTime: '2025-04-10 11:13:28',
        message: '请你喝瑞幸'
    }
])

const searchInput = ref()

const state = reactive({
    searchText: '',
    searchedColumn: '',
    currentPage: 1,
    pageSize: 2
})

const columns: TableColumnType<Sponsor>[] = [
    {
        title: '序号',
        dataIndex: 'no'
    },
    {
        title: '赞助人',
        dataIndex: 'name',
        filterDropdown: true,
        onFilter: (value, record) =>
            record.name.toString().toLowerCase().includes(String(value).toLowerCase()),
        filterDropdownProps: {
            onOpenChange: (visible) => {
                if (visible) {
                    setTimeout(() => {
                        searchInput.value?.focus()
                    }, 100)
                }
            }
        }
    },
    {
        title: '赞助金额(元)',
        dataIndex: 'sponsorAmount',
        sorter: (a: Sponsor, b: Sponsor) => a.sponsorAmount - b.sponsorAmount
    },
    {
        title: '赞助时间',
        dataIndex: 'sponsorTime'
    },
    {
        title: '留言',
        dataIndex: 'message'
    }
]

const onPageChange = (page: number) => {
    state.currentPage = page
}

const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm()
    state.searchText = selectedKeys[0]
    state.searchedColumn = dataIndex
}

const handleReset = (clearFilters) => {
    clearFilters({ confirm: true })
    state.searchText = ''
}
</script>
<template>
    <a-card>
        <a-table
            :columns="columns"
            :data-source="sponsors"
            :pagination="{
                current: state.currentPage,
                pageSize: state.pageSize,
                total: sponsors.length,
                onChange: onPageChange
            }"
            rowKey="name"
        >
            <template
                #filterDropdown="{
                    setSelectedKeys,
                    selectedKeys,
                    confirm,
                    clearFilters,
                    column
                }"
            >
                <div style="padding: 8px">
                    <a-input
                        ref="searchInput"
                        :placeholder="`搜索${column.title}`"
                        :value="selectedKeys[0]"
                        style="width: 188px; margin-bottom: 8px; display: block"
                        @change="(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])"
                        @pressEnter="handleSearch(selectedKeys, confirm, column.dataIndex)"
                    />
                    <a-button
                        type="primary"
                        size="small"
                        style="width: 90px; margin-right: 8px"
                        @click="handleSearch(selectedKeys, confirm, column.dataIndex)"
                    >
                        <template #icon><SearchOutlined /></template>
                        搜索
                    </a-button>
                    <a-button size="small" style="width: 90px" @click="handleReset(clearFilters)">
                        <template #icon><CloseOutlined /></template>
                        重置
                    </a-button>
                </div>
            </template>
            <template #filterIcon="{ filtered }">
                <search-outlined :style="{ color: filtered ? '#108ee9' : undefined }" />
            </template>
            <template #bodyCell="{ text, column }">
                <span v-if="state.searchText && state.searchedColumn === column.dataIndex">
                    <template
                        v-for="(fragment, i) in text
                            .toString()
                            .split(
                                new RegExp(`(?<=${state.searchText})|(?=${state.searchText})`, 'i')
                            )"
                    >
                        <mark
                            v-if="fragment.toLowerCase() === state.searchText.toLowerCase()"
                            :key="i"
                            class="highlight"
                        >
                            {{ fragment }}
                        </mark>
                        <template v-else>{{ fragment }}</template>
                    </template>
                </span>
            </template>
        </a-table>
    </a-card>
</template>

<style scoped lang="scss">
.highlight {
    background-color: rgb(255, 192, 105);
    padding: 0;
}
</style>
