import { createRouter, navigateTo } from "./router";
import { theme, voiceCloning, voiceStore } from "./store";
import "./style.css";
import Alpine from "alpinejs";

window.Alpine = Alpine;
Alpine.store("theme", theme()); // theme store
Alpine.store("voiceStore", voiceStore());

Alpine.data("cloningState", voiceCloning);

import Home from "./routes/home.html?raw";
import Dashboard from "./routes/dashboard.html?raw";
import Library from "./routes/library.html?raw";
import Settings from "./routes/settings.html?raw";

const App = document.getElementById("app");
App.innerHTML = /*html*/ `
  <div class="sidebar" x-data="{isExpanded: false}" style="position: relative;">
    <button style="background: none; color:inherit;" @click="isExpanded = !isExpanded" class="btn">
      <i style="font-size:2rem;" class='bx' :class="isExpanded ? 'bx-x' : 'bx-menu' "></i>
    </button>
    <div
      x-show="isExpanded"
      class="backdrop"
      style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.3); backdrop-filter: blur(1px); z-index: 9;"
      @click="isExpanded = false">
    </div>
    <nav x-show="isExpanded" class="side-bar" style="position: absolute; top: 100%; left: 0; z-index: 10; background-color:var(--bg-color); box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1), 0px 1px 3px rgba(0, 0, 0, 0.06); border-radius: 8px;">
      <ul x-on:click="function(){$event.target.matches('a') && (isExpanded = false)}">
          <li class="btn">
            <i class='bx bx-home-alt-2'></i><a href="/clone" spa-link>Home</a>
          </li>
          <li class="btn">
            <i class='bx bx-user-voice' ></i><a href="/voices" spa-link>Voices</a>
          </li>
          <li class="btn">
            <i class='bx bx-cog' ></i><a href="/settings" spa-link>Settings</a>
          </li>
      </ul>
     <div class="theme-toggle"
     @click="function(){
      $store.theme.toggleTheme()
      isExpanded = false
     }">
        <span x-text="$store.theme.dark ? 'Dark mode': 'Light mode' "></span>
        <i style="font-size:1.5rem;" class="bx" :class="$store.theme.dark ? 'bx-sun' : 'bx-moon' "></i>
     </div>
    </nav>
  </div>
  <div style="height: 80%; margin-top:1em;" id="view-container"></div>
  <style>
    @media (min-width: 768px) {
      #view-container{
        border-left: 1px solid lightgray;
        border-right: 1px solid lightgray;
        padding: 0 1em;
      }
    }
  </style>
`;

createRouter(
  [
    {
      path: "/",
      view: Home,
    },
    {
      path: "/clone",
      view: Dashboard,
    },
    {
      path: "/voices",
      view: Library,
    },
    // you can select a voice id and then generate some audio by providing some text.
    // {
    //   path: "/voices/:voiceId",
    //   view: "<h2>{voiceId}</h2>",
    // },
    {
      path: "/settings",
      view: Settings,
    },
  ],
  document.getElementById("view-container")
);

document.addEventListener("DOMContentLoaded", () => {
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (target.matches("a[spa-link]")) {
      const path = target.getAttribute("href");
      navigateTo(path, event);
    }
  });
});

Alpine.start();
