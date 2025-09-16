import { Button } from './ui/button';

export function MeetingHeader() {
  return (
    <header className="border-b p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Meeting Analysis</h1>
          <p className="text-sm text-muted-foreground">
            Ask questions about your meeting
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Share</Button>
          <Button variant="outline">Export</Button>
        </div>
      </div>
    </header>
  );
}
