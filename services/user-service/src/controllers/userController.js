const userService = require('../services/userService');

async function register(req, res, next) {
  try {
    const result = await userService.registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await userService.loginUser(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const profile = await userService.getUserProfile(req.user.id);
    res.json({ user: profile });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const updated = await userService.updateUserProfile(req.user.id, req.body);
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
}

async function listAddresses(req, res, next) {
  try {
    const addresses = await userService.getAddresses(req.user.id);
    res.json({ addresses });
  } catch (err) {
    next(err);
  }
}

async function createAddress(req, res, next) {
  try {
    const address = await userService.addAddress(req.user.id, req.body);
    res.status(201).json({ address });
  } catch (err) {
    next(err);
  }
}

async function removeAddress(req, res, next) {
  try {
    const result = await userService.deleteAddress(req.user.id, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getInternalUser(req, res, next) {
  try {
    const profile = await userService.getUserProfile(req.params.id);
    res.json({ user: profile });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  listAddresses,
  createAddress,
  removeAddress,
  getInternalUser,
};
