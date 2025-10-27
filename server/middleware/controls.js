//jshint esversion:10
//import dependencies
import { APP_NAME, ADMIN_MAIL, DOMAIN, CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN} from '../../config/index.js';
import { google } from 'googleapis';
import nodeMailer from 'nodemailer';

//setup google oauth2 client
const REDIRECT_URI1 = `${DOMAIN}/verify`;
const REDIRECT_URI2 = `${DOMAIN}/reset-password`;
const OAuth2 = google.auth.OAuth2;

const oauth2Client1 = new OAuth2( CLIENT_ID, CLIENT_SECRET, REDIRECT_URI1);
oauth2Client1.setCredentials({refresh_token:REFRESH_TOKEN});
const oauth2Client2 = new OAuth2( CLIENT_ID, CLIENT_SECRET, REDIRECT_URI2);
oauth2Client2.setCredentials({ refresh_token: REFRESH_TOKEN});

//set up mailler app function
const myAppControls = (() => {
    //email verification mail
    async function registrationMail(user, verificationToken) {
        const textMessage = `
                            Hello ${user.profileName},

                            Thank you for registering with ${APP_NAME}.
                            Please verify your account by clicking the link:
                            ${DOMAIN}/auth/verify/${verificationToken}
                            
                            Thank You!

                            Sincerely,
                            ${APP_NAME} team`;
        const htmlMessage = `
                            <h3>Hello ${user.profileName},<br/><br/>
                            <p>Thank you for registering with ${APP_NAME}.</p>
                            <p>Please verify your account by clicking the link below:</p>
                            <a href=${DOMAIN}/auth/verify/${verificationToken}>Verify your account</a>
                            <p>Thank You!</p>
                            <p>Sincerely,<br/>${APP_NAME} team</p>`;
        try {
            const accessToken = await oauth2Client1.getAccessToken();
            const transport = nodeMailer.createTransport({
                service: 'gmail',
                auth: {
                    type: 'OAuth2',
                    user: ADMIN_MAIL,
                    clientId: CLIENT_ID,
                    clientSecret: CLIENT_SECRET,
                    refreshToken: REFRESH_TOKEN,
                    accessToken: accessToken
                }
            });
            const mailOptions = {
                from: '"Auth Admin" <noreply@gmail.com>',
                to: user.username,
                subject: 'Account Verification',
                text: textMessage,
                html: htmlMessage
            };
            const result = await transport.sendMail(mailOptions);
            return result;
        } catch (error) {
            console.log(error);
            return error;
        }
    }

    //password reset mail
    async function passwordResetMail(user, code) {
        const textMessage = `
                            Hello ${user.profileName}!
                            Thank you for using our site.
                            Use the Code bellow to reset your password.
                            Reset Code: ${code}

                            Kindly note that thie Reset Code expires in 30 minutes.
                            Thank you once again and enjoy the application.
                            Sincerely,
                            ${APP_NAME}
                            `;
        const htmlMessage = `<h1>Hello ${user.profileName}!</h1>
                            <br/>
                            <p> Thank you for using our site. </p>
                            <p> Use the Code bellow to reset your password. </p>
                            <br/>
                            <p> Reset Code: ${code} </p>
                            <br/>
                            <p><b> Kindly note that the Reset Code expires in 15 minutes. </b></p>
                            <br/>
                            <br/>
                            <p> Sincerely, </p>
                            <p>Sincerely,<br/>${APP_NAME}</p>`;
        try {
            const accessToken = await oauth2Client2.getAccessToken();
            const transport = nodeMailer.createTransport({
                service: 'gmail',
                auth: {
                    type: 'OAuth2',
                    user: ADMIN_MAIL,
                    clientId: CLIENT_ID,
                    clientSecret: CLIENT_SECRET,
                    refreshToken: REFRESH_TOKEN,
                    accessToken: accessToken
                }
            });
            const mailOptions = {
                from: '"Auth Admin" <noreply@gmail.com>',
                to: user.username,
                subject: 'Password Reset',
                text: textMessage,
                html: htmlMessage
            };
            const result = await transport.sendMail(mailOptions);
            return result;
        } catch (error) {
            return error;
        }
    }


    function checkIfLoggedIn(req, res, next) {
        if (req.user) {
            if (req.isAuthenticated) {
                if(req.user.accessToken != ""){
                    return next();
                } else {
                    return res.status(401).redirect('/auth/verify_notice');
                }
            } else {
                return res.status(401).redirect('/auth/sign_in');
            }
        } else {
            return res.status(401).redirect('/auth/sign_in');
        }
    }

    //export functions
    return { registrationMail, passwordResetMail, checkIfLoggedIn };
})();

export default myAppControls;