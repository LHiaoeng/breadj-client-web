<template>
    <div>
        <h1>{{ title }}</h1>
        <h2>{{ subtitle }}</h2>
        <p>更新时间：{{ updateTime }}</p>
        <ul>
            <li v-for="item in hotSearchData" :key="item.index">
                <a :href="item.url" target="_blank">
                    {{ item.index }}. {{ item.title }} ({{ item.hot }})
                </a>
            </li>
        </ul>
    </div>
</template>

<script>
import { ref, onMounted } from 'vue'
// 假设你使用 `crypto-js` 库来生成 MD5
import md5 from 'crypto-js/md5'

export default {
    name: 'WeiboHotList', // 定义组件名称
    setup() {
        const title = ref('微博')
        const subtitle = ref('热搜榜')
        const updateTime = ref('')
        const hotSearchData = ref([])

        const fetchHotSearch = async () => {
            try {
                const response = await fetch('https://weibo.com/ajax/side/hotSearch', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        Referer: 'https://s.weibo.com',
                        Cookie: `${md5(Date.now()).toString()}:FG=1` // 使用 MD5 生成 Cookie
                    }
                })

                const jsonRes = await response.json()
                const tempArr = jsonRes.data.realtime.map((item, index) => ({
                    index: index + 1,
                    title: item.note,
                    hot: `${item.num}万`,
                    url: `https://s.weibo.com/weibo?q=${item.word_scheme}&t=31&band_rank=12&Refer=top`
                }))

                hotSearchData.value = tempArr
                updateTime.value = new Date().toLocaleString()
            } catch (error) {
                console.error('获取微博热搜榜失败', error)
            }
        }

        onMounted(() => {
            fetchHotSearch()
        })

        return {
            title,
            subtitle,
            updateTime,
            hotSearchData
        }
    }
}
</script>

<style scoped>
ul {
    list-style-type: none;
    padding: 0;
}

li {
    margin: 5px 0;
}

a {
    text-decoration: none;
    color: #3498db;
}

a:hover {
    text-decoration: underline;
}
</style>
