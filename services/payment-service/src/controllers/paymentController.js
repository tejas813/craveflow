const paymentService = require('../services/paymentService');

async function process(req, res, next) {
  try {
    const result = await paymentService.processPayment(req.user, req.body);
    res.status(result.payment.status === 'success' ? 201 : 402).json(result);
  } catch (err) {
    next(err);
  }
}

async function verify(req, res, next) {
  try {
    const result = await paymentService.verifyRazorpaySignature(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getByOrder(req, res, next) {
  try {
    const payment = await paymentService.getPaymentByOrder(req.params.orderId);
    res.json({ payment });
  } catch (err) {
    next(err);
  }
}

async function history(req, res, next) {
  try {
    const payments = await paymentService.getPaymentHistory(req.user.id);
    res.json({ payments });
  } catch (err) {
    next(err);
  }
}

module.exports = { process, verify, getByOrder, history };
