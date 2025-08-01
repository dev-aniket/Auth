const express = require("express");
const userModel = require("../models/user.model");
const router = express.Router();
const jwt = require("jsonwebtoken");



router.post('/register', async(req, res)=>{
    const {username, password} = req.body;
    
    const user = await userModel.create({
        username, password
    })

    const token = jwt.sign({
        id:user._id
    }, process.env.JWT_SECRET);

    res.cookie("token", token)

    res.status(201).json({
        messge : "User registered successfully",
        user
    })
})

router.post('/login', async(req, res)=>{
    const {username, password} = req.body;

    const user = await userModel.findOne({
        username:username
    })

    if(!user){
        return res.status(404).json({
            message:"User account not found [invalid username]"
        })
    }

    const isValidPassword = password == user.password

    if(!isValidPassword){
        return res.status(404).json({
            message:"Invalid Password"
        })
    }

    res.status(200).json({
        messgae:"User Login Successfully"
    })
})



router.get('/user', async(req, res)=>{
    const {token} = req.cookies;

    if(!token){
        return res.status(401).json({
            message:"Unauthorized"
        })
    }
    try {
       const decoded =  jwt.verify(token, process.env.JWT_SECRET);
       res.cookie("token", token);
       const user = await userModel.findOne({
        _id : decoded.id
       }).select("-password");

       res.status(200).json({
        message:"User data fetched successfully", 
        user
       })
    } catch (error) {
        return res.status(401).json({
            message:"Unauthorized - [invalid user]", 
            error
        })
    }
})

module.exports = router;