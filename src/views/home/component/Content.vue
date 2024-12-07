<script setup lang="ts">
import Website from '@/views/home/component/Website.vue'
</script>

<template>
    <div>
        <div class="hp_cont">
            <!--            <div class="searchBox">-->
            <!--                <a-input-search-->
            <!--                    style="width: 100%"-->
            <!--                    v-model:value="keyword"-->
            <!--                    enter-button-->
            <!--                    @search="onSearch"-->
            <!--                    :size="searchInputSize"-->
            <!--                    allow-clear-->
            <!--                    ref="searchInputRef"-->
            <!--                >-->
            <!--                    <template #addonBefore>-->
            <!--                        <a-select-->
            <!--                            v-model:value="selectedEngine"-->
            <!--                            :size="searchInputSize"-->
            <!--                            class="engine-select"-->
            <!--                        >-->
            <!--                            <a-select-option-->
            <!--                                v-for="(engine, key) in engines"-->
            <!--                                :key="key"-->
            <!--                                :value="engine.id"-->
            <!--                                >{{ engine.name }}</a-select-option-->
            <!--                            >-->
            <!--                        </a-select>-->
            <!--                    </template>-->
            <!--                </a-input-search>-->
            <!--            </div>-->
        </div>

        <div class="mainContainer">
            <div class="scrollCont">
                <div class="vs_cont">
                    <div class="mc_caro">
                        <div class="musCard">
                            <template v-for="_i in 5" :key="_i">
                                <a-button>Button</a-button>
                            </template>
                        </div>
                    </div>
                    <div class="vs">
                        <Website />
                        <Footer />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.hp_cont {
    width: 80%;
    margin: auto;
    position: relative;
}

//.searchBox {
//    position: fixed;
//    left: 0;
//    right: 0;
//    margin: auto;
//    padding: 0 30%;
//    max-width: none;
//    top: 20%;
//    height: 100%;
//
//    .engine-select {
//        width: 100px;
//    }
//
//    :deep(.ant-input-group-addon) {
//        opacity: 0.2;
//        background: white;
//    }
//
//    :deep(.ant-input-affix-wrapper) {
//        opacity: 0.2;
//    }
//}

.navAndContent {
    padding: 0 20%;
    margin-top: 120px;
    position: relative;
    transition: background-color 0.4s ease-in-out 0s;
    --content-min-width: 750px;
}

.mainContainer {
    display: block;
    top: calc(5vh + 9.0625rem);
    min-width: 768px;
    overflow-y: visible;
    width: 100%;
    bottom: 0;
    position: absolute;
    z-index: 1;

    .scrollCont {
        outline: none;
        width: 80%;
        margin: 0 auto;
        -ms-overflow-style: none;
        overflow-x: visible;
        overflow-y: visible;
        bottom: 0;
        position: relative;
        top: calc(100vh - 410px);

        .vs_cont {
            transition: all 0.2s;
            top: calc(100% - 2.9375rem);
            position: relative;
            width: 100%;
            color: #111;

            .mc_caro {
                margin: auto;
                text-align: right;
                bottom: 0;
                position: relative;

                .musCard {
                    text-align: left;
                    right: 0;
                    display: inline-block;
                    margin-bottom: 0.5rem;
                    position: relative;
                    user-select: none;
                }
            }

            .vs {
                width: 100%;
            }
        }
    }
}
</style>
