<script setup lang="ts"></script>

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
    position: relative;
    width: 100%;
    padding: calc(var(--marginLG, 24) * 1px) 0;
    color: #aaa;
    font-size: $height;
    text-align: center;

    .wrapper {
        padding: calc(var(--padding, 16) * 1px);
        background-color: rgba(34, 34, 34, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        backdrop-filter: blur(12px) saturate(140%);

        .links {
            p {
                margin-block-end: 6px;
                line-height: 1.65;
                word-break: break-word;
            }

            p:last-child {
                margin-block-end: 0;
            }

            a {
                margin-inline: 5px;
                color: #aaa;
                text-decoration: none;

                &:hover {
                    text-decoration: underline;
                }
            }

            .ygawb img {
                width: $height;
                height: $height;
                vertical-align: -2px;
                object-fit: contain;
            }

            .upyun img {
                height: $height;
                vertical-align: -2px;
            }
        }

        .footer-links a {
            color: #c9aa71;
            text-decoration: none;
            transition: color 0.3s ease;
        }
    }
}

@media (max-width: 767px) {
    .footer {
        padding: 14px 0;
        font-size: 12px;

        .wrapper {
            padding: 12px;
        }
    }
}
</style>
