import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { mockPageContent } from '../lib/mockData';

type PageContentMap = {
  [key: string]: string;
};

export function usePageContent(pageName: string) {
  const [content, setContent] = useState<PageContentMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContent();
  }, [pageName]);

  const loadContent = async () => {
    const loadingTimeout = setTimeout(() => {
      console.warn('Content loading timeout, using fallback');
      const pageData = mockPageContent
        .filter(c => c.page_name === pageName)
        .reduce((acc, item) => {
          acc[item.section_key] = item.content_value;
          return acc;
        }, {} as PageContentMap);
      setContent(pageData);
      setLoading(false);
    }, 3000);

    try {
      setLoading(true);
      const demoUser = localStorage.getItem('demo_user');

      if (demoUser) {
        clearTimeout(loadingTimeout);
        const pageData = mockPageContent
          .filter(c => c.page_name === pageName)
          .reduce((acc, item) => {
            acc[item.section_key] = item.content_value;
            return acc;
          }, {} as PageContentMap);
        setContent(pageData);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('page_content')
        .select('section_key, content_value')
        .eq('page_name', pageName);

      clearTimeout(loadingTimeout);

      if (error) throw error;

      const contentMap = (data || []).reduce((acc, item) => {
        acc[item.section_key] = item.content_value;
        return acc;
      }, {} as PageContentMap);

      setContent(contentMap);
    } catch (error) {
      clearTimeout(loadingTimeout);
      console.error('Error loading page content:', error);
      const pageData = mockPageContent
        .filter(c => c.page_name === pageName)
        .reduce((acc, item) => {
          acc[item.section_key] = item.content_value;
          return acc;
        }, {} as PageContentMap);
      setContent(pageData);
    } finally {
      setLoading(false);
    }
  };

  const get = (key: string, fallback: string = '') => {
    return content[key] || fallback;
  };

  return { content, loading, get };
}
