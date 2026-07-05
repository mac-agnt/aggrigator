"use client"

import { Wifi } from "lucide-react"
import { cn } from "@/lib/utils"

interface CreditCardProps {
  cardNumber?: string
  cardHolder?: string
  expiryDate?: string
  variant?: "gradient" | "dark" | "glass"
  className?: string
}

export default function CreditCard({
  cardNumber = "4532 1234 5678 9010",
  cardHolder = "ANKIT VERMA",
  expiryDate = "12/28",
  variant = "dark",
  className,
}: CreditCardProps) {
  const getMaskedNumber = (number: string) => {
    const cleaned = number.replace(/\s/g, '')
    const lastFour = cleaned.slice(-4)
    return `•••• •••• •••• ${lastFour}`
  }

  const variantStyles = {
    gradient: "bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600",
    dark: "bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900",
    glass: "bg-white/15 dark:bg-white/10 backdrop-blur-xl border border-white/20",
  }

  return (
    <div
      className={cn(
        "relative w-56 h-32 rounded-xl p-4 shadow-lg select-none",
        variantStyles[variant],
        className
      )}
    >
      <div className="relative h-full flex flex-col justify-between text-white">
        <div className="flex justify-between items-start">
          <div className="w-7 h-5 rounded-sm bg-gradient-to-br from-amber-600 to-yellow-700 shadow-inner" />
          <Wifi className="w-4 h-4 rotate-90 opacity-80" />
        </div>

        <div className="text-sm font-mono tracking-wider">
          {getMaskedNumber(cardNumber)}
        </div>

        <div className="flex justify-between items-end">
          <div>
            <div className="text-[9px] opacity-70 mb-0.5">CARD HOLDER</div>
            <div className="font-medium text-xs tracking-wide">{cardHolder}</div>
          </div>
          <div>
            <div className="text-[9px] opacity-70 mb-0.5">EXPIRES</div>
            <div className="font-medium text-xs">{expiryDate}</div>
          </div>
          <div className="text-base font-bold italic">VISA</div>
        </div>
      </div>
    </div>
  )
}
