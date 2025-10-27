//jshint esversion:10
//importing modules
import express from 'express';

//import controllers
import authController from '../controllers/authController.js';
import myAppControls from "../middleware/controls.js";

//confiure router
const router = express.Router();

//register route
router.route('/sign_up')
    .get((req, res) => res.render('sign_up'))
    .post(authController.validate(authController.validateRegistration),authController.registerAppUser);
    
//email verification route
router.route('/verify/:token').get(authController.verifyAppUserEmail);

//login route
router.route('/sign_in')
    .get(authController.displaySignInPage)
    .post(authController.signInAppUser);

//reset password using email route
router.route('/reset_password_email')
    .get((req, res) => res.render('reset_password_email'))
    .post(authController.sendResetPasswordEmail);

//reset password route
router.route('/reset_password')
    .get((req, res) => res.render('reset_password'))
    .post(authController.setNewPassword);

//logout route
router.post('/logout', myAppControls.checkIfLoggedIn, authController.logoutAppUser);

//export router
export default router;