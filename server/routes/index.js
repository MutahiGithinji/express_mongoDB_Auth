//jshint esvrsion;10
//import dependencies
import express from 'express';
import myAppControls from "../middleware/controls.js";
import userController from '../controllers/userController.js';

//configure router
const router = express.Router();

//home route
router.get('/', async (req, res) => {
    if (req.user && req.isAuthenticated && req.user.accessToken != "") { 
        //debug
        console.log("user loged in");
        res.redirect("/dashboard");
    } else {
        res.render('welcome');
    }
});

//Dashboard route
router.get('/dashboard', myAppControls.checkIfLoggedIn, userController.getAllUsers);

//Account route
router.get('/account', myAppControls.checkIfLoggedIn, userController.getSingleUser);

//export router
export default router;