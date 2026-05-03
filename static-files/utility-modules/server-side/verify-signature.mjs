import Razorpay from "razorpay";
import {
  validatePaymentVerification,
  validateWebhookSignature,
} from "razorpay/dist/utils/razorpay-utils.js";

export function verify_signature(
  order_id,
  razorpay_payment_id,
  razorpay_signature,
) {
  var instance = new Razorpay({
    key_id: "rzp_test_SisU40iL9tblG5",
    key_secret: "qoHE1QqBtRineWhtNhOtqfpr",
  });

  //   var {
  //     validatePaymentVerification,
  //     validateWebhookSignature,
  //   } = require("./dist/utils/razorpay-utils");

  let result = validatePaymentVerification(
    { order_id: order_id, payment_id: razorpay_payment_id },
    razorpay_signature,
    "qoHE1QqBtRineWhtNhOtqfpr",
  );

  return result;
}
