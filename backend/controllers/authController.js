const User = require('../models/User')
const generateToken = require('../utils/generateToken')

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  const userExists = await User.findOne({email});

  if(userExists) {
    return res.status(400).json({
      message: "User Already Exists!"
    })
  }

  const user = await User.create({name, email, password});

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user._id, user.isAdmin),
    });
  } else {
    res.status(400).json({
      message: 'Invalid User Data'
    });
  }
}

const authUser = async(req, res, next) => {
  const {email, password} = req.body;
  const user = await User.findOne({email})
  if (user && (await user.matchPassword(password))) {
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user._id, user.isAdmin),
    });
  } else {
    res.status(401).json({
      message: 'Invalid Email or Password'
    });
  }
}


module.exports = {registerUser, authUser}
