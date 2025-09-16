import { ScrollArea } from './ui/scroll-area';
import { Card } from './ui/card';

interface SummarySidebarProps {
  className?: string;
}

export function SummarySidebar({ className = '' }: SummarySidebarProps) {
  const meetingSummary = {
    duration: '1 hour 30 minutes',
    keyPoints: [
      'Discussed Q3 performance metrics',
      'Reviewed new product features',
      'Planned marketing strategy',
    ],
    actionItems: [
      'Schedule follow-up meeting with design team',
      'Prepare product launch timeline',
      'Review budget allocation',
    ],
  };

  return (
    <aside className={`${className} p-4`}>
      <h2 className="text-lg font-semibold mb-4">Meeting Summary</h2>
      <ScrollArea className="h-[calc(100vh-8rem)]">
        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="font-medium mb-2">Duration</h3>
            <p className="text-sm text-muted-foreground">
              {meetingSummary.duration}
            </p>
          </Card>

          <Card className="p-4">
            <h3 className="font-medium mb-2">Key Points</h3>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              {meetingSummary.keyPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </Card>

          <Card className="p-4">
            <h3 className="font-medium mb-2">Action Items</h3>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              {meetingSummary.actionItems.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </Card>
        </div>
      </ScrollArea>
    </aside>
  );
}
