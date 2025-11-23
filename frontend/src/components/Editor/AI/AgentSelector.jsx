import { Bot, Search, PenTool, BookOpen } from 'lucide-react';

export default function AgentSelector({ activeAgent, onSelect }) {
  const agents = [
    { id: 'creator', name: 'Creator', icon: PenTool, description: 'Drafting & Titles' },
    { id: 'reviewer', name: 'Reviewer', icon: Search, description: 'Grammar & Tone' },
    { id: 'seo', name: 'SEO Expert', icon: Search, description: 'Keywords & Meta' },
  ];

  return (
    <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
      {agents.map((agent) => {
        const Icon = agent.icon;
        const isActive = activeAgent === agent.id;
        
        return (
          <button
            key={agent.id}
            onClick={() => onSelect(agent.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              isActive 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{agent.name}</span>
          </button>
        );
      })}
    </div>
  );
}
