const fs = require('fs')
const path = require('path')

const stubFolders = [
  'kra/key-results',
  'kra/action-plans',
  'kra/checkins',
  'hrms/positions',
  'hrms/org-chart',
  'hrms/appraisals',
  'settings',
  'profile',
  'notifications'
]

const titles = {
  'kra/key-results': ['Key Results', 'Target', 'Track measurable outcomes across objectives.'],
  'kra/action-plans': ['Action Plans', 'GitBranch', 'Formulate steps to reach the key results.'],
  'kra/checkins': ['Check-ins', 'CheckCircle2', 'Provide systematic OKR progress check-ins.'],
  'hrms/positions': ['Positions', 'Briefcase', 'Manage job titles, bands, and descriptions.'],
  'hrms/org-chart': ['Organizational Chart', 'Network', 'Visualize your company structure and reporting lines.'],
  'hrms/appraisals': ['Appraisals & Feedback', 'Award', 'Run performance reviews and 360 feedback.'],
  'settings': ['Platform Settings', 'Settings', 'Configure platform preferences and integrations.'],
  'profile': ['My Profile', 'User', 'View your employee record and credentials.'],
  'notifications': ['Notifications', 'Bell', 'Your recent alerts and task assignments.']
}

stubFolders.forEach(folder => {
  const dirPath = path.join(__dirname, 'app', '(app)', folder)
  fs.mkdirSync(dirPath, { recursive: true })
  const [title, icon, desc] = titles[folder]
  
  const content = `'use client'
import { ${icon}, ServerCrash } from 'lucide-react'

export default function StubPage() {
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <${icon} className="w-6 h-6 text-primary" /> ${title}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">${desc}</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-16 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground">
          <ServerCrash className="w-8 h-8 opacity-50" />
        </div>
        <h2 className="text-xl font-bold mb-2">Under Construction</h2>
        <p className="text-muted-foreground max-w-sm">
          We are actively working on the <strong>${title}</strong> module. This feature will be available in the next release version!
        </p>
      </div>
    </div>
  )
}
`
  fs.writeFileSync(path.join(dirPath, 'page.tsx'), content)
})

console.log('Stubs created')
