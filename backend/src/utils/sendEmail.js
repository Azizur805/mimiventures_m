// const nodemailer = require('nodemailer');
// async function sendVerificationEmail(to, subject, text) {
//     const transporter = nodemailer.createTransport({
//         service: 'gmail', 
//         // auth: {
//         //     user: 'your email',
//         //     pass: 'your gmail app password' 
//         // }

//         auth: {
//             user: 'razizur805@gmail.com',
//             pass: 'csqp quft xjaa wtms' 
//         }
//     });

//     const mailOptions = {
//         // from: 'your email',
//         from: 'razizur805@gmail.com',
//         to,
//         subject,
//         text
//     };

//     await transporter.sendMail(mailOptions);
// }

// module.exports = { sendVerificationEmail };



const nodemailer = require('nodemailer');
require('dotenv').config(); // For environment variables

async function sendVerificationEmail(to, subject, text) {
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // Use TLS
      auth: {
        user: process.env.EMAIL_USER || 'razizur805@gmail.com',
        pass: process.env.EMAIL_PASS || 'igefexfgrbwbguwb', 
      },
    });

    const mailOptions = {
      from: '"MIMI Ventures" <razizur805@gmail.com>',
      to,
      subject,
      text,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error; // Rethrow to handle in calling function
  }
}

module.exports = { sendVerificationEmail };