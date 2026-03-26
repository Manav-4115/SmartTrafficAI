import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";

async function registerController(req, res) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const isAlreadyRegister = await userModel.findOne({
      $or: [{ email }, { username }],
    });

    if (isAlreadyRegister) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const newUser = await userModel.create({
      username,
      email,
      password,
    });

    const token = jwt.sign(
      {
        id: newUser._id,
        username: newUser.username,
      },
      process.env.JWT_SECRET,
      { expiresIn: "3d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: "Error while registering",
      error: err.message,
    });
  }
}

async function loginController(req, res) {
  try {
    const { username, email, password } = req.body;

    if ((!email && !username) || !password) {
      return res.status(400).json({
        message: "Email/Username and password required",
      });
    }

    const user = await userModel
      .findOne({
        $or: [{ email }, { username }],
      })
      .select("+password");

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
      },
      process.env.JWT_SECRET,
      { expiresIn: "3d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    return res.status(200).json({
      message: "User logged in successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: "Error while logging in",
      error: err.message,
    });
  }
}
async function getMeController(req,res) {
    const user=await userModel.findById(req.user.id).select('-password')
    
    res.status(200).json({
        message:'User Fetched Successfully',user:{
            id:user._id,
            username:user.username,
            email:user.email,
            
        } 
    })
}
async function logoutController(req,res) {

    const token = req.cookies.token;

    if (!token) {
        return res.status(400).json({
            message: "No token found"
        });
    }

    res.clearCookie('token');

    res.status(200).json({
        message:'Logout Successfully.'
    });
}

export { registerController, loginController, getMeController,logoutController };
