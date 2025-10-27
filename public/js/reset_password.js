//jshint esversion:10

//helper functions
const element = (id) => document.getElementById(id);
const createElement = (type) => document.createElement(type);

//form and its elements
const form = element("resetPasswordForm");
const resetCode = element("resetCode");
const password = element("password");
const confirmPassword = element("confirmPassword");
const submitBtn = element("resetPasswordBtn");
const modal = element("modal");

//form controls and validation flag
let formControls = form.querySelectorAll(".single-field");
let isFormValid = false;
    
//error messages
const errorMessages = {
    resetCodeBlank: "Reset code cannot be blank",
    resetCodeLength: "Reset code must be 14 characters",
    passwordBlank: "Password cannot be blank",
    passwordLength: "Password must be between 6 and 25 characters",
    confirmPasswordBlank: "Confirm Password cannot be blank",
    passwordsMismatch: "Passwords do not match",
    spaceBarError: "Do not user spaces in the field"
};

//listen to inputs on focus shift
// new password
resetCode.addEventListener("keydown", (e) => {
    //validate password
    if (e.key === 'Backspace') {
        isValidForm();
        validateResetCode(e);
    }
    validateResetCode(e);
});

function validateResetCode(e) {
     setTimeout(() => {
        const typed = e.target.value;
         //validate reset code
        if (typed === "") {
            showError(resetCode, errorMessages.resetCodeBlank);
        } else if (typed.length != 14){
            showError(resetCode, errorMessages.resetCodeLength);
        } else {
            showSuccess(resetCode);
            isValidForm();
        }
        
    }, 0);
}
// new password
password.addEventListener("keydown", (e) => {
    //validate password
    if (e.key === 'Backspace') {
        isValidForm();
        validatePassword(e);
        //when password is changed after confirm password has been typed
        if (confirmPassword.value.trim() != "") {
            confirmPassword.value = "";
            clearIndicators(confirmPassword);
            isValidForm();
        }
    }
    validatePassword(e);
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
        isValidForm();
        validateConfirmPassword(e);
    }
});

function validateConfirmPassword(e) {
    setTimeout(() => {
        const typed = e.target.value;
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
    if (isFormValid) {
        //create form data object
        let formData = {
            token: resetCode.value.trim(),
            password: password.value.trim(),
        };

        //send form data to server using ajax
        $.ajax({
            type: "POST",
            url: "/auth/reset_password",
            dataType: 'json',
            data: formData,
            success: (response) => {
                //handle success or error response
                let msgType = response.success ? "success-message" : "error-message";
                modal.innerHTML = `<p id="${msgType}">${response.message}</p>`;
                
                //redirect
                setTimeout(() => {
                    globalThis.location.href = '/auth/sign_in';
                }, 5000);
            },
            error: (error) => {
                //handle error response
                let err = "Something went wrong when submitting the data. Please try again later";
                modal.innerHTML = `<p id="error-message">${err}</p>`;
                console.log(error);
            }
        });
    }
});

//function to enable register button
function isValidForm() {
    if ( password.value.trim() != "" && confirmPassword.value.trim() != "") {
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
    //  for (const formControl of formControls) {
    //     if(formControl.classList.contains("error")){
    //         formControl.classList.remove("error")
    //     } else {
    //         formControl.classList.remove("success");
    //     }
    // }
    // submitBtn.disabled = true;
    // isFormValid = false;
    // form.reset();
    // modal.classList.add("hidden");

    //reload the page
    globalThis.location.reload();
});