const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const router = express.Router();

// Middleware للتحقق من اليوزر (من اللي عملناه قبل كده)
const authMiddleware = require('../middleware/auth'); // لو موجود

router.post('/create-checkout-session', authMiddleware, async (req, res) => {
  const { courseId } = req.body; // اليوزر بيبعت id الكورس
  const userId = req.user.id;     // من الـ middleware

  try {
    // جيب بيانات الكورس من Supabase
    const { data: course } = await supabase
      .from('courses')
      .select('title, price')
      .eq('id', courseId)
      .single();

    if (!course) {
      return res.status(404).json({ error: 'الكورس مش موجود' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'egp', // أو usd
            product_data: { name: course.title },
            unit_amount: Math.round(course.price * 100), // Stripe بياخد بالقروش
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel`,
      metadata: { userId, courseId }, // مهم للـ webhook بعدين
    });

    res.json({ id: session.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'خطأ في إنشاء الجلسة' });
  }
});

module.exports = router;