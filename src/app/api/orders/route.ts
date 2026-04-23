import { NextResponse } from "next/server"

/**
 * Receives a custom-design order request from a customer.
 * No pricing is calculated here — the merchant reviews the submission
 * and contacts the customer with a price quote.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()

    const {
      customer,
      design,
    }: {
      customer: {
        fullName: string
        phone: string
        email: string
        address?: string
        notes?: string
      }
      design: {
        style: string
        color: string
        size: string
        quantity: number
        customText?: string
        textColor?: string
        textSize?: string
        language?: string
      }
    } = body

    // Basic validation
    if (!customer?.fullName?.trim() || !customer?.phone?.trim() || !customer?.email?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Missing required customer fields." },
        { status: 400 },
      )
    }
    if (!design?.style || !design?.color || !design?.size) {
      return NextResponse.json(
        { ok: false, error: "Missing required design fields." },
        { status: 400 },
      )
    }

    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`
    const receivedAt = new Date().toISOString()

    // Log the order for the merchant to pick up and reply with a price.
    console.log("[KOVA] New custom-design order received:", {
      orderId,
      receivedAt,
      customer,
      design,
    })

    return NextResponse.json({ ok: true, orderId, receivedAt })
  } catch (err) {
    console.log("[KOVA] Order submission error:", err)
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    )
  }
}
