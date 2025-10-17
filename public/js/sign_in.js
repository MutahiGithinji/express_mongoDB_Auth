//jshint esversion:10

//helper functions
let element = (id) => document.getElementById(id);
let createElement = (type) => document.createElement(type);

//form and its elements
const form = element("signInForm");
const username = element("username");
const password = element("password");
const submitBtn = element("signInBtn");
const modal = element("modal");

//form controls and validation flag
    let formControls = form.querySelectorAll(".single-field");
    let isFormValid = false;

//error messages
const errorMessages = {
    usernameBlank: "Username cannot be blank",
    usernameInvalid: "Username / Email is not valid",
    passwordBlank: "Password cannot be blank",
    passwordLength: "Password must be between 6 and 25 characters",
};

//debug 
console.log("----------Frontend validation----------");
console.log("Form validation started...");

//listen to inputs on focus shift
//username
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

//form event listener
form.addEventListener("submit", (e) => {
    //prevent form from submitting
    e.preventDefault();

    //open modal and disable the submit button
    modal.classList.remove("hidden");
    submitBtn.classList.remove("hidden");

    //if form is valid, submit the form
    if(isFormValid){
        //create form data object
        let formData = {
            username: username.value.trim(),
            password: password.value.trim(),
        };

        //debug
        console.log("form valid... submitting form");
        console.log(formData);

        //send form data to server using ajax
        $.ajax({
            type: "POST",
            url: "/auth/sign_in",
            dataType: 'json',
            data: formData,
            success: (response) => {
                //handle success response
                if(response.success){
                    //show success message
                    console.log(response);

                    //set success message
                    modal.innerHTML = `
                    <p id="error-message">${response.message}</p>
                    `;

                    //set user cridentials to local storage
                    localStorage.setItem("accessToken", response.token);

                    setTimeout(() => {
                        //redirect to dashboardpage
                        window.location.href = '/dashboard';
                    }, 4);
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
                
                console.log(error);
                // alert(error.responseJSON.message);
                modal.innerHTML = `
                    <p id="error-message">${error.responseJSON.message}</p>
                `;
                
            }
        });
    }
});

//function to enable register button
function isValidForm() {
    //debug
    console.log("isValidForm() function called");

    if (username.value.trim() != "" && password.value.trim() != "") {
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
});