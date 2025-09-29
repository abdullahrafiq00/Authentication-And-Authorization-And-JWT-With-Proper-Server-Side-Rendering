const mongoose = require('mongoose');

mongoose.connect("mongodb://127.0.0.1:27017/auth").then(()=>console.log("MongoDb Connected Successfully")).catch(err=>console.log("MongoDb Error",err));

const UserSchema = mongoose.Schema({
    username: String,
    name:String,
    email:String,
    age: Number,
    password: String
});

module.exports = mongoose.model("user",UserSchema);