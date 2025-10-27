//jshint esversion:10

//helper functions
let element = (id) => document.getElementById(id);
let createElement = (type) => document.createElement(type);

//form and its elements
const formContainer = element("form-container");
const form = element("resetPasswordEmailForm");
const username = element("username");
const submitBtn = element("resetPasswordEmailBtn");
const modal = element("modal");

//form controls and validation flag
let formControls = form.querySelector(".single-field");
let isFormValid = false;
    
//error messages
const errorMessages = {
    usernameBlank: "Username cannot be blank",
    usernameInvalid: "Username / Email is not valid",
};

//listen to key down events on input fields
//username
username.addEventListener("keydown", (e) => {
    //validate username
    validateUsername(e);

    //adjust when deleting typed values
    if (e.key === 'Backspace') {
        isValidForm();
        validateUsername(e);
    }
});

//username validation function
function validateUsername(e) {
    setTimeout(() => {
        const typed = e.target.value;
        if (typed === "") {
            showError(username, errorMessages.usernameBlank);
        } else if (!isValidEmail(typed)) {
            showError(username, errorMessages.usernameInvalid);
        } else {
            showSuccess(username);
            isValidForm();
        }
    }, 0);
}

//form event listener
form.addEventListener('submit', (e) => { 
    //prevent form from submitting
    e.preventDefault();

    //open modal and disable the submit button
    modal.classList.remove("hidden");
    submitBtn.classList.add("hidden");

    //if form is valid, submit the form data using ajax
    if (isFormValid) {
        $.ajax({
            type: "POST",
            url: "/auth/reset_password_email",
            dataType: "json",
            data: {
                username: username.value.trim(),
            },
            success: (response) => {
                //handle success response
                if (response.success) {
                    //show success message
                    modal.innerHTML = `<p id="success-message">${response.message}</p>`;
                    setTimeout(() => {
                        globalThis.location.href = '/auth/reset_password';
                    }, 1000);
                } else {
                    //show error message
                    modal.innerHTML = `<p id="error-message">${response.message}</p>`;
                }
            },
            error: (error) => {
                //handle error response
                modal.innerText = error.message;
            }
        });
    }
});

//form validation function
function isValidForm() {
    //check form control for error class
    if (formControls.classList.contains("error")) {
        return;
    } else {
        isFormValid = true;
        submitBtn.classList.remove("hidden");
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
function showSuccess(input) {
    //get form control element
    let formControl = input.parentElement;

    //add success to class list
    formControl.className = "single-field success";

    //clear error message
    let small = formControl.querySelector("small");
    small.innerText = "";
}

//function to close the modal and reset the form
modal.addEventListener("click", () => {
    //loop through form controls and remove error/success classes
    // for (let formControl of formControls) {
    //     if (formControl.classList.contains("error")) {
    //         formControl.classList.remove("error")
    //     } else {
    //         formControl.classList.remove("success");
    //     }
    // };
    // isFormValid = false;
    // form.reset();
    // modal.classList.add("hidden");

    //reload the page
    globalThis.location.reload();
});