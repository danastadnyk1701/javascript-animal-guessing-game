const soundToggle = document.getElementById("sound-toggle");
const playButton = document.getElementById("play-button");

let soundOn = false;

soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;
});

