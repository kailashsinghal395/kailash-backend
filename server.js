const express = require("express");
const Razorpay = require("razorpay");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 ENV variables use करेंगे
const razorpay = new Razorpay({
  key_id: process.env.KEY_ID,
  key_secret: process.env.KEY_SECRET
});

/* ✅ CREATE ORDER */
app.post("/create-order", async (req,res)=>{

  try{
    const { amount } = req.body;

    const order = await razorpay.orders.create({
      amount: amount,
      currency: "INR"
    });

    res.json(order);
  }catch(err){
    res.status(500).json({error:"order failed"});
  }

});

/* ✅ VERIFY PAYMENT */
app.post("/verify-payment", (req,res)=>{

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  } = req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expected = crypto
    .createHmac("sha256", process.env.KEY_SECRET)
    .update(body.toString())
    .digest("hex");

  if(expected === razorpay_signature){
    res.json({status:"success"});
  }else{
    res.status(400).json({status:"failed"});
  }

});

/* 🚀 START */
app.listen(3000, ()=>{
  console.log("Server running");
});