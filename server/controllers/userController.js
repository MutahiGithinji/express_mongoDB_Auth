//jshint esversion:10
//importing dependencies

//import user model
import User from '../models/User.js';

//all users controller (get for dashboard)
async function getAllUsers(req, res) {
    //debug
    console.log("----- get all users function called -----");
    console.log("request made by: ", req.user.profileName);
    const loggedUser = req.user.profileName;
    let message;

    //get all user data from database
    try {
        const foundUsers = await User.find({ isVerified: true });
        if (foundUsers.length != 0) {
            message = `${foundUsers.length} user(s) found..`;
        }
        //return found user
        res.render('dashboard', {message: message ,users : foundUsers, user: loggedUser});
    } catch (err) {
        //server error : log and return error
        console.error(err);
        res.render('dashboard', { message: 'Server error. Please try again later.', users : [], user: loggedUser});
    }
} 

//get single user
async function getSingleUser(req, res) { console.log("Get single user controller"); } 

//export controller functions
export default {getAllUsers,getSingleUser};