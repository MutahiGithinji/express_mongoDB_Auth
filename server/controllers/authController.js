//jshint esversion:10
//import dependencies
import passport from "passport";
import cypto from "crypto";
import jwt from "jsonwebtoken";
import myAppControls from "../../config/controls.js";
import { body, validationResult } from "express-validator";
import { JWT_SECRET, NODE_ENV } from "../../config/index.js";

//import user model
import User from '../models/User.js';

//configure express validator
const validate = validations => {
  return async (req, res, next) => {
    for (const validation of validations) {
      const result = await validation.run(req);
      if (!result.isEmpty()) {
        return res.status(400).json({ errors: result.array() });
      }
    }
    next();
  };
};

//configure validation rules
const validateRegistration = [
    body('profileName').notEmpty().escape().withMessage("Profile Name is requierd").isLength({min:5, max:25}).withMessage('Profile name must be between 3 and 15 characters'),
    body('username').notEmpty().escape().isEmail().normalizeEmail().withMessage('Enter a valid email address.'),
    body('password').notEmpty().escape().isLength({ min: 6, max:25 }).withMessage('Password must be between 6 and 25 characters'),
];

//register controller
async function registerAppUser(req, res) {
    //debug
    console.log(req.body);

    //check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        //debug
        console.log("----------Backend validation----------");
        console.log("Validation errors:", errors.array());

        res.json({ success: false, message: errors.array()[0].msg });
        return;
    }
    
    //debug
    console.log("No validation errors. Proceeding with registration...");

    //no errors : check if user already exists
    const { profileName, username, password } = req.body;

    try {
        const existingUser = await User.findOne({ username: username });

        //user already exists
        if (existingUser) {
            //debug
            console.log("User already exists with username:", username);
            res.json({ success: false, message: 'A user with the given username already exists. Try using a different one.' });
            return;
        }

        //debug
        console.log("registering new user...")
        console.log(" ");
        
        //create token for verification
        const token = cypto.randomBytes(64).toString('hex');

        const newUser = new User({ profileName: profileName, username: username, verificationToken: token });
        
        //debug
        console.log(newUser);
        
        //no user : create and register new user
        User.register(newUser, password, async (err, user) => {
            //check for registration error
            if (err) {
                let {code,keyValue} = err.errorResponse
                let message;
                //debug
                console.log("Error registering user...");

                //server error : log and return error
                if (code === 11000) {
                    message = `The value given ${keyValue} already exists.`;
                } else {
                    message = "The was a server error and the operation was not completed. Try again later."
                }
                console.error(err);
                return res.json({ success: false, message: message });
            }

            //no error : send username/ email verification email
            try {
                await myAppControls.registrationMail(user, token).then(
                    (result) => {
                        
                        //email sent successfully : return success response
                        console.log('Email sent...', result)
                        setTimeout(() => {
                            user.verificationToken = "";
                            user.save();
                        }, 3600000); //1 hour to verify email

                    //return success response
                        res.json({ success: true, message: 'Registration successful. A verification email has been sent to your email address.' });
                }).catch((emailErr) => {
                    throw emailErr;
                });
            } catch (emailErr) {
                //error sending email : log and return error
                console.error(emailErr);

                //delete the created user as email sending failed
                User.deleteOne({ _id: user._id }, (delErr) => {
                    if (delErr) {
                        console.error('Error deleting user after email failure:', delErr);
                    } else {
                        console.log('Unverified user deleted after email failure.');
                    }
                });

                res.json({ success: false, message: 'Error sending verification email. Please try again later.' });
            }
        });
    } catch (err) {
        //server error : log and return error
        console.error(err);
        res.json({success: false, message: 'Server error. Please try again later.'});
    }
}

//email verification 
async function verifyAppUserEmail(req, res) {
    //check if token is provided
    //debug
    console.log("----------verification route----------");
    console.log(req.params);
    if (!req.params.token) {
        res.render("verify_email",{success: false, message: 'Invalid or expired verification link. Please register again.'});
        return;
    }

    //find user with the verification token
    //debug
    console.log("checking if token exists...");
    try {
        const fetchedUser = await User.findOne({ verificationToken: req.params.token });

        //no user found with the token
        if (!fetchedUser) {
            //render verification result page
            //debug
            console.log("User with this token does not exist...");
            res.render("verify_email", { success: false, message: 'Invalid or expired verification link. Please register again.' });
            return;
        }

        //User found : verify email
        if (fetchedUser.isVerified) {
            //debug
            console.log("Bug ==> User verified but token not deleted");
            res.render("verify_email",{success: true, message: 'Email already verified. Proceed to log in page'});
            return;
        }

        //debug
        console.log("token does exist...");
        
        //verify email: clear token and save fetchedUser
        try {
            //debug
            console.log("updating user token and verifying...");
            
            const newUser = await User.findOneAndUpdate(
                { username: fetchedUser.username },
                { isVerified: true, verificationToken: "", updatedAt : Date.now()},
                {new: true}
            );

            //debug
            console.log("user updated...");
            console.log(newUser);
            
            //if update failed : try updating again
            if (newUser.verificationToken != "") {
                //debug
                console.log("first update failed: second update attempt ");
                await User.findOneAndUpdate(
                    { username: fetchedUser.username },
                    { verificationToken: "" },
                    {new: true}
                );
            }

            //render verification result page
            res.render("verify_email",{success: true, message: 'Email verified successfully.'});
            
        } catch (error) {
            //update error
            console.error(error);
            res.render('verify_email',{success: false, message: 'Database error. If you cannot log into your account, kindly check your connection and try again'});
        }
    } catch (error) {
        //server error : log and return error
        console.error(error);
        res.render('verify_email',{success: false, message: 'Server error. Please try again later.'});
    }
}

//login controller
async function signInAppUser(req, res) { 
    //debug
    console.log("----------sign in route----------");
    console.log(req.body);

    //extract username and password from request body
    const { username} = req.body;
    
    //check if user exists
    const foundUser = await User.findOne({ username: username });

    //user doesn't exist : return error
    if (!foundUser) {
        //debug
        console.log("user does not exist..");
        return res.json({ success: false, message: 'No user found with the given username.' });
    }

    //user exists but email not verified : return error
    if (!foundUser.isVerified) {
        //debug
        console.log("foundUser is not verified...");
        console.log(foundUser);
        return res.json({ success: false, message: 'Email not verified. Please verify your email before logging in.' });
    }

    //user exists and email verified : generate JWT token and set in HTTP-only cookie
    let accessToken = jwt.sign({ id: foundUser._id, username: foundUser.username }, JWT_SECRET, { expiresIn: '1h' });
    res.cookie('accessToken', accessToken, { httpOnly: true, secure: NODE_ENV === 'production' });

    //set token in user document
    foundUser.userAccessToken = accessToken;
    //debug
    console.log("access token set on user...");
    console.log(foundUser);
    
    console.log("authenticating and logging in user...");
    //no error : use passport local strategy to authenticate foundUser
    passport.authenticate('local')(req, res, () => {
        //authentication successful: save foundUser and return success response
        //debug
        console.log("user authenticated successfully...");
        console.log(req.user);
        
        //debug
        console.log("save new user...");
        console.log(foundUser);
        foundUser.save();
        res.json({ success: true, message: 'Login successful.', token: accessToken});
    });
};

//reset password controller
async function resetPassword(req, res){ console.log(req.body);};

//new password controller
async function setNewPassword(req, res) { console.log(req.body);};

//logout controller
async function logoutAppUser(req, res) {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/');
    });
};

export default {validate, validateRegistration, registerAppUser, verifyAppUserEmail, signInAppUser, resetPassword, setNewPassword, logoutAppUser};