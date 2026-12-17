import { atlastint as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { choose, element, mount, part, parts } from "./dom";

/** How close the map comes to the screen before its file is asked for. */
const LOAD_MARGIN = "800px";
/** The color each side of the map starts with; the rest of the world starts blank. */
const START_COLORS: Record<string, string> = {
  north: "#1f8f86",
  south: "#4f9a45",
  europe: "#e0a400",
};

mount("atlastint", (root) => {
  const map = part(root, "map");
  const pick = part<HTMLSelectElement>(root, "pick");
  const clear = part<HTMLButtonElement>(root, "clear");
  const colors = parts(root, "color");
  let color = colors[0]!.dataset["color"]!;
  const painted = new Map<string, string>();
  let places: SVGPathElement[] = [];

  const draw = () => {
    for (const place of places) place.style.fill = painted.get(place.dataset["id"]!) ?? "";
    const count = painted.size;
    part(root, "count").textContent =
      count === 1 ? words.countOne : fill(words.countMany, { count });
    clear.disabled = count === 0;
  };

  const start = (file: string) => {
    // The map is a file of this site, written by this project, never a visitor's text.
    map.innerHTML = file;
    places = [...map.querySelectorAll<SVGPathElement>("path")];
    const named = places.map((place) => ({
      id: place.dataset["id"]!,
      name: place.querySelector("title")!.textContent,
    }));
    named.sort((a, b) => a.name.localeCompare(b.name));
    pick.append(...named.map(({ id, name }) => element("option", { value: id }, name)));
    for (const place of places) {
      const side = START_COLORS[place.dataset["side"] ?? ""];
      if (side) painted.set(place.dataset["id"]!, side);
    }
    draw();
  };

  map.addEventListener("click", (event) => {
    const place = (event.target as Element).closest<SVGPathElement>("path");
    if (!place) return;
    const id = place.dataset["id"]!;
    if (painted.get(id) === color) painted.delete(id);
    else painted.set(id, color);
    draw();
  });
  pick.addEventListener("change", () => {
    if (pick.value) painted.set(pick.value, color);
    pick.value = "";
    draw();
  });
  clear.addEventListener("click", () => {
    painted.clear();
    draw();
    pick.focus();
  });
  for (const button of colors) {
    button.addEventListener("click", () => {
      choose(colors, button);
      color = button.dataset["color"]!;
    });
  }

  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      void fetch(root.dataset["map"]!)
        .then((response) => {
          if (!response.ok) throw new Error(`the map answered ${response.status}`);
          return response.text();
        })
        .then(start);
    },
    { rootMargin: LOAD_MARGIN },
  );
  near.observe(root);
});
