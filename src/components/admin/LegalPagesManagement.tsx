import { useState, useEffect } from 'react';
import { FileText, Save, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type LegalPage = {
  id: string;
  page_type: 'cgv' | 'privacy';
  title: string;
  content: string;
  last_updated: string;
};

export default function LegalPagesManagement() {
  const [pages, setPages] = useState<LegalPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'cgv' | 'privacy'>('cgv');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadPages();
  }, []);

  useEffect(() => {
    const activePage = pages.find((p) => p.page_type === activeTab);
    if (activePage) {
      setFormData({
        title: activePage.title,
        content: activePage.content,
      });
    }
  }, [activeTab, pages]);

  const loadPages = async () => {
    try {
      const { data, error } = await supabase
        .from('legal_pages')
        .select('*')
        .order('page_type');

      if (error) throw error;

      setPages(data || []);
    } catch (err) {
      console.error('Error loading legal pages:', err);
      showMessage('error', 'Erreur lors du chargement des pages');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) throw new Error('Non authentifié');

      const { error } = await supabase
        .from('legal_pages')
        .update({
          title: formData.title,
          content: formData.content,
          last_updated: new Date().toISOString(),
          updated_by: session.session.user.id,
        })
        .eq('page_type', activeTab);

      if (error) throw error;

      showMessage('success', 'Page mise à jour avec succès');
      await loadPages();
    } catch (err: any) {
      console.error('Error saving legal page:', err);
      showMessage('error', err.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <FileText className="w-8 h-8 text-primary-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pages Légales</h2>
          <p className="text-gray-600">Gérer les CGV et la politique de confidentialité</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('cgv')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'cgv'
                  ? 'bg-primary-50 text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Conditions Générales de Vente
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'privacy'
                  ? 'bg-primary-50 text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Politique de Confidentialité
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {message && (
            <div
              className={`px-4 py-3 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}
            >
              {message.text}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Titre de la page
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Titre de la page"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contenu (HTML supporté)
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={20}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
              placeholder="Contenu de la page en HTML..."
            />
            <p className="mt-2 text-xs text-gray-500">
              Vous pouvez utiliser des balises HTML pour formater le contenu (h2, h3, p, ul, li, etc.)
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Enregistrer
                </>
              )}
            </button>

            <button
              onClick={loadPages}
              className="flex items-center gap-2 px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Actualiser
            </button>
          </div>

          {pages.find((p) => p.page_type === activeTab) && (
            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Dernière mise à jour :{' '}
                {new Date(
                  pages.find((p) => p.page_type === activeTab)!.last_updated
                ).toLocaleString('fr-FR')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
