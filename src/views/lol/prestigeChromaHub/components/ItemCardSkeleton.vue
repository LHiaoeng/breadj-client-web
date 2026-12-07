<script setup lang="ts">
const cardStyles = {
    body: {
        padding: 'var(--pch-card-body-padding, 10px 12px)'
    }
}
</script>

<template>
    <a-card class="skeleton-card" variant="outlined" :styles="cardStyles">
        <template #cover>
            <div class="skeleton-cover">
                <a-skeleton-image active class="skeleton-cover-img" />
            </div>
        </template>

        <div class="skeleton-body">
            <a-skeleton-input active size="small" class="skeleton-title" />
            <div class="skeleton-footer">
                <a-skeleton-input active size="small" class="skeleton-tag" />
                <div class="skeleton-actions">
                    <a-skeleton-avatar active :size="20" shape="circle" />
                    <a-skeleton-avatar active :size="20" shape="circle" />
                </div>
            </div>
        </div>
    </a-card>
</template>

<style scoped lang="scss">
.skeleton-card {
    overflow: hidden;
    border-radius: var(--pch-radius-lg);
}

.skeleton-cover {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: var(--pch-fill-alter);
}

.skeleton-cover-img {
    display: block;
    width: 100%;
    height: 100%;

    :deep(.ant-skeleton-image) {
        width: 100%;
        height: 100%;
    }
}

.skeleton-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.skeleton-title {
    width: 82%;

    :deep(.ant-skeleton-input) {
        width: 100%;
        min-width: 0;
        height: 20px;
    }
}

.skeleton-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.skeleton-tag {
    width: 56px;

    :deep(.ant-skeleton-input) {
        width: 56px;
        min-width: 0;
        height: 18px;
        border-radius: 6px;
    }
}

.skeleton-actions {
    display: inline-flex;
    gap: 4px;
    align-items: center;
}

@media (max-width: 767px) {
    .skeleton-body {
        gap: 5px;
    }
}
</style>
