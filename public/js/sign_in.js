//jshint esversion:10

//helper functions
let element = (id) => document.getElementById(id);
let createElement = (type) => document.createElement(type);

//parent container
const formContainer = element("form-container");

//check if form is displayed
const exists = formContainer.querySelector("#signInForm");
if (exists) {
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

    //listen to key down events on input fields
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

    //password
    password.addEventListener("keydown", (e) => {
        //validate password
        validatePassword(e);
    });

    function validatePassword(e) {
        setTimeout(() => {
            const typed = e.target.value;
            //validate password
            //adjust when deleting typed values
            if (e.key === 'Backspace') {
                if(!submitBtn.classList.contains("hidden")) submitBtn.classList.add("hidden");
                validatePassword(e);
            }
            
            if (typed === "") {
                showError(password, errorMessages.passwordBlank);
            } else if (typed.length < 6 || typed.length > 25) {
                showError(password, errorMessages.passwordLength);
            } else {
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
        submitBtn.classList.add("hidden");

        //if form is valid, submit the form
        if (isFormValid) {
            //create form data object
            let formData = {
                username: username.value.trim(),
                password: password.value.trim(),
            };

            //send form data to server using ajax
            $.ajax({
                type: "POST",
                url: "/auth/sign_in",
                dataType: 'json',
                data: formData,
                success: (response) => {
                    //handle success response
                    if (response.success) {
                        //set success message
                        modal.innerHTML = `<p id="success-message">${response.message}</p>`;
                        
                        //redirect to dashboard page after 3 seconds
                        setTimeout(() => {
                            globalThis.location.href = '/dashboard';
                        }, 2000);
                    } else {
                        //show error message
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

                        modal.innerHTML = `<p id="error-message">${response.message}</p>`;
                    }
                },
                error: (error) => {
                    //handle error response
                    modal.innerText = "Something went wrong when submitting the data. Please try again later";
                    console.error(error);
                }
            });
        }
    });

    //function to enable register button
    function isValidForm() {
        if (username.value.trim() != "" && password.value.trim() != "") {
            //check if any fields have arrors
            for (const formControl of formControls) {
                if (formControl.classList.contains("error")) {
                    if(!submitBtn.classList.contains("hidden")) submitBtn.classList.add("hidden");
                    return;
                } else {
                    isFormValid = true;
                    submitBtn.classList.remove("hidden");
                }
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
    modal.addEventListener("click", () => globalThis.location.reload());
}