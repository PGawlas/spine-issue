import { Application, Assets, Sprite, Container } from "pixi.js";
import { Spine } from '@esotericsoftware/spine-pixi-v8';

(async () => {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#1099bb", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container").appendChild(app.canvas);

  // Load the bunny texture
  const texture = await Assets.load("/assets/bunny.png");

  // layout spine
  Assets.add({ alias: "layoutData", src: "/assets/skeleton.skel" });
  Assets.add({ alias: "layoutAtlas", src: "/assets/skeletons.atlas" });

  // spineboy
  Assets.add({ alias: "spineboyData", src: "/assets/spineboy-ess.skel" });
  Assets.add({ alias: "spineboyAtlas", src: "/assets/spineboy.atlas" });
  await Assets.load(["spineboyData", "spineboyAtlas", "layoutData", "layoutAtlas"]);

  // create layout spine and set one of the slots's alpha to 0
  const layout = Spine.from({ skeleton: "layoutData", atlas: "layoutAtlas" });
  layout.position.set(app.screen.width / 2, app.screen.height / 2);
  layout.state.setAnimation(0, "hide_slot", true);
  // layout.state.setAnimation(0, "show_slot", true); // when alpha is 1, bug do not show up
  app.stage.addChild(layout);

  // create container and attach to slot with alpha 0
  const wrapperContainer = new Container();
  const spineboy = Spine.from({ skeleton: "spineboyData", atlas: "spineboyAtlas" });
  spineboy.state.setAnimation(0, "walk", true);
  wrapperContainer.addChild(spineboy)
  layout.addSlotObject("slot1", wrapperContainer);

  // BUG 1 - attach another spine to spineboy slot (SpinePipe)
  // bug occurs because updateRenderable was called without previous addRenderable
  // addRenderable was never called for spineboy as it was skipped due to parent alpha=0
  // updateRenderable was called because new element was added to renderGroup and childrenToUpdate was set
  const spineboy2 = Spine.from({ skeleton: "spineboyData", atlas: "spineboyAtlas" });
  spineboy2.state.setAnimation(0, "walk", true);
  spineboy.addSlotObject("head", spineboy2);

  // BUG 2 - attach sprite to spineboy slot (SpritePipe)
  // probably reason similar to previous
  const bunny = new Sprite(texture);
  spineboy.addSlotObject("eye", bunny);
})();
