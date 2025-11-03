//jshint esversion:10
//import dependencies
import passport from "passport";
import cypto from "node:crypto";
import jwt from "jsonwebtoken";
import myAppControls from "../middleware/controls.js";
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

//sign up get controller
function displaySignUpPage(req, res) {
    let success = false;
    let message;
    //check if the user is already logged in

    if (req.user && req.isAuthenticated && req.user.accessToken != "") {
        success = true;
        message = 'You are already logged in.';
    }

    res.render('sign_up',{success: success, message: message });
}

//register post controller
async function registerAppUser(req, res) {
    //check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.json({ success: false, message: 'Validation errors found', errorMessages: errors.array()[0].msg, details: req.body });
        
    //no errors : check if user already exists
    const { profileName, username, password } = req.body;

    try {
        const existingUser = await User.findOne({ username: username });

        //check if found user was created with google outh
        if ( existingUser && existingUser.googleId != '') return res.json({ success: false, message: 'google signin', errorMessages: []  });

        //user already exists
        if (existingUser) return res.json({ success: false, message: 'A user with the given username already exists. Try using a different one.', errorMessages: [] });
        
        //create token for verification
        const token = cypto.randomBytes(64).toString('hex');

        //no user : create and register new user
        const newUser = new User({ profileName: profileName, username: username, verificationToken: token });
        User.register(newUser, password, async (err, user) => {
            //check for registration error
            if (err) {
                let {code, keyValue} = err.errorResponse
                let message;

                //server error : log and return error
                if (code === 11000) {
                    message = `The value given ${keyValue} already exists.`;
                } else {
                    message = "There was a server error and the operation was not completed. Try again later."
                }
                console.error(err);
                return res.json({ success: false, message: message, errorMessages:[] });
            }

            //no error : send username/ email verification email
            try {
                await myAppControls.registrationMail(user, token).then(
                    (result) => {
                        //debug
                        console.log(result);

                        //email sent successfully : return success response
                        setTimeout(() => {
                            user.verificationToken = "";
                            user.save();
                        }, 3600000); //1 hour to verify email

                    //return success response
                        res.json({ success: true, message: 'Registration successful. A verification email has been sent to your email address. The link expires in 1 hour.', errorMessages: [] });
                    }).catch((error) => {
                        //debug
                        console.log(error);

                        //delete the created user as email sending failed
                        User.deleteOne({ _id: user._id }, (delErr) => {
                            if (delErr) {
                                console.error('Error deleting user after email failure:', delErr);
                            } else {
                                console.log('Unverified user deleted after email failure.');
                            }
                        });
                            res.json({ success: false, message: error.message, errorMessages: [] });
                        // throw error;
                    });
            } catch (error) {
                //error sending email : log and return error
                console.error(error);

                //delete the created user as email sending failed
                User.deleteOne({ _id: user._id }, (delErr) => {
                    if (delErr) {
                        console.error('Error deleting user after email failure:', delErr);
                    } else {
                        console.log('Unverified user deleted after email failure.');
                    }
                });

                res.json({ success: false, message: 'Error sending verification email. Please try again later.', errorMessages: [] });
            }
        });
    } catch (err) {
        //server error : log and return error
        console.error(err);
        res.json({success: false, message: 'Server error. Please try again later.', errorMessages: []});
    }
}

//email verification 
async function verifyAppUserEmail(req, res) {
    //check if token is provided
    if (!req.params.token) return res.render("verify_email",{success: false, message: 'Invalid or expired verification link. Please register again.'});

    //find user with the verification token
    try {
        const fetchedUser = await User.findOne({ verificationToken: req.params.token });

        //no user found with the token
        //render verification result page
        if (!fetchedUser) return res.render("verify_email", { success: false, message: 'Used or expired verification link. Please register again.' });

        //User found : verify email
        if (fetchedUser.isVerified) return res.render("verify_email",{success: true, message: 'Email already verified. Proceed to log in page'});
        
        //verify email: clear token and save fetchedUser
        try {
            const newUser = await User.findOneAndUpdate(
                { username: fetchedUser.username },
                { isVerified: true, verificationToken: "", updatedAt : Date.now()},
                {new: true}
            );
            
            //if update failed : try updating again
            if (newUser.verificationToken != "") {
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

//login get controller
function displaySignInPage(req, res) {
    let success = false;
    let message;
    //check if the user is already logged in

    if (req.user && req.isAuthenticated && req.user.accessToken != "") {
        success = true;
        message = 'You are already logged in.';
    }

    res.render('sign_in',{success: success, message: message });
}

//login post controller
async function signInAppUser(req, res, next) { 
    //extract username and password from request body
    try {
        const { username } = req.body;

        //check if user exists
        const foundUser = await User.findOne({ username: username });
        
        //user doesn't exist : return error
        if (!foundUser) return res.json({ success: false, message: 'OOPS!! No user with the given username was found.' });

        //user created with google outh : return error
        if (foundUser.googleId != '') return res.json({ success: false, message: 'google signin' });

        //user found : authenticate user
        try {
            //use passport local strategy
            passport.authenticate('local', async (error, user, info) => {
                //error loging user
                if (error) return res.json({ success: false, message: error.message});
                
                //error authenticating user
                if (!user) return res.json({ success: false, message: info.message });
                
                //user exists but email not verified : return error
                if (!user.isVerified) return res.json({ success: false, message: 'Email not verified. Please verify your email before logging in.' });

                //authentication successful
                try {
                    // generate JWT token and set in HTTP-only cookie setting expiry time to 1 hour
                    let accessToken = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

                    //set token in cookie
                    res.cookie('accessToken', accessToken, { maxAge: 3600000, httpOnly: true, secure: NODE_ENV === 'production' });

                    //log in user
                    req.logIn(user, (error) => {
                        if (error) return res.json({ success: false, message: error.message });
                        
                        //return success message
                        res.json({ success: true, message: 'Login successful.', token: accessToken});
                    });
                } catch (error) {
                    //return error message
                    console.error(error);
                    res.json({ success: false, message: "There was an error when fetching the data, Please try again later." })
                    
                }
            })(req, res, next);
        } catch (error) {
            //log and return error message
            console.log(error);
            res.json({success: false, message: "There was an error when fetching the data, Please try again later."})
        }
    } catch (error) {
        //log and return error message
        console.error(error);
        res.json({success: false, message: "There was an error when fetching the data, Please try again later."})
    }
};

//google callback funtion
async function googleCallBack(req, res) {
    //receive google account credentials
    const user = req.user;

    //authentication successful
    try {
        // generate JWT token and set in HTTP-only cookie setting expiry time to 1 hour
        let accessToken = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

        //set token in cookie
        res.cookie('accessToken', accessToken, { maxAge: 3600000, httpOnly: true, secure: NODE_ENV === 'production' });

        //log in user
        req.logIn(user, (error) => {
            if (error) return res.json({ success: false, message: error.message });
            
            //return success message
            res.redirect('/dashboard');
            });
    } catch (error) {
        //return error message
        console.error(error);
        res.redirect('/auth/sign_in');
    }
}

//send reset password email controller
async function sendResetPasswordEmail(req, res) { 
    //extract username from request body
    const { username } = req.body;

    //check if the username exists in the DB
    try {
        let user = await User.findOne({ username: username });
    
        //username does not exist
        if (!user) return res.json({success: false, message: "No user with the given username exists. Check your entry and try again."});
            
        //user exists
        //create token to check email ownership
        const token = cypto.randomBytes(7).toString('hex');
        
        try {
            //set reset password token on user data
            let newUser = await User.findOneAndUpdate({ username: username }, { $set: { resetPasswordToken: token } }, { new: true });

            if (!newUser) return res.json({success: false, message: "Server error. Please try again later."});
                
            try {
                //use token and username to send reset email link.
                await myAppControls.passwordResetMail(newUser, token).then(
                    (result) => {
                        //email sent successfully: set timeout
                        setTimeout(() => {
                            User.findOneAndUpdate({ username: newUser.username }, { $set: { resetPasswordToken: "" } });
                        }, 900000);
                        
                        //return success message
                        res.json({success: true, message: "We sent a password reset link to your email. The link expires in 15 minutes."});
                    }
                ).catch((error) => {
                    //log and return error message
                    console.error(error);
                    res.json({success: false, message: "There was an error when fetching the data, Please try again later."})
                });
    
            } catch (error) {
                //log and return error message
                console.error(error);
                res.json({success: false, message: "There was an error when fetching the data, Please try again later."})
            }
        } catch (error) {
            //log and return error message
            console.error(error);
            res.json({success: false, message: "There was an error when fetching the data, Please try again later."})
        }  
    } catch (error) {
        //log and return error message
        console.error(error);
        res.json({success: false, message: "There was an error when fetching the data, Please try again later."})
    }
};

//new password controller
async function setNewPassword(req, res) { 
//extract username from request params
    const { token, password } = req.body;

    //debug
    console.log("Reset token received:", token);

    //check if params are valid
    try {
        let user = await User.findOne({ resetPasswordToken: token });

        if (!user) return res.json({ success: false, message: "Invalid or expired link. You will need to re-start the process." });

        //user found : set new password
        try {
            user.setPassword(password, async (err, updatedUser) => {
                if (err) {
                    console.error(err);
                    return res.json({ success: false, message: "There was an error when fetching the data, Please try again later." });
                }

                //clear reset token
                updatedUser.resetPasswordToken = "";

                //save updated user
                try {
                    await updatedUser.save();
                    res.json({ success: true, message: "Password reset successful. You will be redirected to the sign in page shortly." });
                } catch (error) {
                    console.error(error);
                    res.json({ success: false, message: "There was an error when fetching the data, Please try again later." });
                }
            });
        } catch (error) {
            //log and return error message
            console.error(error);
            res.status(500).json({success: false, message: "There was an error when fetching the data, Please try again later."})
        }
    } catch (error) {
        //log and return error message
        console.error(error);
        res.status(500).json({success: false, message: "There was an error when fetching the data, Please try again later."})
    }
};

//logout controller
async function logoutAppUser(req, res) {
    req.logout((err) => {
        if (err) {
            return res.json({ success: false, message: 'Error logging out. Please try again.'});
        }
        res.json({ success: true, message: 'Logged out successfully.'});
    });
};

export default {
    validate,
    validateRegistration,
    displaySignUpPage,
    registerAppUser,
    verifyAppUserEmail,
    displaySignInPage,
    signInAppUser,
    googleCallBack,
    sendResetPasswordEmail,
    setNewPassword,
    logoutAppUser,
};