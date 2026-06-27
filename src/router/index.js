import { createRouter, createWebHistory } from "vue-router";
// import HomeView from "../views/PersonalView.vue";
import PersonalView from "../views/PersonalView.vue";
import TaxCalculator from "@/views/TaxCalculator.vue";

const routes = [
  {
    path: "/",
    name: "PITCal",
    component: TaxCalculator,
  },
  // {
  //   path: '/about',
  //   name: 'about',
  //   // route level code-splitting
  //   // this generates a separate chunk (about.[hash].js) for this route
  //   // which is lazy-loaded when the route is visited.
  //   component: () => import(/* webpackChunkName: "about" */ '../views/AboutView.vue')
  // }
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

export default router;
