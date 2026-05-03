let all_slides = document.querySelectorAll(".slide");

let index = 0;

export function activate_slide() {
  // First deactivate all slides
  all_slides.forEach((slide) => {
    slide.classList.remove("active");
  });

  // Activate index slide
  all_slides[index].classList.add("active");

  // Update index value
  index = (index + 1) % all_slides.length;
}
