import { NextResponse } from 'next/server';
export async function POST(request: Request) { const payload=await request.json(); console.info('M-Pesa callback received', payload.Body?.stkCallback?.CheckoutRequestID); return NextResponse.json({ResultCode:0,ResultDesc:'Accepted'}); }
