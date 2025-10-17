//jshint esversion:10

//helper functions
const element = (id) => document.getElementById(id);
const createElement = (type) => document.createElement(type);

//form and its elements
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

//debug 
console.log("----------Frontend validation----------");
console.log("Form validation started...");


//listen to all inputs on focus shift
//profileName
profileName.addEventListener("keydown", (e) => { 
    //validate profileName
    validateProfileName(e);
    if (e.key === 'Backspace') {
        console.log('backspace pressed');
        isValidForm();
        validateProfileName(e);
    }
});

//profile name validation function
function validateProfileName(e) {
    setTimeout(() => {
        const typed = e.target.value;
        if (typed === "") {
            showError(profileName, errorMessages.profileNameBlank);
        } else if (typed.length < 5 || typed.length > 15) {
            showError(profileName, errorMessages.profileNameLength);
        } else {
            //debug 
            console.log("profile name valid");
            showSuccess(profileName);
            isValidForm();
        }
    }, 0);
}

//username
username.addEventListener("keydown", (e) => {
    //validate username
    validateUsername(e);

    //adjust when deleting typed values
    if (e.key === 'Backspace') {
        console.log('backspace pressed');
        isValidForm();
        validateUsername(e);
    }
});

//username validation function
function validateUsername(e) {
    setTimeout(() => {
        const typed = e.target.value;
        if(typed === ""){
            showError(username, errorMessages.usernameBlank);
        } else if(!isValidEmail(typed)){
            showError(username, errorMessages.usernameInvalid);
        } else {
            //debug
            console.log("username valid...");
            showSuccess(username);
            isValidForm();
        }
    }, 0);
}

//password
password.addEventListener("keydown", (e) => {
    //validate password
    validatePassword(e);
    if (e.key === 'Backspace') {
        console.log('backspace pressed');
        isValidForm();
        validatePassword(e);
        //when password is changed after confirm password has been typed
        if (confirmPassword.value.trim() != "") {
            confirmPassword.value = "";
            confirmPassword.reset;
            console.log(confirmPassword.value);
            clearIndicators(confirmPassword);
            isValidForm();
        }
    }
});

function validatePassword(e) {
     setTimeout(() => {
        const typed = e.target.value;
         //validate password
        if (typed === "") {
            showError(password, errorMessages.passwordBlank);
        } else if (typed.length < 6 || typed.length > 25){
            showError(password, errorMessages.passwordLength);
        } else {
            //debug
            console.log("password valid...");
            showSuccess(password);
            isValidForm();
        }
        
    }, 0);
}

//confirm password field
confirmPassword.addEventListener("keydown", (e) => {
    //validate confirm password
    validateConfirmPassword(e);
    if (e.key === 'Backspace') {
        console.log('backspace pressed');
        isValidForm();
        validateConfirmPassword(e);
    }
});

function validateConfirmPassword(e) {
    setTimeout(() => {
        const typed = e.target.value;
        console.log(typed);
        if (typed === "") {
            showError(confirmPassword, errorMessages.confirmPasswordBlank);
            isValidForm();
        } else if (typed !== password.value.trim()) {
            showError(confirmPassword, errorMessages.passwordsMismatch);
            isValidForm();
        } else {
            console.log("confirm password valid...");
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
    submitBtn.classList.remove("hidden");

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
            success: (response) => {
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
                    modal.innerHTML = `
                    <p id="error-message">${response.message}</p>
                `;
                    //debug
                    console.log("form submission error...");
                    console.log(response);
                }
            },
            error: (error) => {
                //handle error response
                modal.innerHTML = `
                    <p id="error-message">${error}</p>
                `;
                
            }
        });
 
    }
    
});

//function to enable register button
function isValidForm() {
    //debug
    console.log("checking for empty input fields");

    if (profileName.value.trim() != "" && username.value.trim() != "" && password.value.trim() != "" && confirmPassword.value.trim() != "") {

        //debug
        console.log("checking if passwords match");
        if (password.value.trim() === confirmPassword.value.trim()) {

            //check if any fields have arrors
            formControls.forEach((formControl) => {
                if(formControl.classList.contains("error")){
                    //debug
                    console.log("form errors detected...");
                } else {
                    isFormValid = true;
                    submitBtn.classList.remove("hidden");
                    console.log("no errors detected...");
                }
            });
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

//function to clear out success or error
function clearIndicators(input){
    //get form control element
    let formControl = input.parentElement;

    //add success to class list
    formControl.className = "single-field";
    
    //clear error message
    let small = formControl.querySelector("small");
    small.innerText = "";
}

//function to close the modal and reset the form
modal.addEventListener("click", () => { 
     formControls.forEach((formControl) => {
        if(formControl.classList.contains("error")){
            formControl.classList.remove("error")
        } else {
            formControl.classList.remove("success");
        }
    });
    submitBtn.disabled = true;
    isFormValid = false;
    form.reset();
    modal.classList.add("hidden");
    submitBtn.classList.add("hidden");

    //check all values are empty
    console.log("----- values after form clearance -----");
    console.log(profileName.value);
    console.log(username.value);
    console.log(password.value);
    console.log(confirmPassword.value);
});