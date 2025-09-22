<script setup lang="ts">
import { ref, onMounted } from 'vue'

const isFixedFooter = ref<boolean>(true)

function handleScroll() {
    // 根据页面滚动状态修改 isFixedFooter 的值
    isFixedFooter.value = document.body.scrollHeight < window.innerHeight
    console.log('document.body.scrollHeight', document.body.scrollHeight)
    console.log('window.innerHeight', window.innerHeight)
    console.log('isFixedFooter', isFixedFooter.value)
}

const defaultClasses = 'footer'
const additionalClasses = () => {
    return {
        dynamicFooter: isFixedFooter.value
        // showFooter: isFixedFooter.value
    }
}

onMounted(() => {
    // console.log('document.body.scrollHeight', document.body.scrollHeight)
    // console.log('window.innerHeight', window.innerHeight)
    // console.log('isFixedFooter', isFixedFooter.value)
    // 监听页面滚动事件
    window.addEventListener('scroll', handleScroll)
})
</script>

<template>
    <footer class="footer">
        <div class="wrapper">
            <div class="links">
                <p>
                    <span>© 2024 BreadJ</span>
                    <a href="https://beian.miit.gov.cn" target="_blank">粤ICP备2024167887号-2</a>
                    <a
                        class="ygawb"
                        href="https://beian.mps.gov.cn/#/query/webSearch?code=44011102483768"
                        target="_blank"
                        ><img src="/gh.png" /> 粤公网安备44011102483768号</a
                    >
                </p>
                <p>
                    <a
                        class="upyun"
                        href="https://www.upyun.com/?utm_source=lianmeng&utm_medium=referral"
                        target="_blank"
                        >本网站由
                        <img src="/upyun.png" alt="又拍云" />
                        提供CDN加速/云存储服务</a
                    >
                </p>
                <p>
                    游戏内数据来自于
                    <a target="_blank" href="https://communitydragon.org" rel="noreferrer"
                        >CommunityDragon</a
                    >
                    和
                    <a target="_blank" href="https://leagueoflegends.fandom.com/" rel="noreferrer"
                        >League of Legends Wiki</a
                    >
                    和
                    <a target="_blank" href="https://lol.qq.com/" rel="noreferrer">英雄联盟官网</a
                    >。
                </p>
                <p>
                    BreadJ was created under Riot Games'
                    <a target="_blank" href="https://www.riotgames.com/en/legal" rel="noreferrer"
                        >"Legal Jibber Jabber"</a
                    >
                    policy using assets owned by Riot Games. Riot Games does not endorse or sponsor
                    this project.
                </p>
                <p class="footer-links">
                    <a target="_blank" href="https://space.bilibili.com/307007305" rel="noreferrer"
                        >联系我们</a
                    >
                </p>
            </div>
        </div>
    </footer>
</template>

<style scoped lang="scss">
$height: 14px;

.footer {
    width: 100%;
    position: relative;
    text-align: center;
    color: #aaa;
    font-size: $height;
    padding: calc(var(--marginLG) * 1px) 0;

    .wrapper {
        background-color: #333;
        padding: calc(var(--padding) * 1px);

        //使用CSS变量设置圆角
        border-radius: calc(var(--borderRadius) * 1px);

        .links {
            p {
                margin-block-end: 5px;
            }

            p:last-child {
                margin-block-end: 0;
            }

            a {
                color: #aaa;
                margin-inline: 5px;
                text-decoration: none;

                &:hover {
                    text-decoration: underline;
                }
            }

            .ygawb img {
                width: $height;
                vertical-align: top;
                object-fit: contain;
            }

            .upyun img {
                height: $height;
            }
        }

        .footer-links a {
            color: #c9aa71;
            text-decoration: none;
            transition: color 0.3s ease;
        }
    }
}
</style>
