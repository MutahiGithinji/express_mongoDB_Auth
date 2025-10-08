//jshint esversion:10

//helper functions
let element = (id) => document.getElementById(id);
let createElement = (type) => document.createElement(type);

//form and its elements
let form = element("signUpForm");
let profileName = element("profileName");
let email = element("username");
let password = element("password");
let confirmPassword = element("confirmPassword");
let submitBtn = element("signUpBtn");

//error messages
const errorMessages = {
    profileNameBlank: "Profile name cannot be blank",
    profileNameLength: "Profile name must be between 5 and 15 characters",
    usernameBlank: "Username cannot be blank",
    usernameInvalid: "Username is not valid",
    passwordBlank: "Password cannot be blank",
    passwordLength: "Password must be between 6 and 25 characters",
    confirmPasswordBlank: "Confirm Password cannot be blank",
    passwordsMismatch: "Passwords do not match"
};

//deactivate submit button initially
submitBtn.disabled = true;

//enable submit button when all fields are filled
form.addEventListener("input", () => {
    if(profileName.value.trim() !== "" && email.value.trim() !== "" && password.value.trim() !== "" && confirmPassword.value.trim() !== ""){
        submitBtn.disabled = false;
    } else {
        submitBtn.disabled = true;
    }
});

//form event listener
form.addEventListener("submit", (e) => {
    //prevent form from submitting
    e.preventDefault();

    //debug 
    console.log("----------Frontend validation----------");
    console.log("Form validation started...");
    
    //validate profileName
    if(profileName.value.trim() === ""){
        showError(profileName, errorMessages.usernameBlank);
    } else if(profileName.value.trim().length < 5 || profileName.value.trim().length > 15){
        showError(profileName, errorMessages.usernameLength);
    } else {
        showSuccess(profileName);

        //debug 
        console.log("userame valid");
    }

    //validate username
    if(username.value.trim() === ""){
        showError(username, errorMessages.usernameBlank);
    } else if(!isValidEmail(username.value.trim())){
        showError(username, errorMessages.usernameInvalid);
    } else {
        showSuccess(username);

        //debug
        console.log("username valid...");
    }

    //validate password
    if(password.value.trim() === ""){
        showError(password, errorMessages.passwordBlank);
    } else if(password.value.trim().length < 6 || password.value.trim().length > 25){
        showError(password, errorMessages.passwordLength);
    } else {
        showSuccess(password);

        //debug
        console.log("password valid...");
    }

    //validate confirm password
    if(confirmPassword.value.trim() === ""){
        showError(confirmPassword, errorMessages.confirmPasswordBlank);
    } else if(confirmPassword.value.trim() !== password.value.trim()){
        showError(confirmPassword, errorMessages.passwordsMismatch);
    } else {
        showSuccess(confirmPassword);

        //debug
        console.log("confirm password valid...");
    }

    //form controls and validation flag
    let formControls = form.querySelectorAll(".single-field");
    let isFormValid = true;

    //check if all fields are valid
    formControls.forEach((formControl) => {
        if(formControl.classList.contains("error")){
            isFormValid = false;

            //debug
            console.log("form errors present...");
        }
    });

    //if form is valid, submit the form
    if(isFormValid){
        //create form data object
        let formData = {
            profileName: profileName.value.trim(),
            username: username.value.trim(),
            password: password.value.trim(),
        };

        //debug
        console.log("form valid... submitting form");
        console.log(formData);

        //send form data to server using ajax
        $.ajax({
            type: "POST",
            url: "/auth/sign_up",
            dataType: 'json',
            data: formData,
            success: function(response){
                //handle success response
                if(response.success){
                    //show success message
                    alert(response.message);
                    //reset form
                    form.reset();
                    //clear success classes
                    formControls.forEach((formControl) => {
                        formControl.classList.remove("success");
                    });

                    //debug
                    console.log("form submitted successfully...");
                    console.log(response);

                } else {
                    //show error message
                    alert(response.message);

                    //debug
                    console.log("form submission error...");
                    console.log(response);
                }
            },
            error: function(error){
                //handle error response
                console.log(error);
                alert("An error occurred while submitting the form. Please try again.");
            }
        });
 
    }
    
});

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