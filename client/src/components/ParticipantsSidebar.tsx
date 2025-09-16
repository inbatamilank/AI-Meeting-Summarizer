import { Avatar } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';

interface ParticipantsSidebarProps {
  className?: string;
}

interface Participant {
  id: string;
  name: string;
  role: string;
  isActive: boolean;
}

const dummyParticipants: Participant[] = [
  { id: '1', name: 'John Doe', role: 'Host', isActive: true },
  { id: '2', name: 'Jane Smith', role: 'Presenter', isActive: true },
  { id: '3', name: 'Alice Johnson', role: 'Participant', isActive: true },
];

export function ParticipantsSidebar({ className = '' }: ParticipantsSidebarProps) {
  return (
    <aside className={`${className} p-4`}>
      <h2 className="text-lg font-semibold mb-4">Participants</h2>
      <ScrollArea className="h-[calc(100vh-8rem)]">
        <div className="space-y-2">
          {dummyParticipants.map((participant) => (
            <div
              key={participant.id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent"
            >
              <Avatar className="w-8 h-8">
                <span className="text-xs">
                  {participant.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </span>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {participant.name}
                </p>
                <p className="text-xs text-muted-foreground">{participant.role}</p>
              </div>
              {participant.isActive && (
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </aside>
  );
}
