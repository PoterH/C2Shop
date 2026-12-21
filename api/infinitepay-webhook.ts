import type { ApiRequest, ApiResponse } from './_http.js';
import { confirmCardOrder, type CardConfirmation } from './_infinitepay.js';
export default async function handler(req: ApiRequest<CardConfirmation>, res: ApiResponse) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({success:false});
  try {const result=await confirmCardOrder(req.body);return res.status(!result.delivered ? 503 : 200).json(result);}
  catch {return res.status(503).json({success:false,error:'Não foi possível confirmar o pagamento. Tente novamente.'});}
}
