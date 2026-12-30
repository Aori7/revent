const BASE_URL = 'http://localhost:3000/api';
function token(){const t=sessionStorage.getItem('reventAccessToken');if(!t)throw new Error('Please log in again.');return t;}
export async function getPaynowAccount(){
  const response=await fetch(`${BASE_URL}/banking/overview`,{headers:{Authorization:`Bearer ${token()}`},cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'Unable to load account.');
  const account=data.accounts?.[0];
  if(!account)throw new Error('No bank account linked to your profile.');
  return account;
}
export async function submitPaynowTransfer(draft,accountId){
  const response=await fetch(`${BASE_URL}/paynow/transfer`,{
    method:'POST',headers:{Authorization:`Bearer ${token()}`,'Content-Type':'application/json'},
    body:JSON.stringify({accountId,recipientMobile:draft.recipientNumber,recipientName:draft.recipientName,
      amount:Number(draft.amount).toFixed(2),reference:draft.reference||'',requestId:draft.id}),cache:'no-store'
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'Unable to complete transfer.');
  if(data.completed!==true||!Number.isInteger(data.transactionId))throw new Error('Transfer confirmation unavailable.');
  return data;
}
