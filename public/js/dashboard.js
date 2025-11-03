//jshint esversion:10

//helper functions
const element = (id) => document.getElementById(id);
const createElement = (type) => document.createElement(type);

//get selectors
const logoutBtn = element('logout');
const user = element('user');

//add event listener to logout button
logoutBtn.addEventListener('click', () => {
    $.ajax({
        type: "post",
        url: "/auth/logout",
        success: (response) => {
            //handle success response
            if (response.success) {
                //redirect to sign in page
                globalThis.location.href = '/';
            } else {
                console.log("Logout failed:", response.message);
                alert("Logout failed: " + response.message);
            }
        },
        error: (error) => {
            //handle error response
            console.log("Something went wrong when loggin out: ", error);
            alert("Logout failed: " + response.message);
        }
    });
});
