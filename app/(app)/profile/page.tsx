'use client'
import { User, ServerCrash } from 'lucide-react'

export default function StubPage() {
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <User className="w-6 h-6 text-primary" /> My Profile
        </h1>
        <p className="text-muted-foreground text-sm mt-1">View your employee record and credentials.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-16 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground">
          <ServerCrash className="w-8 h-8 opacity-50" />
        </div>
        <h2 className="text-xl font-bold mb-2">Under Construction</h2>
        <p className="text-muted-foreground max-w-sm">
          We are actively working on the <strong>My Profile</strong> module. This feature will be available in the next release version!
        </p>
      </div>
    </div>
  )
}
