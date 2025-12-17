import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, MessageSquare, ToggleLeft, ToggleRight } from 'lucide-react';
import { supabase, type ChatbotKeyword } from '../../lib/supabase';

type ChatbotManagementProps = {
  adminId: string;
};

export default function ChatbotManagement({ adminId }: ChatbotManagementProps) {
  const [keywords, setKeywords] = useState<ChatbotKeyword[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingKeyword, setEditingKeyword] = useState<ChatbotKeyword | null>(null);
  const [formData, setFormData] = useState({
    keyword: '',
    response: '',
    category: '',
  });

  useEffect(() => {
    loadKeywords();
  }, []);

  const loadKeywords = async () => {
    const { data } = await supabase
      .from('chatbot_keywords')
      .select('*')
      .order('category')
      .order('keyword');

    setKeywords(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingKeyword) {
        const { error } = await supabase
          .from('chatbot_keywords')
          .update(formData)
          .eq('id', editingKeyword.id);

        if (error) throw error;

        await supabase.from('admin_activity_log').insert({
          admin_id: adminId,
          action: 'update_chatbot_keyword',
          target_type: 'chatbot_keywords',
          target_id: editingKeyword.id,
          details: { formData },
        });
      } else {
        const { error } = await supabase
          .from('chatbot_keywords')
          .insert({ ...formData, is_active: true });

        if (error) throw error;

        await supabase.from('admin_activity_log').insert({
          admin_id: adminId,
          action: 'create_chatbot_keyword',
          target_type: 'chatbot_keywords',
          details: { formData },
        });
      }

      setShowForm(false);
      setEditingKeyword(null);
      setFormData({
        keyword: '',
        response: '',
        category: '',
      });
      loadKeywords();
    } catch (error) {
      console.error('Error saving keyword:', error);
      alert('Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (keyword: ChatbotKeyword) => {
    setEditingKeyword(keyword);
    setFormData({
      keyword: keyword.keyword,
      response: keyword.response,
      category: keyword.category || '',
    });
    setShowForm(true);
  };

  const handleToggleActive = async (keywordId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('chatbot_keywords')
        .update({ is_active: !currentStatus })
        .eq('id', keywordId);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: currentStatus ? 'deactivate_chatbot_keyword' : 'activate_chatbot_keyword',
        target_type: 'chatbot_keywords',
        target_id: keywordId,
      });

      loadKeywords();
    } catch (error) {
      console.error('Error toggling keyword:', error);
      alert('Erreur lors de la modification');
    }
  };

  const handleDelete = async (keywordId: string) => {
    if (!confirm('Voulez-vous vraiment supprimer ce mot-clé ?')) return;

    try {
      const { error } = await supabase
        .from('chatbot_keywords')
        .delete()
        .eq('id', keywordId);

      if (error) throw error;

      await supabase.from('admin_activity_log').insert({
        admin_id: adminId,
        action: 'delete_chatbot_keyword',
        target_type: 'chatbot_keywords',
        target_id: keywordId,
      });

      loadKeywords();
    } catch (error) {
      console.error('Error deleting keyword:', error);
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Configuration du Chatbot</h2>
        <button
          onClick={() => {
            setEditingKeyword(null);
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Ajouter un mot-clé
        </button>
      </div>

      {showForm && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-4">
            {editingKeyword ? 'Modifier le mot-clé' : 'Nouveau mot-clé'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mot-clé
                </label>
                <input
                  type="text"
                  required
                  value={formData.keyword}
                  onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="bonjour"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Le chatbot détectera ce mot dans les messages
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Catégorie
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="salutation"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Réponse
                </label>
                <textarea
                  required
                  value={formData.response}
                  onChange={(e) => setFormData({ ...formData, response: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  rows={4}
                  placeholder="Bonjour ! Comment puis-je vous aider ?"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                {editingKeyword ? 'Mettre à jour' : 'Créer le mot-clé'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingKeyword(null);
                }}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {keywords.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Aucun mot-clé
            </h3>
            <p className="text-gray-600">
              Ajoutez des mots-clés pour configurer le chatbot
            </p>
          </div>
        ) : (
          keywords.map(keyword => (
            <div
              key={keyword.id}
              className="border border-gray-200 rounded-xl p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-gray-900">{keyword.keyword}</span>
                    {keyword.category && (
                      <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                        {keyword.category}
                      </span>
                    )}
                    <button
                      onClick={() => handleToggleActive(keyword.id, keyword.is_active)}
                      className="text-gray-500 hover:text-gray-700"
                      title={keyword.is_active ? 'Désactiver' : 'Activer'}
                    >
                      {keyword.is_active ? (
                        <ToggleRight className="w-6 h-6 text-green-600" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-gray-400" />
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    {keyword.response}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(keyword)}
                    className="text-primary-600 hover:text-primary-700 p-2"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(keyword.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
