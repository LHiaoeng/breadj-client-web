<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

interface Props {
    open: boolean
}

const props = defineProps<Props>()

const emit = defineEmits(['close'])

const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && props.open) {
        emit('close')
    }
}

onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
    <Teleport to="body">
        <div
            v-if="open"
            class="lcu-modal-mask"
            role="dialog"
            aria-modal="true"
            @click.self="emit('close')"
        >
            <div class="lcu-modal">
                <button
                    type="button"
                    class="lcu-modal-close"
                    aria-label="关闭规则弹窗"
                    @click="emit('close')"
                >
                    ×
                </button>
                <div class="rules-title">神话商城轮换规则说明</div>
                <div class="rules-divider" />
                <div class="rules-body">
                    <p>
                        <strong>精选</strong>：由官方定向轮换，包含终结特效（250
                        精萃）及主推至臻皮肤（150 精萃），每件商品拥有独立倒计时。
                    </p>
                    <p>
                        <strong>每双周</strong>：每 14 天刷新一次，上架往期至臻皮肤（150
                        精萃）与海克斯/赛季神话皮肤（125 精萃）。
                    </p>
                    <p>
                        <strong>每周</strong>：每 7 天刷新一次，上架 8 款往期活动炫彩（35
                        精萃），兑换炫彩需先拥有对应原皮肤。
                    </p>
                    <p>
                        <strong>每日</strong>：每 24 小时刷新一次，上架 4
                        款往期炫彩图标、活动图标（5 精萃）或表情（25 精萃）。
                    </p>
                </div>
                <div class="rules-footer">
                    <button type="button" class="lcu-hextech-btn" @click="emit('close')">
                        我知道了
                    </button>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style lang="scss" scoped>
.lcu-modal-mask {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgb(0 0 0 / 72%);
}

.lcu-modal {
    position: relative;
    width: 480px;
    max-width: 100%;
    padding: 24px 28px 22px;
    color: #f0e6d2;
    background: #010a13;
    border: 2px solid #463714;
    box-shadow: 0 24px 64px rgb(0 0 0 / 92%), inset 0 0 0 1px rgb(200 170 110 / 14%);
}

.lcu-modal-close {
    position: absolute;
    top: -15px;
    right: -15px;
    z-index: 10;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    color: #cdbe91;
    font-size: 18px;
    line-height: 1;
    background: #1e2328;
    border: 2px solid #785a28;
    border-radius: 50%;
    cursor: pointer;

    &:hover {
        color: #f0e6d2;
        background: #2b323a;
        border-color: #c8aa6e;
    }
}

.rules-title {
    color: #f0e6d2;
    font-weight: 700;
    font-size: 18px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    letter-spacing: 0.05em;
}

.rules-divider {
    height: 1px;
    margin: 14px 0 16px;
    background: linear-gradient(90deg, transparent, rgb(200 170 110 / 40%), transparent);
}

.rules-body {
    color: #a09b8c;
    font-size: 14px;
    font-family: 'LoL Body', 'LoL Body CN', 'Microsoft YaHei', sans-serif;
    line-height: 22px;

    p {
        margin: 0 0 12px;
    }

    strong {
        color: #f0e6d2;
    }
}

.rules-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 18px;
}

.lcu-hextech-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 32px;
    padding: 0 18px;
    color: #cdbe91;
    font-weight: 700;
    font-size: 13px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    letter-spacing: 0.05em;
    background: #1e2328;
    border: 2px solid transparent;
    border-image: linear-gradient(180deg, #c8aa6e, #785a28) 1;
    cursor: pointer;

    &:hover {
        color: #f0e6d2;
        background: linear-gradient(180deg, #1e2328, #433d2b);
        border-image: linear-gradient(180deg, #f0e6d2, #c89b3c) 1;
    }
}
</style>
