// Create an element for contact card
let contact_card = document.createElement("div");
contact_card.innerHTML = `
  <header class="header-in-contact-card">
    <h2 class="title-in-contact-card">Send us Message</h2>
    <div class="close-button-in-contact-card">Close</div>
  </header>
  <div class="status-message-in-contact-card"></div>
    <form action="" class="contact-form">
        <label for="name">Name: </label>
        <input type="text" name="name" id="name" class="name-input-box" required>

        <label for="email">Email:</label>
        <input type="email" name="email" id="email" size="30" class="email-input-box" required />

        <label for="title">Subject: </label>
        <input type="text" name="title" id="title" class="title-input-box" required>

        <label for="message">Message:</label>          
        <textarea id="message" name="message" rows="5" cols="33" required></textarea>

        <input type="submit" value="Send">
        
    </form>
  `;

contact_card.setAttribute("class", "contact-card");
// contact_card.classList.add("hidden");

// Add the template element to the page
document.querySelector("body").appendChild(contact_card);

// Add click event listener to the contact button to bring up the contact card
document
  .querySelector(".main-contact-button-in-main-header")
  .addEventListener("click", (evt) => {
    // Extract the <template> element

    // template.setAttribute("display", "flex");
    contact_card.classList.add("show");
  });

// Add click event listener to the close contact card button
document
  .querySelector(".close-button-in-contact-card")
  .addEventListener("click", (evt) => {
    // Hide the contact card
    contact_card.classList.remove("show");
  });

// Add click event listener to the Submit button in contact-card.
document.querySelector(".contact-form").addEventListener("submit", (evt) => {
  // Send email
});

// Set API key for email service
(function () {
  // https://dashboard.emailjs.com/admin/account
  emailjs.init({
    publicKey: "gcypNU0lp6PjZohsh",
  });
})();

let status_message = document.querySelector(".status-message-in-contact-card");

window.onload = function () {
  document
    .querySelector(".contact-form")
    .addEventListener("submit", function (event) {
      event.preventDefault();
      // these IDs from the previous steps
      emailjs
        .sendForm("service_nd1ogwr", "template_3lfirgi", ".contact-form")
        .then(
          () => {
            console.log("SUCCESS!");
            // Print success message
            status_message.innerText = "Your message was sent successfully!";
            // Clear the contact-form
            document.querySelector(".contact-form").reset();
          },
          (error) => {
            console.log("FAILED...", error);
          },
        );
    });
};
