import { mount } from "svelte";
import App from "./App.svelte";
import "./app.css";

const target = document.getElementById("koha-sentinel");
if (target) {
  target.replaceChildren();
  mount(App, {
    target,
    props: {
      view: target.dataset.view || "live",
      api: target.dataset.api || "/api/v1/contrib/sentinel",
      version: target.dataset.version || "",
      instance: target.dataset.instance || "",
      guides: target.dataset.guides || "",
    },
  });
}
