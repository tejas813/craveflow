const orderService = require('../services/orderService');

async function create(req, res, next) {
  try {
    const result = await orderService.createOrder(req.user, req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function myOrders(req, res, next) {
  try {
    const orders = await orderService.getMyOrders(req.user.id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

async function restaurantOrders(req, res, next) {
  try {
    const data = await orderService.getRestaurantOrders(req.params.restaurantId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const order = await orderService.getOrderById(req.params.id, req.isInternal ? null : req.user);
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

async function updatePayment(req, res, next) {
  try {
    const order = await orderService.updatePaymentStatus(req.params.id, req.body.payment_status);
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

async function cancel(req, res, next) {
  try {
    const order = await orderService.cancelOrder(req.params.id, req.user.id);
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  create,
  myOrders,
  restaurantOrders,
  getOne,
  updateStatus,
  updatePayment,
  cancel,
};
