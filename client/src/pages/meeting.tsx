import { ChatInterface } from '../components/ChatInterface';
import { MeetingHeader } from '../components/MeetingHeader';
import { ParticipantsSidebar } from '../components/ParticipantsSidebar';
import { SummarySidebar } from '../components/SummarySidebar';

export default function MeetingPage() {
  return (
    <div className="flex h-screen bg-background">
      {/* Left Sidebar - Participants */}
      <ParticipantsSidebar className="w-64 border-r hidden md:block" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <MeetingHeader />
        <main className="flex-1 p-4 overflow-auto">
          <div className="max-w-4xl mx-auto">
            <ChatInterface />
          </div>
        </main>
      </div>

      {/* Right Sidebar - Summary */}
      <SummarySidebar className="w-72 border-l hidden lg:block" />
    </div>
  );
}
