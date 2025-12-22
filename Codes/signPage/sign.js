const togglePassword = (inputId, eyeId) => {
  const input = document.getElementById(inputId);
  const eye = document.getElementById(eyeId);

  eye.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    eye.classList.toggle("ri-eye-fill");
    eye.classList.toggle("ri-eye-off-fill");
  });
};

togglePassword("password", "loginPassword");
togglePassword("passwordCreate", "loginPasswordCreate");

const loginAccessRegister = document.getElementById("loginAccessRegister");
const btnRegister = document.getElementById("loginButtonRegister");
const btnAccess = document.getElementById("loginButtonAccess");

btnRegister.addEventListener("click", () =>
  loginAccessRegister.classList.add("active")
);
btnAccess.addEventListener("click", () =>
  loginAccessRegister.classList.remove("active")
);

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.34.0/+esm";

const supabaseUrl = "https://rvmecnvkquwosequsiam.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ2bWVjbnZrcXV3b3NlcXVzaWFtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NjYyNDgsImV4cCI6MjA4MTA0MjI0OH0.W7foTCLoWcmvKwUWDPN7925Cl6LqDUdrbLEiHyVgNJA";

const supabase = createClient(supabaseUrl, supabaseKey);

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    alert("Login Error: " + error.message);
  } else {
    window.location.href =
      "http://192.168.1.11/Student-manager/Codes/mainPage/studentManager.html#";
  }
});

const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("emailCreate").value.trim();
  const password = document.getElementById("passwordCreate").value.trim();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    alert("Register Error: " + error.message);
  } else {
    alert("Your account has been created successfully!");

    loginAccessRegister.classList.remove("active");
  }
});
