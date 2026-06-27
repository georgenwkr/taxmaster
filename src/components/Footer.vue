<template>
  <footer>
    <button class="checklist">Filling Checklist</button>
    <p class="big-up">Designed and built by George</p>
  </footer>
</template>

<script setup></script>

<style lang="scss">
footer {
  width: 100%;
  height: 65px;
  background-color: var(--bg-main);
  border-top: 1px solid var(--border);
  padding: 16px 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.checklist {
  background-color: var(--bg-main);
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 16px;
  line-height: 120%;
  font-weight: 500;
  letter-spacing: -0.2px;
}

.big-up {
  font-size: 16px;
  line-height: 120%;
  font-weight: 500;
  letter-spacing: -0.2px;
}
</style>
