import Alpine from "alpinejs";

async function loadRoute(routes, target) {
  const potentialMatches = routes.map((route) => {
    return {
      route: route,
      isMatch: location.pathname === route.path,
    };
  });

  let match = potentialMatches.find((potentialMatch) => potentialMatch.isMatch);

  if (!match) {
    match = {
      // this is a default route if a route is not found(can set own 404page)
      route: potentialMatches.find(
        (potentialMatch) => potentialMatch.route.path == "*"
      ), // last routes notfound
      isMatch: true,
    };

    if (!match.route) {
      console.error("provide a notFound route else will default");
      target.innerHTML = "Not Found";
      return;
    }
  }

  let view = match.route.view;
  //   const content = await fetch(view).then((res) => res.text());
  target.innerHTML = view;
  if (match.route.title) document.title = match.route.title;
  Alpine.initTree(target);
}

export function navigateTo(url, e) {
  e.preventDefault();
  history.pushState(null, null, url);
  if (state.routes && state.target) loadRoute(state.routes, state.target);
}

let state = {};
export function createRouter(routes = [], target = HTMLElement) {
  state = { routes, target };
  // onpopstate
  window.addEventListener("popstate", () => loadRoute(routes, target));
  document.addEventListener("DOMContentLoaded", () =>
    loadRoute(routes, target)
  );
}
