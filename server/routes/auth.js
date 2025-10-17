//jshint esversion:10
//importing modules
import express from 'express';

//import controllers
import authController from '../controllers/authController.js';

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
    .get((req, res) => res.render('sign_in'))
    .post(authController.signInAppUser);

//reset password route
router.route('/reset_password')
    .get((req, res) => res.render('reset_password'))
    .post(authController.resetPassword);

//new password route
router.route('/new_password')
    .get((req, res) => res.render('new_password'))
    .post(authController.setNewPassword);

//logout route
router.get('/logout', authController.logoutAppUser);

//export router
export default router;