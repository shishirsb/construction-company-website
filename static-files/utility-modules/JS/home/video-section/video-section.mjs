import { playSequence } from "./play-sequence.mjs";

let started = false;
let video = document.querySelector(".video-in-projects");

// Add view port intersection listener
let observer = new IntersectionObserver(
  (entries) => {
    playSequence(0);
  },
  { threshold: 0.5 },
);

observer.observe(video);
