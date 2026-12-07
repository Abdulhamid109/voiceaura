import mongoose from "mongoose";


const UserSchema = new mongoose.Schema({
    fName:{
        type:String
    },
    email:{
        type:String,
        unqiue:true,
        required:true
    },
    password:{
        type:String
    },
    createdAt:{
        type:Date,
        default:Date.now
    },
    updatedAt:{
        type:Date
    }
});

const user = mongoose.models.users || mongoose.model('users',UserSchema);
export default user;
