<template>
  <header>
    <img src="../assets/logo + wordmark.svg" alt="logo" class="logo" />
    <div class="box"></div>
  </header>
</template>

<script setup></script>

<style lang="scss">
header {
  width: 100%;
  height: 65px;
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  padding: 16px 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  width: 122px;
}

.box {
  width: 32px;
  height: 32px;
  background-color: #ffffff;
}
</style>
