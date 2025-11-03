//jshint esversion:10

//helper functions
const element = (id) => document.getElementById(id);
const createElement = (type) => document.createElement(type);

//form and its elements
const formContainer = element("form-container");
const form = element("signUpForm");
const profileName = element("profileName");
const username = element("username");
const password = element("password");
const confirmPassword = element("confirmPassword");
const submitBtn = element("signUpBtn");
const modal = element("modal");

//form controls and validation flag
let formControls = form.querySelectorAll(".single-field");
let isFormValid = false;

//error messages
const errorMessages = {
    profileNameBlank: "Profile name cannot be blank",
    profileNameLength: "Profile name must be between 5 and 15 characters",
    usernameBlank: "Username cannot be blank",
    usernameInvalid: "Username / Email is not valid",
    passwordBlank: "Password cannot be blank",
    passwordLength: "Password must be between 6 and 25 characters",
    confirmPasswordBlank: "Confirm Password cannot be blank",
    passwordsMismatch: "Passwords do not match",
    spaceBarError: "Do not user spaces in the field"
};

//listen to all inputs on focus shift
//profileName
profileName.addEventListener("keydown", (e) => { 
    //validate profileName
    validateProfileName(e);
});

//profile name validation function
function validateProfileName(e) {
    setTimeout(() => {
        const typed = e.target.value;
        //adjust when deleting typed values
        if (e.key === 'Backspace') {
            if (!submitBtn.classList.contains("hidden")) submitBtn.classList.add("hidden");
            validateProfileName(e);
        }
        
        if (typed === "") {
            showError(profileName, errorMessages.profileNameBlank);
        } else if (typed.length < 5 || typed.length > 15) {
            showError(profileName, errorMessages.profileNameLength);
        } else {
            showSuccess(profileName);
            isValidForm();
        }
    }, 0);
}

//username
username.addEventListener("keydown", (e) => {
    //validate username
    validateUsername(e);
});

//username validation function
function validateUsername(e) {
    setTimeout(() => {
        const typed = e.target.value;
        //adjust when deleting typed values
        if (e.key === 'Backspace') {
            if (!submitBtn.classList.contains("hidden")) submitBtn.classList.add("hidden");
            validateUsername(e);
        }
        
        if(typed === ""){
            showError(username, errorMessages.usernameBlank);
        } else if(!isValidEmail(typed)){
            showError(username, errorMessages.usernameInvalid);
        } else {
            showSuccess(username);
            isValidForm();
        }
    }, 0);
}

//password
password.addEventListener("keydown", (e) => {
    //validate password
    validatePassword(e);
});

function validatePassword(e) {
     setTimeout(() => {
        const typed = e.target.value;
         //validate password
         if (e.key === 'Backspace') {
            if (!submitBtn.classList.contains("hidden")) submitBtn.classList.add("hidden");
            validatePassword(e);
             if (confirmPassword.value.trim() !== "") validateConfirmPassword()
        }
         
        if (typed === "") {
            showError(password, errorMessages.passwordBlank);
        } else if (typed.length < 6 || typed.length > 25){
            showError(password, errorMessages.passwordLength);
        } else {
            showSuccess(password);
            isValidForm();
        }
        
    }, 0);
}

//confirm password field
confirmPassword.addEventListener("keydown", (e) => {
    //validate confirm password
    validateConfirmPassword(e);
});

function validateConfirmPassword(e) {
    setTimeout(() => {
        const typed = e.target.value;
        if (e.key === 'Backspace') {
            if (!submitBtn.classList.contains("hidden")) submitBtn.classList.add("hidden");
            validateConfirmPassword(e);
        }
        
        if (typed === "") {
            showError(confirmPassword, errorMessages.confirmPasswordBlank);
            isValidForm();
        } else if (typed !== password.value.trim()) {
            showError(confirmPassword, errorMessages.passwordsMismatch);
            isValidForm();
        } else {
            showSuccess(confirmPassword);
            isValidForm();
        }
    }, 0);
}

//form event listener
form.addEventListener("submit", (e) => {
    //prevent form from submitting
    e.preventDefault();

    //ckeck if form is valid before sending request
    isValidForm();

    //open modal and disable the submit button
    modal.classList.remove("hidden");
    submitBtn.classList.add("hidden");

    //if form is valid, submit the form
    if(isFormValid){
        //create form data object
        let formData = {
            profileName: profileName.value.trim(),
            username: username.value.trim(),
            password: password.value.trim(),
        };

        //send form data to server using ajax
        $.ajax({
            type: "POST",
            url: "/auth/sign_up",
            dataType: 'json',
            data: formData,
            success: (response) => {
                //handle success response
                if (response.success) {
                    //show success message
                    formContainer.innerHTML = `<p id="success-message">${response.message}</p>`;
                    modal.classList.add("hidden");
                } else {
                    if (response.message === 'google signin') { 
                            formContainer.innerHTML = `
                            <div id="google-message">
                            <p id="error-message">This account was created using Google Sign In. Please use Google Sign In.</p>
                            <b/>
                            <div id="google-sign-up">
                            <a href="/auth/google/sign_in">
                            <button type="button" id="google-sign-up-btn">
                            <img src="https://www.vectorlogo.zone/logos/google/google-icon.svg" alt="Google logo">
                            Sign in with Google
                            </button>
                            </a>
                            </div>
                            </div>`;

                            modal.classList.add("hidden");
                            return;
                        }
                    if (response.errorMessages && response.errorMessages.length > 0) { 
                        //there are validation errors from server
                        for (const msg of response.errorMessages) {
                            if (msg.includes("profileName")) {
                                profileName.value = response.details.profileName || "";
                                showError(profileName, msg);
                            } else if (msg.includes("username")) {
                                username.value = response.details.username || "";
                                showError(username, msg);
                            } else if (msg.includes("password") && !msg.includes("match")) {
                                password.value = response.details.password || "";
                                showError(password, msg);
                            }
                        }
                        //close modal
                        modal.classList.add("hidden");

                        //re-run form validation
                        isValidForm();
                        return;
                    }

                    //show error message
                    modal.innerHTML = `
                    <p id="error-message">${response.message}</p>
                `;
                }
            },
            error: (error) => {
                //handle error response
                let err = "Something went wrong when submitting the data. Please try again later";
                modal.innerHTML = `
                    <p id="error-message">${err}</p>
                `;
            }
        });
    }
});

//function to enable register button
function isValidForm() {
    if (profileName.value.trim() != "" && username.value.trim() != "" && password.value.trim() != "" && confirmPassword.value.trim() != "") {

        if (password.value.trim() === confirmPassword.value.trim()) {

            //check if any fields have arrors
            for (const formControl of formControls) {
                if (formControl.classList.contains("error")) {
                    return;
                } else {
                    isFormValid = true;
                    submitBtn.classList.remove("hidden");
                }
            }
        } else {
            isFormValid = false;
            submitBtn.classList.add("hidden");
        }
    }
}

//email regex function
function isValidEmail(email) {
    // Simplified email regex to reduce complexity
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

//function to show validation error 
function showError(input, message) {
    //get form control element
    let formControl = input.parentElement;
    
    //add error to class list
    formControl.className = "single-field error";
    
    //set the error message
    let small = formControl.querySelector("small");
    small.innerText = message;
};

//function to show successful validation
function showSuccess(input){
    //get form control element
    let formControl = input.parentElement;

    //add success to class list
    formControl.className = "single-field success";
    
    //clear error message
    let small = formControl.querySelector("small");
    small.innerText = "";
}

//function to close the modal and reset the form
modal.addEventListener("click", () => globalThis.location.reload());