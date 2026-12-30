const express = require('express');
const db = require('../config/supabaseAdmin');
const { requireAuth } = require('../middlewares/authMiddleware');
const router = express.Router();
router.use(requireAuth);
router.use((_req,res,next)=>{res.set('Cache-Control','no-store');next();});
router.post('/transfer', async (req,res)=>{
  // Simulated money transfers only. Disabled in production until server-side risk signals are enforced.
  if(process.env.NODE_ENV === 'production') return res.sendStatus(404);
  const {accountId,recipientMobile,recipientName,amount,reference='',requestId}=req.body||{};
  if(!Number.isSafeInteger(accountId)||accountId<=0||typeof recipientMobile!=='string'||
    !/^[89]\d{7}$/.test(recipientMobile)||typeof recipientName!=='string'||
    !recipientName.trim()||recipientName.length>120||typeof amount!=='string'||
    !/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/.test(amount)||Number(amount)<=0||Number(amount)>100000||
    typeof reference!=='string'||reference.length>120||typeof requestId!=='string'||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)){
    return res.status(400).json({error:'Invalid simulated PayNow details.'});
  }
  try {
    const {data,error}=await db.rpc('revent_simulated_paynow',{
      p_user_id:req.user.id,p_account_id:accountId,p_mobile:recipientMobile,
      p_recipient_name:recipientName,p_amount:amount,p_reference:reference,p_request_id:requestId
    });
    if(error){
      const code=String(error.message||'');
      const known=['INSUFFICIENT_FUNDS','DAILY_LIMIT_EXCEEDED','ACCOUNT_NOT_FOUND','REQUEST_ID_CONFLICT','INVALID_TRANSFER'].find(x=>code.includes(x));
      if(!known) console.error('[paynow]',error.code,error.message);
      const messages={INSUFFICIENT_FUNDS:'Insufficient available balance.',DAILY_LIMIT_EXCEEDED:'Daily transfer limit exceeded.',ACCOUNT_NOT_FOUND:'Account not found.',REQUEST_ID_CONFLICT:'This payment reference was already used for another transfer.',INVALID_TRANSFER:'Invalid transfer details.'};
      return res.status(known==='INSUFFICIENT_FUNDS'||known==='DAILY_LIMIT_EXCEEDED'?409:known?400:503).json({error:messages[known]||'Unable to complete transfer. Please try again.'});
    }
    return res.json(data);
  }catch(error){console.error('[paynow]',error.message);return res.status(503).json({error:'Transfer service unavailable.'});}
});
module.exports=router;
