import { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, Plus, Trash2, Search, BrainCircuit } from 'lucide-react';

const KnowledgeBase = () => {
  const [knowledge, setKnowledge] = useState([]);
  const [newContent, setNewContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchKnowledge();
  }, []);

  const fetchKnowledge = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5001/api/email/knowledge', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setKnowledge(response.data.knowledge);
    } catch (err) {
      console.error('Failed to load knowledge.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    
    setAdding(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5001/api/email/knowledge', 
        { content: newContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setKnowledge([response.data.knowledge, ...knowledge]);
      setNewContent('');
    } catch (err) {
      alert('Failed to add knowledge snippet.');
    } finally {
      setAdding(false);
    }
  };

  const deleteKnowledge = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5001/api/email/knowledge/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setKnowledge(knowledge.filter(k => k._id !== id));
    } catch (err) {
      alert('Failed to delete snippet.');
    }
  };

  const syncNature = async () => {
    setSyncing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5001/api/auth/sync-nature', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Writing style synced! New summary: ' + response.data.profileSummary);
    } catch (err) {
      alert('Sync failed. Please ensure you have generated a few emails first.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
            <Database className="text-blue-400" /> Knowledge Base
          </h1>
          <p className="text-slate-400 mt-2 text-sm">
            Add context, facts, or products for the AI to "remember" during generation.
          </p>
        </div>
        <button
          onClick={syncNature}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/30 transition-all font-medium text-sm"
        >
          <BrainCircuit size={18} />
          {syncing ? 'Syncing Style...' : 'Sync Writing Style'}
        </button>
      </div>

      <div className="mb-12">
        <form onSubmit={handleAdd} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
          <label className="block text-sm font-medium text-slate-300 mb-2">Add New Context Snippet</label>
          <textarea
            className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all h-32 resize-none"
            placeholder="e.g. Our company policy is typically to respond within 24 hours. We offer a 20% discount for first-time buyers..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
          />
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={adding || !newContent.trim()}
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all disabled:opacity-50"
            >
              <Plus size={18} />
              {adding ? 'Adding...' : 'Add Snippet'}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-300 border-b border-slate-800 pb-2 flex items-center gap-2">
          <Search size={18} className="text-slate-500" /> Current Snippets
        </h2>
        
        {loading ? (
          <p className="text-center py-8 text-slate-500">Loading snippets...</p>
        ) : knowledge.length === 0 ? (
          <p className="text-center py-8 text-slate-500 italic">No context snippets added yet.</p>
        ) : (
          knowledge.map((snippet) => (
            <div key={snippet._id} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex justify-between gap-4 group hover:bg-slate-900 transition-colors">
              <p className="text-slate-300 text-sm leading-relaxed">
                {snippet.content}
              </p>
              <button
                onClick={() => deleteKnowledge(snippet._id)}
                className="text-slate-600 hover:text-red-400 transition-colors mt-1"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default KnowledgeBase;
