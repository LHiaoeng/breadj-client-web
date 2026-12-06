<template>
    <main class="blog">
        <header class="blog-header">
            <h1>光影背景网</h1>
            <p>记录桌面壁纸、屏幕背景和日常搭配心得。</p>
        </header>

        <article>
            <h2>桌面壁纸怎么选尺寸</h2>
            <p>
                先到系统的显示设置里看分辨率。1920×1080、2560×1440 和 3840×2160 都是
                16:9，选同一比例、像素尺寸至少与屏幕相当的图片，能减少拉伸和放大带来的模糊。
            </p>
            <p>
                超宽屏可以直接找接近屏幕比例的图。比如 3440×1440 的屏幕，用普通 16:9
                壁纸填满时通常会裁掉一部分上下边缘。遇到人物贴边的图，先预览一下头顶和脚下有没有被裁掉，再决定是否换图。
            </p>
        </article>

        <article>
            <h2>怎样搭配背景让桌面图标更清楚</h2>
            <p>
                先看看图标平时放在哪边。图标集中在左侧，就选主体靠右、左侧有大片颜色相近区域的图片。天空、墙面或阴影都适合放图标，细碎的树叶和密集的灯光容易干扰文件名阅读。
            </p>
            <p>
                换好后回桌面看一眼最小的文件名，尤其留意文字是否跨过明暗交界。如果读起来费劲，可以先试着挪动裁剪位置。图标区依旧太亮时，再给原图的副本加一点暗色渐变。
            </p>
        </article>

        <article>
            <h2>手机壁纸裁剪时怎么保留主体</h2>
            <p>
                横图改成手机壁纸，先用竖屏裁剪框对准最想保留的部分，例如人物的脸或画面里最有层次的一段山脊。左右空间有限时，尽量把完整的人脸或主要轮廓放进画面。
            </p>
            <p>
                设置前分别预览锁屏和主屏幕。锁屏顶部常有时间和通知，主屏幕底部有常用应用。把画面重点放在两块区域之间，并留一点边距，系统放大图片时也比较容易保住主体。
            </p>
        </article>

        <footer class="blog-footer">
            <span>© BreadJ</span>
            <a href="https://beian.miit.gov.cn/">粤ICP备2024167887号-2</a>
            <a href="https://beian.mps.gov.cn/#/query/webSearch?code=44011102483768"
                >粤公网安备44011102483768号</a
            >
        </footer>
    </main>
</template>

<style scoped>
.blog {
    --blog-bg: #f8f7f3;
    --blog-text: #242824;
    --blog-muted: #545d53;
    --blog-border: #dadfd7;

    display: block;
    min-height: 100%;
    padding: clamp(28px, 6vw, 68px) 20px 24px;
    color: var(--blog-text);
    font-size: 16px;
    line-height: 1.75;
    background: var(--blog-bg);
    transition: background-color 0.2s ease, color 0.2s ease;
}

:global([data-theme='dark']) .blog {
    --blog-bg: #141414;
    --blog-text: rgba(255, 255, 255, 0.88);
    --blog-muted: rgba(255, 255, 255, 0.65);
    --blog-border: rgba(255, 255, 255, 0.12);
}

.blog > * {
    max-width: 680px;
    margin-inline: auto;
}

.blog-header {
    margin-bottom: 32px;
}

.blog-header h1 {
    margin: 0;
    font-size: clamp(32px, 6vw, 46px);
    line-height: 1.25;
}

.blog-header p {
    margin: 12px 0 0;
    color: var(--blog-muted);
}

.blog article {
    padding-block: 22px;
    border-top: 1px solid var(--blog-border);
}

.blog article h2 {
    margin: 0 0 12px;
    font-size: 22px;
    line-height: 1.4;
}

.blog article p {
    margin: 0;
}

.blog article p + p {
    margin-top: 12px;
}

.blog-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    padding-top: 18px;
    color: var(--blog-muted);
    font-size: 13px;
    border-top: 1px solid var(--blog-border);
}

.blog-footer a {
    color: inherit;
    text-decoration: underline;
}
</style>
