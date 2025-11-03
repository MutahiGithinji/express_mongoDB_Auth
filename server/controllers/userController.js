//jshint esversion:10
//importing dependencies

//import user model
import User from '../models/User.js';

//all users controller (get for dashboard)
async function getAllUsers(req, res) {
    //get logged user
    const loggedUser = req.user.profileName;

    try {
        //fetch all users from database
        const foundUsers = await User.find({ isVerified: true });

        //return found user
        res.render('dashboard', {success: true, message: `${foundUsers.length} user(s) found..` ,users : foundUsers, user: loggedUser});
    } catch (err) {
        //server error : log and return error
        console.error(err);
        res.render('dashboard', {success: false, message: 'Server error. Please try again later.', users : [], user: loggedUser});
    }
} 

//get single user
async function getSingleUser(req, res) { 
    //get logged user
    const loggedUser = req.user;
    const account_type = loggedUser.googleId != "" ? "google account details" : "AuthApp custom details";
    const verified = loggedUser.isVerified ? "is Verified" : "is not verified";

    //return user details
    res.render('account',{success: true, user: loggedUser , accountType: account_type, verified:verified});
} 

//export controller functions
export default {getAllUsers, getSingleUser};