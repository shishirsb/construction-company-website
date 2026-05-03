let video = document.querySelector(".video-in-projects");
let video_sequences = document.querySelectorAll(".sequence-video");

export function playSequence(index) {
  if (index >= video_sequences.length) {
    return;
  }

  // Hide all video-sequences
  video_sequences.forEach((sequence) => {
    sequence.classList.remove("active");
    sequence.pause();
    sequence.currentTime = 0;
  });

  // Start playing the index video-sequence
  video_sequences[index].classList.add("active");
  video_sequences[index].play();

  video_sequences[index + 1].load();

  // Add ended event listener
  video_sequences[index].addEventListener("ended", () => {
    // Play next sequence
    playSequence(index + 1);
  });
}
