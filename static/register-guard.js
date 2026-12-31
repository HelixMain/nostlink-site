document.getElementById("register-form").addEventListener("submit", function (event) {
  event.preventDefault();
  var msg = document.getElementById("register-msg");
  msg.textContent = "Not sent. This staging page does not create an account or store the name.";
});
