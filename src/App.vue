<template>
  <Header />
  <router-view />
  <Footer />
</template>

<script setup>
import Header from "./components/Header.vue";
import Footer from "./components/Footer.vue";
</script>

<style lang="scss">
body {
  background-color: (--bg-alt);
  letter-spacing: -0.2px;
}
</style>
