// // Import necessary modules
// const Razorpay = require('razorpay');
// const stripe = require('stripe')('sk_test_51OY24RHktfaHaMpma35wc5WWVeCTtr23N5crNHIT0RkFlc7tQkAqdoH09x4QbHOfZfQf6MIvcio4lTJFllnOxGxj00dI1RvRn5');
// const PaymentOrder = require('../models/PaymentOrder'); // Assuming you have Mongoose models defined
// const Order = require('../models/Order');
// const User = require('../models/User');
// const PaymentStatus = require('../domain/PaymentStatus');
// const PaymentOrderStatus = require('../domain/PaymentOrderStatus');
// const razorpay = require("../config/razorpayClient");
// const OrderStatus = require('../domain/OrderStatus');

// class PaymentService {


//     async createOrder(user, orders) {
//         const amount = orders.reduce((sum, order) => sum + order.totalSellingPrice, 0);

//         const paymentOrder = new PaymentOrder({
//             amount,
//             user: user._id,
//             orders: orders.map(order => order._id) // Saving order IDs
//         });

//         return await paymentOrder.save();
//     }

//     async getPaymentOrderById(orderId) {
//         const paymentOrder = await PaymentOrder.findById(orderId);
//         if (!paymentOrder) {
//             throw new Error('Payment order not found');
//         }
//         return paymentOrder;
//     }

//     async getPaymentOrderByPaymentId(paymentId) {
//         const paymentOrder = await PaymentOrder.findOne({ paymentLinkId: paymentId });
//         if (!paymentOrder) {
//             throw new Error('Payment order not found with provided payment link id');
//         }
//         return paymentOrder;
//     }

//     async proceedPaymentOrder(paymentOrder, paymentId, paymentLinkId) {

//         if (paymentOrder.status === PaymentOrderStatus.PENDING ) {
//             const payment = await razorpay.payments.fetch(paymentId);

            

//             if (payment.status === 'captured') {
//                 // Update each order's payment status
//                 await Promise.all(paymentOrder.orders.map(async (orderId) => {
//                     const order = await Order.findById(orderId);
//                     order.paymentStatus = PaymentStatus.COMPLETED;
//                     order.orderStatus = OrderStatus.PLACED;
//                     await order.save();
//                 }));

//                 paymentOrder.status = PaymentOrderStatus.SUCCESS;
                
//                 await paymentOrder.save();

//                 return true;
//             } else {
//                 paymentOrder.status = PaymentOrderStatus.FAILED;
//                 await paymentOrder.save();
//                 return false;
//             }
//         }
//         return false;
//     }

//     async createRazorpayPaymentLink(user, amount, orderId) {
//         apiKey="rzp_test_qDW9D1tYhFewoL"
//         apiSecret="LeqKpXR90ieK6v"
        
        
//         const razorpays = new Razorpay({
//             key_id: apiKey,
//             key_secret: apiSecret,
//           });
//         try {
//             const paymentLinkRequest = {
//                 amount: amount * 100,
//                 currency: 'INR',
//                 customer: {
//                     name: user.fullName,
//                     email: user.email
//                 },
//                 notify: {
//                     email: true
//                 },
//                 callback_url: `http://localhost:5173/payment-success/${orderId}`,
//                 callback_method: 'get'
//             };

         
          
//               const paymentLink = await razorpays.paymentLink.create(paymentLinkRequest);
//           console.log("payment link",paymentLink);
             
//             return paymentLink;
//         } catch (err) {
//             console.error("razorr pay errror ", err);
//             throw new Error(err.message);
//         }
//     }

//     async createStripePaymentLink(user, amount, orderId) {
//         try {
//             const session = await stripe.checkout.sessions.create({
//                 payment_method_types: ['card'],
//                 mode: 'payment',
//                 success_url: `http://localhost:5173/payment-success/${orderId}`,
//                 cancel_url: 'http://localhost:5173/payment-cancel',
//                 line_items: [{
//                     price_data: {
//                         currency: 'usd',
//                         unit_amount: amount * 100,
//                         product_data: {
//                             name: 'MIMI Ventures payment'
//                         }
//                     },
//                     quantity: 1
//                 }]
//             });

//             return session.url;
//         } catch (err) {
//             throw new Error(err.message);
//         }
//     }
// }

// module.exports = new PaymentService();



const Razorpay = require('razorpay');
const stripe = require('stripe')('sk_test_51OY24RHktfaHaMpma35wc5WWVeCTtr23N5crNHIT0RkFlc7tQkAqdoH09x4QbHOfZfQf6MIvcio4lTJFllnOxGxj00dI1RvRn5');
const PaymentOrder = require('../models/PaymentOrder');
const Order = require('../models/Order');
const User = require('../models/User');
const PaymentStatus = require('../domain/PaymentStatus');
const PaymentOrderStatus = require('../domain/PaymentOrderStatus');
const razorpay = require("../config/razorpayClient");
const OrderStatus = require('../domain/OrderStatus');

class PaymentService {
    async createOrder(user, orders) {
        const amount = orders.reduce((sum, order) => sum + order.totalSellingPrice, 0);
        const paymentOrder = new PaymentOrder({
            amount,
            user: user._id,
            orders: orders.map(order => order._id)
        });

        // Seller earnings update
        const sellerId = orders[0].seller; // Assuming seller ID is in order model
        const seller = await User.findById(sellerId);
        if (seller) {
            seller.earnings = (seller.earnings || 0) + (amount * 0.9); // 10% commission
            await seller.save();
        }

        return await paymentOrder.save();
    }

    async getPaymentOrderById(orderId) {
        const paymentOrder = await PaymentOrder.findById(orderId);
        if (!paymentOrder) {
            throw new Error('Payment order not found');
        }
        return paymentOrder;
    }

    async getPaymentOrderByPaymentId(paymentId) {
        const paymentOrder = await PaymentOrder.findOne({ paymentLinkId: paymentId });
        if (!paymentOrder) {
            throw new Error('Payment order not found with provided payment link id');
        }
        return paymentOrder;
    }

    async proceedPaymentOrder(paymentOrder, paymentId, paymentLinkId) {
        if (paymentOrder.status === PaymentOrderStatus.PENDING) {
            try {
                const payment = await razorpay.payments.fetch(paymentId);

                if (payment.status === 'captured') {
                    const updatePromises = paymentOrder.orders.map(async (orderId) => {
                        const order = await Order.findById(orderId);
                        if (order) {
                            order.paymentStatus = PaymentStatus.COMPLETED;
                            order.orderStatus = OrderStatus.PLACED;
                            return order.save();
                        }
                        return null;
                    });

                    await Promise.all(updatePromises);
                    paymentOrder.status = PaymentOrderStatus.SUCCESS;
                    await paymentOrder.save();
                    return true;
                } else {
                    paymentOrder.status = PaymentOrderStatus.FAILED;
                    await paymentOrder.save();
                    return false;
                }
            } catch (error) {
                console.error('Payment processing error:', error);
                paymentOrder.status = PaymentOrderStatus.FAILED;
                await paymentOrder.save();
                return false;
            }
        }
        return false;
    }

    async createRazorpayPaymentLink(user, amount, orderId) {
        try {
            const currency = 'INR'; // Dynamic fetch from user/order if needed
            const paymentLinkRequest = {
                amount: currency === 'INR' ? amount * 100 : amount,
                currency,
                customer: { name: user.fullName, email: user.email },
                notify: { email: true },
                callback_url: `http://localhost:5173/payment-success/${orderId}`,
                callback_method: 'get'
            };
            const paymentLink = await razorpay.paymentLink.create(paymentLinkRequest);
            console.log("payment link", paymentLink);
            return paymentLink;
        } catch (err) {
            console.error("razorpay error ", err);
            throw new Error(err.message);
        }
    }

    async createStripePaymentLink(user, amount, orderId) {
        try {
            const currency = 'usd'; // Dynamic fetch from user/order if needed
            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                mode: 'payment',
                success_url: `http://localhost:5173/payment-success/${orderId}`,
                cancel_url: 'http://localhost:5173/payment-cancel',
                line_items: [{
                    price_data: {
                        currency,
                        unit_amount: currency === 'usd' ? amount * 100 : amount,
                        product_data: { name: 'MIMI Ventures payment' }
                    },
                    quantity: 1
                }]
            });
            return session.url;
        } catch (err) {
            throw new Error(err.message);
        }
    }
}

module.exports = new PaymentService();