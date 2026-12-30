const express = require('express');
const db = require('../config/supabaseAdmin');
const { requireAuth } = require('../middlewares/authMiddleware');
const router = express.Router();
router.use(requireAuth);
router.use((_req,res,next)=>{res.set('Cache-Control','no-store');next();});
// Never enable money injection in a production deployment.
router.post('/money', async (req,res) => {
 if (process.env.NODE_ENV === 'production') return res.sendStatus(404);
 const {accountId, amount, direction} = req.body || {};
 if (!Number.isSafeInteger(accountId) || accountId <= 0 ||
     typeof amount !== 'string' || !/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/.test(amount) ||
     Number(amount) <= 0 || Number(amount) > 100000 ||
     !['CREDIT','DEBIT'].includes(direction)) {
   return res.status(400).json({error:'Invalid amount, account or direction.'});
 }
 try {
  const {data,error}=await db.rpc('simulator_adjust_balance',{
   p_user_id:req.user.id,p_account_id:accountId,p_amount:amount,p_direction:direction
  });
  if(error){console.error('[simulator-money]',error.code);
   return res.status(400).json({error:'Adjustment failed. Check balance and account.'});}
  return res.json({success:true,...data});
 }catch(e){console.error('[simulator-money]',e.message);return res.status(500).json({error:'Unable to update simulated balance.'});}
});
module.exports=router;
