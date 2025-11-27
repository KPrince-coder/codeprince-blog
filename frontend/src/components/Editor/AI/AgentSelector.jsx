import { Bot, Sparkles, Search, PenTool } from 'lucide-react';

/**
 * AgentSelector Component
 * Modern segmented control for switching between AI agents
 */
export default function AgentSelector({ activeAgent, onSelect }) {
  const agents = [
    { 
      id: 'creator', 
      name: 'Creator', 
      icon: PenTool, 
      description: 'Generate content ideas',
      gradient: 'from-blue-500 to-blue-600'
    },
    { 
      id: 'reviewer', 
      name: 'Reviewer', 
      icon: Search, 
      description: 'Polish your writing',
      gradient: 'from-cyan-500 to-blue-500'
    },
    { 
      id: 'seo', 
      name: 'SEO Expert', 
      icon: Sparkles, 
      description: 'Optimize for search',
      gradient: 'from-green-500 to-teal-500'
    },
  ];

  return (
    <div className="space-y-3">
      {/* Grid Layout for Modern Card-based Selection */}
      <div className="grid grid-cols-3 gap-2">
        {agents.map((agent) => {
          const Icon = agent.icon;
          const isActive = activeAgent === agent.id;
          
          return (
            <button
              key={agent.id}
              onClick={() => onSelect(agent.id)}
              className={`group relative overflow-hidden rounded-xl p-3 transition-all duration-300 ${
                isActive 
                  ? 'bg-gradient-to-br shadow-lg scale-105 ' + agent.gradient
                  : 'bg-white border-2 border-gray-100 hover:border-gray-200 hover:shadow-md'
              }`}
              title={agent.description}
            >
              {/* Icon */}
              <div className={`flex items-center justify-center mb-1.5 ${
                isActive ? 'text-white' : 'text-gray-600 group-hover:text-gray-900'
              }`}>
                <Icon className="w-5 h-5" strokeWidth={2.5} />
              </div>
              
              {/* Agent Name */}
              <p className={`text-xs font-semibold text-center leading-tight ${
                isActive ? 'text-white' : 'text-gray-700 group-hover:text-gray-900'
              }`}>
                {agent.name}
              </p>
              
              {/* Active Indicator - Subtle pulse effect */}
              {isActive && (
                <div className="absolute inset-0 bg-white opacity-20 animate-pulse rounded-xl" />
              )}
            </button>
          );
        })}
      </div>
      
      {/* Active Agent Description */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-3 border border-gray-200">
        <p className="text-xs text-gray-600 flex items-center gap-2">
          <Bot className="w-4 h-4 text-blue-500" />
          <span className="font-medium">
            {agents.find(a => a.id === activeAgent)?.description}
          </span>
        </p>
      </div>
    </div>
  );
}
