import { useEffect, useState } from 'react';
import { Save, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { mockPageContent } from '../../lib/mockData';

type PageContent = {
  id: string;
  page_name: string;
  section_key: string;
  content_type: string;
  content_value: string;
  display_order: number;
  description: string;
};

export default function ContentManagement() {
  const [contents, setContents] = useState<PageContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedPage, setSelectedPage] = useState('home');
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [editedContents, setEditedContents] = useState<Record<string, string>>({});

  const pages = [
    { id: 'home', label: 'Page d\'accueil' },
    { id: 'trainers', label: 'Nos formateurs' },
    { id: 'modules', label: 'Nos formations' },
  ];

  useEffect(() => {
    loadContents();
  }, [selectedPage]);

  const loadContents = async () => {
    try {
      setLoading(true);
      const demoUser = localStorage.getItem('demo_user');

      if (demoUser) {
        const pageContents = mockPageContent.filter(c => c.page_name === selectedPage);
        setContents(pageContents);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('page_content')
        .select('*')
        .eq('page_name', selectedPage)
        .order('display_order');

      if (error) throw error;

      setContents(data || []);
    } catch (error) {
      console.error('Error loading contents:', error);
      const pageContents = mockPageContent.filter(c => c.page_name === selectedPage);
      setContents(pageContents);
    } finally {
      setLoading(false);
    }
  };

  const handleContentChange = (id: string, value: string) => {
    setEditedContents(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveMessage(null);
      const demoUser = localStorage.getItem('demo_user');

      if (demoUser) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setSaveMessage({ type: 'success', text: 'Modifications enregistrées (mode démo)' });
        setTimeout(() => setSaveMessage(null), 3000);
        setEditedContents({});
        return;
      }

      const updates = Object.entries(editedContents).map(([id, content_value]) => ({
        id,
        content_value,
        updated_at: new Date().toISOString()
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('page_content')
          .update({ content_value: update.content_value, updated_at: update.updated_at })
          .eq('id', update.id);

        if (error) throw error;
      }

      setSaveMessage({ type: 'success', text: 'Modifications enregistrées avec succès' });
      setTimeout(() => setSaveMessage(null), 3000);
      setEditedContents({});
      await loadContents();
    } catch (error) {
      console.error('Error saving contents:', error);
      setSaveMessage({ type: 'error', text: 'Erreur lors de l\'enregistrement' });
      setTimeout(() => setSaveMessage(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = Object.keys(editedContents).length > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse text-slate-600">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-7 h-7 text-blue-600" />
            Gestion du Contenu
          </h2>
          <p className="text-slate-600 mt-1">Modifiez les textes et le contenu de vos pages</p>
        </div>

        {hasChanges && (
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        )}
      </div>

      {saveMessage && (
        <div
          className={`flex items-center gap-2 p-4 rounded-lg ${
            saveMessage.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {saveMessage.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{saveMessage.text}</span>
        </div>
      )}

      <div className="flex gap-2 border-b border-slate-200">
        {pages.map(page => (
          <button
            key={page.id}
            onClick={() => {
              if (!hasChanges || confirm('Vous avez des modifications non enregistrées. Continuer ?')) {
                setSelectedPage(page.id);
                setEditedContents({});
              }
            }}
            className={`px-6 py-3 font-medium transition-colors ${
              selectedPage === page.id
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            {page.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {contents.length === 0 ? (
          <div className="text-center py-12 text-slate-600">
            Aucun contenu trouvé pour cette page
          </div>
        ) : (
          contents.map(content => {
            const currentValue = editedContents[content.id] ?? content.content_value;
            const isEdited = editedContents[content.id] !== undefined;

            return (
              <div
                key={content.id}
                className={`bg-white border rounded-lg p-6 transition-colors ${
                  isEdited ? 'border-blue-300 bg-blue-50' : 'border-slate-200'
                }`}
              >
                <div className="mb-3">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    {content.description || content.section_key}
                  </label>
                  <p className="text-xs text-slate-500">Clé: {content.section_key}</p>
                </div>

                {content.content_type === 'text' && currentValue.length < 150 ? (
                  <input
                    type="text"
                    value={currentValue}
                    onChange={(e) => handleContentChange(content.id, e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <textarea
                    value={currentValue}
                    onChange={(e) => handleContentChange(content.id, e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
                  />
                )}

                {isEdited && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-blue-600">
                    <AlertCircle className="w-4 h-4" />
                    <span>Modifié - N'oubliez pas d'enregistrer</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
