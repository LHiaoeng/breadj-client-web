<script setup lang="ts">
import { ref } from 'vue'
import { LCU_ASSETS } from '../constants'
import { MYTHIC_ICON_FALLBACK_SVG } from './lcuHelpers'

interface Props {
    open: boolean
}

defineProps<Props>()

const emit = defineEmits(['close'])

const mythicIconSrc = ref<string>(LCU_ASSETS.mythicIconUrl)

const handleMythicIconError = () => {
    if (mythicIconSrc.value !== MYTHIC_ICON_FALLBACK_SVG) {
        mythicIconSrc.value = MYTHIC_ICON_FALLBACK_SVG
    }
}
</script>

<template>
    <a-modal
        :open="open"
        :footer="null"
        :closable="false"
        :width="560"
        centered
        wrap-class-name="lcu-hextech-modal-wrap"
        :mask-style="{ background: 'rgb(0 0 0 / 72%)' }"
        @cancel="emit('close')"
    >
        <div class="lcu-help-modal">
            <button
                type="button"
                class="lcu-help-close"
                aria-label="关闭帮助弹窗"
                @click="emit('close')"
            >
                ×
            </button>

            <div class="help-header">
                <div class="help-title">神话商城</div>
            </div>

            <!-- 1:1 复刻 Riot .help-modal-body-containers 三段横幅 -->
            <div class="help-rows">
                <div class="help-row row-1">
                    <div class="help-row-icon">
                        <img
                            :src="mythicIconSrc"
                            alt=""
                            width="58"
                            height="58"
                            referrerpolicy="no-referrer"
                            @error="handleMythicIconError"
                        />
                    </div>
                    <div class="help-row-text">
                        <div class="help-row-topic">神话商城</div>
                        <div class="help-row-desc">
                            新的神话商城现在会精选各种各样的专属内容。使用【神话精萃】以兑换它们。
                        </div>
                    </div>
                </div>

                <div class="help-row row-2">
                    <div class="help-row-icon">
                        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                            <circle
                                cx="24"
                                cy="24"
                                r="18"
                                stroke="#c8aa6e"
                                stroke-width="2"
                                stroke-dasharray="4 3"
                            />
                            <path
                                d="M24 13v11l7 4"
                                stroke="#f0e6d2"
                                stroke-width="2.4"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            />
                        </svg>
                    </div>
                    <div class="help-row-text">
                        <div class="help-row-topic">正在轮换的奖励</div>
                        <div class="help-row-desc">
                            神话商店中的所有内容仅在限定时间内可供获取。内容会在每日和每周轮换。多回来看看新的道具！
                        </div>
                    </div>
                </div>

                <div class="help-row row-3">
                    <div class="help-row-icon">
                        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                            <path
                                d="M24 8l4.2 10.6L39 20l-8.4 7.4L33 38l-9-5.4L15 38l2.4-10.6L9 20l10.8-1.4L24 8z"
                                stroke="#c8aa6e"
                                stroke-width="2"
                                fill="rgb(200 155 60 / 18%)"
                            />
                        </svg>
                    </div>
                    <div class="help-row-text">
                        <div class="help-row-topic">第二次机会</div>
                        <div class="help-row-desc">
                            至臻皮肤和其它专属道具将在稍后一段时间里被精选到这里。请经常回来查看更新。
                        </div>
                    </div>
                </div>
            </div>

            <div class="help-footer">
                <button type="button" class="lcu-hextech-btn" @click="emit('close')">
                    开始购物
                </button>
            </div>
        </div>
    </a-modal>
</template>

<style lang="scss" scoped>
.lcu-help-modal {
    position: relative;
    width: 100%;
    padding: 18px 0 20px;
    color: #f0e6d2;
    background: #010a13;
    border: 2px solid #463714;
    box-shadow: 0 24px 64px rgb(0 0 0 / 92%), inset 0 0 0 1px rgb(200 170 110 / 14%);
}

.lcu-help-close {
    position: absolute;
    top: 12px;
    right: 14px;
    z-index: 10;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    color: #cdbe91;
    font-weight: 400;
    font-size: 20px;
    line-height: 1;
    background: transparent;
    border: none;
    cursor: pointer;

    &:hover {
        color: #f0e6d2;
    }
}

.help-header {
    padding: 0 24px 16px;
    text-align: center;
}

.help-title {
    color: #a09b8c;
    font-weight: 700;
    font-size: 18px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    line-height: 22px;
    letter-spacing: 0.05em;
}

.help-rows {
    display: flex;
    flex-direction: column;
}

.help-row {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 120px;
    padding: 16px 28px 16px 18px;
    overflow: hidden;

    &.row-1 {
        background: linear-gradient(90deg, rgb(24 44 58 / 85%) 0%, rgb(1 11 16 / 96%) 55%);
    }

    &.row-2 {
        background: linear-gradient(90deg, rgb(32 30 52 / 85%) 0%, rgb(1 11 16 / 96%) 55%);
    }

    &.row-3 {
        background: linear-gradient(90deg, rgb(52 40 28 / 85%) 0%, rgb(1 11 16 / 96%) 55%);
    }
}

.help-row-icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 100px;
    height: 100px;

    img {
        display: block;
        width: 58px;
        height: 58px;
        filter: drop-shadow(0 0 14px rgb(196 130 232 / 55%));
    }

    svg {
        width: 52px;
        height: 52px;
    }
}

.help-row-text {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding-left: 14px;
    text-align: left;
}

.help-row-topic {
    margin-bottom: 4px;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 14px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    line-height: 24px;
    letter-spacing: 0.07em;
}

.help-row-desc {
    color: #a09b8c;
    font-weight: 400;
    font-size: 12px;
    font-family: 'LoL Body', 'LoL Body CN', 'Microsoft YaHei', sans-serif;
    line-height: 20px;
    letter-spacing: 0.03em;
}

.help-footer {
    display: flex;
    justify-content: center;
    margin-top: 18px;
}

.lcu-hextech-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 112px;
    height: 34px;
    padding: 0 22px;
    color: #cdbe91;
    font-weight: 700;
    font-size: 14px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    letter-spacing: 0.06em;
    background: #1e2328;
    border: 2px solid transparent;
    border-image: linear-gradient(180deg, #c8aa6e, #785a28) 1;
    cursor: pointer;
    transition: all 160ms ease;

    &:hover {
        color: #f0e6d2;
        background: linear-gradient(180deg, #1e2328, #433d2b);
        border-image: linear-gradient(180deg, #f0e6d2, #c89b3c) 1;
    }
}
</style>
