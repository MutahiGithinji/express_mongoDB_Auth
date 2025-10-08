//jshint esversion:10
//importing dependencies
import { model, Schema } from "mongoose";
import mongodbErrorHandler from "mongoose-mongodb-errors";
import passportLocalMongoose from "passport-local-mongoose";

//user schema
const userSchema = new Schema({
    profileName: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: String,
    verificationToken: {
        type: String,
        default: ""
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    resetPasswordToken: {
        type: String,
        default: ""
    },
    userAccessToken: {
        type: String,
        default: ""
    },
    createdAt: {
        type: Date, default: Date.now
    },
    updatedAt: {
        type: Date, default: Date.now
    }
});

//plugin to handle password hashing and salting
userSchema.plugin(passportLocalMongoose, { usernameField: 'username' });

//plugin to handle unique constraint errors
userSchema.plugin(mongodbErrorHandler);

//export user model
export default model('User', userSchema);

