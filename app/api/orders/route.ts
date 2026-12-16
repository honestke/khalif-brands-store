import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const order = await request.json();
  if (!order.customer?.name || !order.customer?.phone || !Array.isArray(order.items) || order.items.length === 0) {
    return NextResponse.json({ error: 'Customer information and order items are required.' }, { status: 400 });
  }
  return NextResponse.json({ message: 'Order received.', orderId: crypto.randomUUID() }, { status: 201 });
}
