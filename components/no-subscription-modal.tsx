'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

interface NoSubscriptionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NoSubscriptionModal({ open, onOpenChange }: NoSubscriptionModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm bg-card border-border text-center">
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-full">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
          </div>
          <DialogTitle className="text-xl font-bold text-center">No Subscription Found</DialogTitle>
          <DialogDescription className="text-muted-foreground text-center leading-relaxed">
            You do not have an active subscription. To access the Dashboard, please choose one of our pricing plans.
          </DialogDescription>
        </DialogHeader>
        <Button
          className="w-full mt-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
          onClick={() => onOpenChange(false)}
        >
          OK
        </Button>
      </DialogContent>
    </Dialog>
  )
}
