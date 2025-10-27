//jshint esversion:10

//helper functions
const element = (id) => document.getElementById(id);
const createElement = (type) => document.createElement(type);

//get selectors
const logoutBtn = element('logout');

//add event listener to logout button
logoutBtn.addEventListener('click', () => {
    $.ajax({
        type: "post",
        url: "/auth/logout",
        success: (response) => {
            //handle success response
            if (response.success) {
                
                console.log(response.message);
                setTimeout(() => {
                    globalThis.location.href = '/auth/sign_in';
                }, 2000);
            }else {
                console.log("Logout failed:", response.message);
                alert("Logout failed: " + response.message);
            }
        },
        error: (error) => {
            //handle error response
            console.log("Something went wrong when loggin out.");
        }
    });
})